from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.jobs import router as jobs_router
from app.api.documents import router as documents_router
from app.api.templates import router as templates_router
from app.api.auth import router as auth_router
from sqlalchemy import text

from app.database import engine
from contextlib import asynccontextmanager
from app.core.config import settings
from templates.seed import seed_builtin_templates
from app.database import SessionLocal
import logging

logging.basicConfig(
    level=getattr(logging, settings.log_level),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    force=True,
)

logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    db = SessionLocal()
    try:
        seed_builtin_templates(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="AI Speech to Word API",
    lifespan=lifespan,
    description="Multilingual Audio to Word Automation",
    version="0.1.0"
)


app.include_router(auth_router)
app.include_router(jobs_router)
app.include_router(documents_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/api/health")
def health_check():

    return {
        "status": "healthy",
        "service": "speech-to-word-api"
    }


@app.get("/api/health/database")
def database_health():

    try:

        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "connected",
            "database": "speech_word"
        }

    except Exception as error:

        return {
            "status": "error",
            "message": str(error)
        }