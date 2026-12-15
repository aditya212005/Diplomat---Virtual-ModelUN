from datetime import datetime
from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=200)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: str = "delegate"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    role: str

    model_config = {"from_attributes": True}


class CommitteeCreate(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    committee_type: str = "custom"
    description: str = ""


class CommitteeResponse(BaseModel):
    id: str
    name: str
    committee_type: str
    description: str

    model_config = {"from_attributes": True}


class RoomCreate(BaseModel):
    committee_id: str
    room_name: str = Field(min_length=2, max_length=255)
    agenda: str = ""
    description: str = ""
    max_participants: int = Field(default=15, ge=1, le=500)
    allow_self_selection: bool = True
    allow_duplicate_country_assignments: bool = False
    country_ids: list[str] = Field(default_factory=list)


class RoomUpdate(BaseModel):
    room_name: str | None = None
    agenda: str | None = None
    description: str | None = None
    status: str | None = None
    max_participants: int | None = Field(default=None, ge=1, le=500)
    allow_self_selection: bool | None = None
    allow_duplicate_country_assignments: bool | None = None
    country_ids: list[str] | None = None


class RoomResponse(BaseModel):
    id: str
    committee_id: str
    organiser_id: str
    room_name: str
    agenda: str
    description: str
    status: str
    max_participants: int
    allow_self_selection: bool
    allow_duplicate_country_assignments: bool
    country_ids: list[str] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class InvitationResponse(BaseModel):
    id: str
    room_id: str
    invitation_url_code: str
    expires_at: datetime | None
    revoked_at: datetime | None


class ParticipantRegistration(BaseModel):
    invitation_code: str
    full_name: str = Field(min_length=2, max_length=200)
    email: EmailStr
    institution: str = ""
    requested_country_id: str | None = None


class ParticipantResponse(BaseModel):
    id: str
    room_id: str
    user_id: str | None
    full_name: str
    email: EmailStr
    institution: str
    requested_country_id: str | None
    assigned_country_id: str | None
    application_status: str

    model_config = {"from_attributes": True}


class AssignCountryRequest(BaseModel):
    country_id: str
