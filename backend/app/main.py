from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.database import engine, SessionLocal
from app.db.base import Base
from app.models import Country
import app.models
from app.api.routes.auth import router as auth_router
from app.api.routes.rooms import committee_router, router as rooms_router
from app.api.routes.participants import router as participants_router

app = FastAPI(title="DIPLOMAT API", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(rooms_router)
app.include_router(committee_router)
app.include_router(participants_router)


COUNTRIES = [
    ("us", "United States", "US", "USA", "🇺🇸", "Americas"),
    ("gb", "United Kingdom", "GB", "GBR", "🇬🇧", "Europe"),
    ("fr", "France", "FR", "FRA", "🇫🇷", "Europe"),
    ("ru", "Russian Federation", "RU", "RUS", "🇷🇺", "Europe"),
    ("cn", "China", "CN", "CHN", "🇨🇳", "Asia"),
    ("jp", "Japan", "JP", "JPN", "🇯🇵", "Asia"),
    ("br", "Brazil", "BR", "BRA", "🇧🇷", "Americas"),
    ("in", "India", "IN", "IND", "🇮🇳", "Asia"),
    ("au", "Australia", "AU", "AUS", "🇦🇺", "Oceania"),
    ("za", "South Africa", "ZA", "ZAF", "🇿🇦", "Africa"),
    ("mx", "Mexico", "MX", "MEX", "🇲🇽", "Americas"),
    ("ke", "Kenya", "KE", "KEN", "🇰🇪", "Africa"),
    ("de", "Germany", "DE", "DEU", "🇩🇪", "Europe"),
    ("eg", "Egypt", "EG", "EGY", "🇪🇬", "Africa"),
    ("ng", "Nigeria", "NG", "NGA", "🇳🇬", "Africa"),
    ("ca", "Canada", "CA", "CAN", "🇨🇦", "Americas"),
]


@app.on_event("startup")
def startup() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        for country_id, name, alpha2, alpha3, flag, region in COUNTRIES:
            if not db.query(Country).filter(Country.iso_alpha_3 == alpha3).first():
                db.add(Country(
                    id=country_id,
                    country_name=name,
                    iso_alpha_2=alpha2,
                    iso_alpha_3=alpha3,
                    flag=flag,
                    region=region,
                ))
        db.commit()
    finally:
        db.close()


@app.get("/api/health")
def health():
    return {"status": "ok"}
