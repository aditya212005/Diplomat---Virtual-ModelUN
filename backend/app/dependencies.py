from fastapi import Cookie, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.security import token_hash
from app.db.database import SessionLocal
from app.models import Session as SessionModel, User


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(
    diplomat_session: str | None = Cookie(default=None, alias=settings.session_cookie_name),
    db: Session = Depends(get_db),
) -> User:
    if not diplomat_session:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")
    database_session = db.query(SessionModel).filter(
        SessionModel.session_token_hash == token_hash(diplomat_session)
    ).first()
    if not database_session:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid session")
    expires_at = database_session.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=__import__("datetime").timezone.utc)
    if expires_at.timestamp() < __import__("time").time():
        db.delete(database_session)
        db.commit()
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired")
    user = db.get(User, database_session.user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User unavailable")
    return user


def require_organiser(user: User = Depends(get_current_user)) -> User:
    if user.role not in {"organiser", "moderator"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Organiser permission required")
    return user
