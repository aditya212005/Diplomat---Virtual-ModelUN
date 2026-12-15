from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.dependencies import get_db, require_organiser
from app.core.security import random_token, token_hash
from app.models import Committee, Country, Invitation, Room, RoomCountryAssignment, User
from app.schemas import CommitteeCreate, CommitteeResponse, InvitationResponse, RoomCreate, RoomResponse, RoomUpdate

router = APIRouter(prefix="/api/rooms", tags=["rooms"])


committee_router = APIRouter(prefix="/api/committees", tags=["committees"])


@committee_router.post("", response_model=CommitteeResponse, status_code=status.HTTP_201_CREATED)
def create_committee(
    payload: CommitteeCreate,
    db: Session = Depends(get_db),
    organiser: User = Depends(require_organiser),
):
    committee = Committee(
        name=payload.name,
        committee_type=payload.committee_type,
        description=payload.description,
    )
    db.add(committee)
    db.commit()
    db.refresh(committee)
    return committee


@committee_router.get("", response_model=list[CommitteeResponse])
def list_committees(db: Session = Depends(get_db), _organiser: User = Depends(require_organiser)):
    return db.query(Committee).all()


def room_response(room: Room, db: Session) -> dict:
    country_ids = [
        assignment.country_id
        for assignment in db.query(RoomCountryAssignment)
        .filter(RoomCountryAssignment.room_id == room.id)
        .all()
    ]
    return {
        "id": room.id,
        "committee_id": room.committee_id,
        "organiser_id": room.organiser_id,
        "room_name": room.room_name,
        "agenda": room.agenda,
        "description": room.description,
        "status": room.status,
        "max_participants": room.max_participants,
        "allow_self_selection": room.allow_self_selection,
        "allow_duplicate_country_assignments": room.allow_duplicate_country_assignments,
        "country_ids": country_ids,
        "created_at": room.created_at,
        "updated_at": room.updated_at,
    }


@router.post("", response_model=RoomResponse, status_code=status.HTTP_201_CREATED)
def create_room(
    payload: RoomCreate,
    db: Session = Depends(get_db),
    organiser: User = Depends(require_organiser),
):
    committee = db.get(Committee, payload.committee_id)
    if not committee:
        raise HTTPException(status_code=404, detail="Committee not found")
    room = Room(
        committee_id=committee.id,
        organiser_id=organiser.id,
        room_name=payload.room_name,
        agenda=payload.agenda,
        description=payload.description,
        max_participants=payload.max_participants,
        allow_self_selection=payload.allow_self_selection,
        allow_duplicate_country_assignments=payload.allow_duplicate_country_assignments,
    )
    db.add(room)
    db.flush()
    for country_id in dict.fromkeys(payload.country_ids):
        if not db.get(Country, country_id):
            raise HTTPException(status_code=404, detail=f"Country not found: {country_id}")
        db.add(RoomCountryAssignment(room_id=room.id, country_id=country_id))
    raw_invitation = random_token(32)
    db.add(Invitation(room_id=room.id, token_hash=token_hash(raw_invitation), expires_at=None))
    db.commit()
    db.refresh(room)
    response = room_response(room, db)
    response["invitation_code"] = raw_invitation
    return response


@router.get("", response_model=list[RoomResponse])
def list_rooms(db: Session = Depends(get_db), organiser: User = Depends(require_organiser)):
    rooms = db.query(Room).filter(Room.organiser_id == organiser.id).all()
    return [room_response(room, db) for room in rooms]


@router.get("/{room_id}", response_model=RoomResponse)
def get_room(room_id: str, db: Session = Depends(get_db), organiser: User = Depends(require_organiser)):
    room = db.get(Room, room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    if room.organiser_id != organiser.id and organiser.role != "organiser":
        raise HTTPException(status_code=403, detail="Not authorised to access this room")
    return room_response(room, db)


@router.patch("/{room_id}", response_model=RoomResponse)
def update_room(
    room_id: str,
    payload: RoomUpdate,
    db: Session = Depends(get_db),
    organiser: User = Depends(require_organiser),
):
    room = db.get(Room, room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    if room.organiser_id != organiser.id:
        raise HTTPException(status_code=403, detail="Only the room organiser may manage this room")
    for field, value in payload.model_dump(exclude_unset=True, exclude={"country_ids"}).items():
        if field == "status" and value not in {"draft", "locked", "open", "paused", "ended"}:
            raise HTTPException(status_code=400, detail="Invalid room status")
        setattr(room, field, value)
    if payload.country_ids is not None:
        db.query(RoomCountryAssignment).filter(RoomCountryAssignment.room_id == room.id).delete()
        for country_id in dict.fromkeys(payload.country_ids):
            if not db.get(Country, country_id):
                raise HTTPException(status_code=404, detail=f"Country not found: {country_id}")
            db.add(RoomCountryAssignment(room_id=room.id, country_id=country_id))
    db.commit()
    db.refresh(room)
    return room_response(room, db)


@router.delete("/{room_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_room(room_id: str, db: Session = Depends(get_db), organiser: User = Depends(require_organiser)):
    room = db.get(Room, room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    if room.organiser_id != organiser.id:
        raise HTTPException(status_code=403, detail="Only the room organiser may delete this room")
    db.delete(room)
    db.commit()
    return None


@router.post("/{room_id}/invitations", response_model=InvitationResponse)
def create_invitation(
    room_id: str,
    db: Session = Depends(get_db),
    organiser: User = Depends(require_organiser),
):
    room = db.get(Room, room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    if room.organiser_id != organiser.id:
        raise HTTPException(status_code=403, detail="Only the room organiser may manage invitations")
    raw_invitation = random_token(32)
    invitation = Invitation(room_id=room.id, token_hash=token_hash(raw_invitation), expires_at=None)
    db.add(invitation)
    db.commit()
    db.refresh(invitation)
    return {
        "id": invitation.id,
        "room_id": invitation.room_id,
        "invitation_url_code": raw_invitation,
        "expires_at": invitation.expires_at,
        "revoked_at": invitation.revoked_at,
    }
