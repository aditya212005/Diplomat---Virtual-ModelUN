from fastapi import APIRouter, Cookie, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.security import hash_password, verify_password, random_token, token_hash, session_expiry
from app.dependencies import get_db, get_current_user
from app.models import Session as SessionModel, User
from app.schemas import LoginRequest, UserCreate, UserResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    if payload.role not in {"organiser", "delegate"}:
        raise HTTPException(status_code=400, detail="Role must be organiser or delegate")
    if db.query(User).filter(User.email == payload.email.lower()).first():
        raise HTTPException(status_code=409, detail="Email already registered")
    user = User(
        full_name=payload.full_name,
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        role=payload.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=UserResponse)
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    raw_token = random_token()
    db.add(SessionModel(
        user_id=user.id,
        session_token_hash=token_hash(raw_token),
        expires_at=session_expiry(settings.session_ttl_hours),
    ))
    db.commit()
    response.set_cookie(
        settings.session_cookie_name,
        raw_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=settings.session_ttl_hours * 3600,
    )
    return user


@router.post("/logout")
def logout(
    response: Response,
    db: Session = Depends(get_db),
    diplomat_session: str | None = Cookie(default=None, alias=settings.session_cookie_name),
):
    if diplomat_session:
        db.query(SessionModel).filter(
            SessionModel.session_token_hash == token_hash(diplomat_session)
        ).delete()
        db.commit()
    response.delete_cookie(settings.session_cookie_name)
    return {"message": "Logged out"}


@router.get("/me", response_model=UserResponse)
def me(user: User = Depends(get_current_user)):
    return user
