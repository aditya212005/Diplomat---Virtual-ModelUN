"""initial DIPLOMAT schema

Revision ID: 20261215_0001
Revises:
Create Date: 2026-12-15
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "20261215_0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("full_name", sa.String(200), nullable=False),
        sa.Column("email", sa.String(320), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("role", sa.String(20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_table(
        "committees",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("committee_type", sa.String(50), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "rooms",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("committee_id", sa.String(36), sa.ForeignKey("committees.id"), nullable=False),
        sa.Column("organiser_id", sa.String(36), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("room_name", sa.String(255), nullable=False),
        sa.Column("agenda", sa.Text(), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("max_participants", sa.Integer(), nullable=False),
        sa.Column("allow_self_selection", sa.Boolean(), nullable=False),
        sa.Column("allow_duplicate_country_assignments", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "countries",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("country_name", sa.String(255), nullable=False),
        sa.Column("iso_alpha_2", sa.String(2), nullable=False),
        sa.Column("iso_alpha_3", sa.String(3), nullable=False),
        sa.Column("flag", sa.String(20), nullable=False),
        sa.Column("region", sa.String(100), nullable=True),
    )
    op.create_index("ix_countries_iso_alpha_2", "countries", ["iso_alpha_2"], unique=True)
    op.create_index("ix_countries_iso_alpha_3", "countries", ["iso_alpha_3"], unique=True)
    op.create_table(
        "room_country_assignments",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("room_id", sa.String(36), sa.ForeignKey("rooms.id", ondelete="CASCADE"), nullable=False),
        sa.Column("country_id", sa.String(36), sa.ForeignKey("countries.id", ondelete="CASCADE"), nullable=False),
        sa.Column("assigned_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("room_id", "country_id", name="uq_room_country"),
    )
    op.create_table(
        "participants",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("room_id", sa.String(36), sa.ForeignKey("rooms.id", ondelete="CASCADE"), nullable=False),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("full_name", sa.String(200), nullable=False),
        sa.Column("email", sa.String(320), nullable=False),
        sa.Column("institution", sa.String(255), nullable=False),
        sa.Column("requested_country_id", sa.String(36), sa.ForeignKey("countries.id"), nullable=True),
        sa.Column("assigned_country_id", sa.String(36), sa.ForeignKey("countries.id"), nullable=True),
        sa.Column("application_status", sa.String(20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("room_id", "assigned_country_id", name="uq_room_assigned_country"),
    )
    op.create_table(
        "invitations",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("room_id", sa.String(36), sa.ForeignKey("rooms.id", ondelete="CASCADE"), nullable=False),
        sa.Column("token_hash", sa.String(64), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_invitations_token_hash", "invitations", ["token_hash"], unique=True)
    op.create_table(
        "sessions",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("session_token_hash", sa.String(64), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_sessions_session_token_hash", "sessions", ["session_token_hash"], unique=True)


def downgrade() -> None:
    op.drop_table("sessions")
    op.drop_table("invitations")
    op.drop_table("participants")
    op.drop_table("room_country_assignments")
    op.drop_table("countries")
    op.drop_table("rooms")
    op.drop_table("committees")
    op.drop_table("users")
