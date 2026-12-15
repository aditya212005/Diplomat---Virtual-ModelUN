import uuid
from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def uuid_string() -> str:
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    full_name: Mapped[str] = mapped_column(String(200))
    email: Mapped[str] = mapped_column(String(320), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(20), default="delegate")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    rooms: Mapped[list["Room"]] = relationship(back_populates="organiser")
    participants: Mapped[list["Participant"]] = relationship(back_populates="user")
    sessions: Mapped[list["Session"]] = relationship(back_populates="user")


class Committee(Base):
    __tablename__ = "committees"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    name: Mapped[str] = mapped_column(String(255), index=True)
    committee_type: Mapped[str] = mapped_column(String(50))
    description: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    rooms: Mapped[list["Room"]] = relationship(back_populates="committee")


class Room(Base):
    __tablename__ = "rooms"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    committee_id: Mapped[str] = mapped_column(ForeignKey("committees.id"), index=True)
    organiser_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    room_name: Mapped[str] = mapped_column(String(255))
    agenda: Mapped[str] = mapped_column(Text, default="")
    description: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(20), default="draft")
    max_participants: Mapped[int] = mapped_column(Integer, default=15)
    allow_self_selection: Mapped[bool] = mapped_column(Boolean, default=True)
    allow_duplicate_country_assignments: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    committee: Mapped["Committee"] = relationship(back_populates="rooms")
    organiser: Mapped["User"] = relationship(back_populates="rooms")
    invitations: Mapped[list["Invitation"]] = relationship(back_populates="room")
    participants: Mapped[list["Participant"]] = relationship(back_populates="room")
    country_assignments: Mapped[list["RoomCountryAssignment"]] = relationship(back_populates="room")


class Country(Base):
    __tablename__ = "countries"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    country_name: Mapped[str] = mapped_column(String(255), unique=True)
    iso_alpha_2: Mapped[str] = mapped_column(String(2), unique=True, index=True)
    iso_alpha_3: Mapped[str] = mapped_column(String(3), unique=True, index=True)
    flag: Mapped[str] = mapped_column(String(20), default="")
    region: Mapped[str | None] = mapped_column(String(100), nullable=True)


class RoomCountryAssignment(Base):
    __tablename__ = "room_country_assignments"
    __table_args__ = (UniqueConstraint("room_id", "country_id", name="uq_room_country"),)
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    room_id: Mapped[str] = mapped_column(ForeignKey("rooms.id", ondelete="CASCADE"), index=True)
    country_id: Mapped[str] = mapped_column(ForeignKey("countries.id", ondelete="CASCADE"), index=True)
    assigned_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    room: Mapped["Room"] = relationship(back_populates="country_assignments")


class Participant(Base):
    __tablename__ = "participants"
    __table_args__ = (
        UniqueConstraint("room_id", "assigned_country_id", name="uq_room_assigned_country"),
    )
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    room_id: Mapped[str] = mapped_column(ForeignKey("rooms.id", ondelete="CASCADE"), index=True)
    user_id: Mapped[str | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    full_name: Mapped[str] = mapped_column(String(200))
    email: Mapped[str] = mapped_column(String(320), index=True)
    institution: Mapped[str] = mapped_column(String(255), default="")
    requested_country_id: Mapped[str | None] = mapped_column(ForeignKey("countries.id"), nullable=True)
    assigned_country_id: Mapped[str | None] = mapped_column(ForeignKey("countries.id"), nullable=True)
    application_status: Mapped[str] = mapped_column(String(20), default="pending", index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    room: Mapped["Room"] = relationship(back_populates="participants")
    user: Mapped["User | None"] = relationship(back_populates="participants")


class Invitation(Base):
    __tablename__ = "invitations"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    room_id: Mapped[str] = mapped_column(ForeignKey("rooms.id", ondelete="CASCADE"), index=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    room: Mapped["Room"] = relationship(back_populates="invitations")


class Session(Base):
    __tablename__ = "sessions"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=uuid_string)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    session_token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    user: Mapped["User"] = relationship(back_populates="sessions")
