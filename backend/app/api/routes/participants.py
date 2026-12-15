from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.security import token_hash
from app.dependencies import get_db, get_current_user, require_organiser
from app.models import Country, Invitation, Participant, Room, User
from app.schemas import AssignCountryRequest, ParticipantRegistration, ParticipantResponse

router = APIRouter(tags=["participants"])


@router.get("/api/invitations/{invitation_code}")
def resolve_invitation(invitation_code: str, db: Session = Depends(get_db)):
    invitation = find_active_invitation(db, invitation_code)
    if not invitation:
        raise HTTPException(status_code=404, detail="Invitation not found or inactive")
    room = db.get(Room, invitation.room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return {
        "room_id": room.id,
        "room_name": room.room_name,
        "status": room.status,
        "committee_id": room.committee_id,
        "allow_self_selection": room.allow_self_selection,
    }


def find_active_invitation(db: Session, invitation_code: str) -> Invitation | None:
    digest = token_hash(invitation_code)
    return db.query(Invitation).filter(
        Invitation.token_hash == digest,
        Invitation.revoked_at.is_(None),
    ).first()


@router.post("/api/rooms/{room_id}/register", response_model=ParticipantResponse, status_code=status.HTTP_201_CREATED)
def register_participant(
    room_id: str,
    payload: ParticipantRegistration,
    db: Session = Depends(get_db),
):
    room = db.get(Room, room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    invitation = find_active_invitation(db, payload.invitation_code)
    if not invitation or invitation.room_id != room_id:
        raise HTTPException(status_code=403, detail="Invitation is invalid or does not belong to this room")
    if payload.requested_country_id:
        if not db.get(Country, payload.requested_country_id):
            raise HTTPException(status_code=404, detail="Requested country not found")
    participant = Participant(
        room_id=room_id,
        full_name=payload.full_name,
        email=payload.email.lower(),
        institution=payload.institution,
        requested_country_id=payload.requested_country_id,
        application_status="pending",
    )
    db.add(participant)
    db.commit()
    db.refresh(participant)
    return participant


@router.get("/api/rooms/{room_id}/participants", response_model=list[ParticipantResponse])
def list_participants(
    room_id: str,
    db: Session = Depends(get_db),
    organiser: User = Depends(require_organiser),
):
    room = db.get(Room, room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    if room.organiser_id != organiser.id:
        raise HTTPException(status_code=403, detail="Only the room organiser may view applications")
    return db.query(Participant).filter(Participant.room_id == room_id).all()


@router.get("/api/participants/{participant_id}", response_model=ParticipantResponse)
def get_participant(
    participant_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    participant = db.get(Participant, participant_id)
    if not participant:
        raise HTTPException(status_code=404, detail="Participant not found")
    room = db.get(Room, participant.room_id)
    if participant.user_id != user.id and (room is None or room.organiser_id != user.id):
        raise HTTPException(status_code=403, detail="Not authorised to view this participant")
    return participant


@router.get("/api/participants/{participant_id}/status")
def get_participant_status(
    participant_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    participant = db.get(Participant, participant_id)
    if not participant:
        raise HTTPException(status_code=404, detail="Participant not found")
    room = db.get(Room, participant.room_id)
    if participant.user_id != user.id and (room is None or room.organiser_id != user.id):
        raise HTTPException(status_code=403, detail="Not authorised to view this participant")
    return {
        "participant_id": participant.id,
        "room_id": participant.room_id,
        "application_status": participant.application_status,
        "assigned_country_id": participant.assigned_country_id,
    }


@router.patch("/api/participants/{participant_id}/approve", response_model=ParticipantResponse)
def approve_participant(
    participant_id: str,
    db: Session = Depends(get_db),
    organiser: User = Depends(require_organiser),
):
    participant = db.get(Participant, participant_id)
    if not participant:
        raise HTTPException(status_code=404, detail="Participant not found")
    room = db.get(Room, participant.room_id)
    if not room or room.organiser_id != organiser.id:
        raise HTTPException(status_code=403, detail="Only the room organiser may approve applications")
    if not participant.assigned_country_id:
        raise HTTPException(status_code=400, detail="Assign a country before approval")
    duplicate = db.query(Participant).filter(
        Participant.room_id == participant.room_id,
        Participant.assigned_country_id == participant.assigned_country_id,
        Participant.id != participant.id,
        Participant.application_status == "approved",
    ).first()
    if duplicate and not room.allow_duplicate_country_assignments:
        raise HTTPException(status_code=409, detail="Country seat is already assigned")
    participant.application_status = "approved"
    db.commit()
    db.refresh(participant)
    return participant


@router.patch("/api/participants/{participant_id}/reject", response_model=ParticipantResponse)
def reject_participant(
    participant_id: str,
    db: Session = Depends(get_db),
    organiser: User = Depends(require_organiser),
):
    participant = db.get(Participant, participant_id)
    if not participant:
        raise HTTPException(status_code=404, detail="Participant not found")
    room = db.get(Room, participant.room_id)
    if not room or room.organiser_id != organiser.id:
        raise HTTPException(status_code=403, detail="Only the room organiser may reject applications")
    participant.application_status = "rejected"
    db.commit()
    db.refresh(participant)
    return participant


@router.patch("/api/participants/{participant_id}/assign-country", response_model=ParticipantResponse)
def assign_country(
    participant_id: str,
    payload: AssignCountryRequest,
    db: Session = Depends(get_db),
    organiser: User = Depends(require_organiser),
):
    participant = db.get(Participant, participant_id)
    if not participant:
        raise HTTPException(status_code=404, detail="Participant not found")
    room = db.get(Room, participant.room_id)
    if not room or room.organiser_id != organiser.id:
        raise HTTPException(status_code=403, detail="Only the room organiser may assign countries")
    country = db.get(Country, payload.country_id)
    if not country:
        raise HTTPException(status_code=404, detail="Country not found")
    duplicate = db.query(Participant).filter(
        Participant.room_id == participant.room_id,
        Participant.assigned_country_id == payload.country_id,
        Participant.id != participant.id,
        Participant.application_status == "approved",
    ).first()
    if duplicate and not room.allow_duplicate_country_assignments:
        raise HTTPException(status_code=409, detail="Country seat is already assigned")
    participant.assigned_country_id = payload.country_id
    db.commit()
    db.refresh(participant)
    return participant
