from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./diplomat.db"
    test_database_url: str = "sqlite:///./test_diplomat.db"
    session_secret: str = "development-only-change-this-secret"
    session_cookie_name: str = "diplomat_session"
    session_ttl_hours: int = 24
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
