# DIPLOMAT Backend

## PostgreSQL setup

```powershell
docker compose up -d postgres
cd backend
py -3 -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## SQLite test setup

```powershell
cd backend
.venv\Scripts\Activate.ps1
$env:DATABASE_URL="sqlite:///./test_runtime.db"
pytest -q
```
