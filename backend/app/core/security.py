"""Authentication helpers: password hashing, JWT, current-user dependency."""

import hmac
import os
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import Depends, Header, HTTPException
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database import get_db
from app.models.user import User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

JWT_ALGORITHM = "HS256"
JWT_EXPIRE_DAYS = 7


def _jwt_secret() -> str:
    secret = os.getenv("JWT_SECRET") or getattr(settings, "jwt_secret", None)
    if not secret:
        # Fall back to a dev-only secret so the app still runs locally.
        secret = "dev-insecure-secret-change-me"
    return secret


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str | None) -> bool:
    if not hashed:
        return False
    try:
        return pwd_context.verify(plain, hashed)
    except Exception:
        return False


def create_access_token(user_id: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(days=JWT_EXPIRE_DAYS)
    payload = {"sub": user_id, "exp": expire}
    return jwt.encode(payload, _jwt_secret(), algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> str | None:
    try:
        payload = jwt.decode(token, _jwt_secret(), algorithms=[JWT_ALGORITHM])
        return payload.get("sub")
    except jwt.PyJWTError:
        return None


def get_current_user(
    authorization: str | None = Header(default=None, alias="Authorization"),
    db: Session = Depends(get_db),
) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated.")
    token = authorization.split(" ", 1)[1].strip()
    user_id = decode_access_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")
    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or inactive.")
    return user


def verify_recovery_api_key(
    x_recovery_api_key: str | None = Header(
        default=None,
        alias="X-Recovery-API-Key",
    ),
) -> None:
    expected_key = settings.recovery_api_key

    if not expected_key:
        raise HTTPException(
            status_code=503,
            detail="Recovery API key is not configured.",
        )

    if (
        not x_recovery_api_key
        or not hmac.compare_digest(
            x_recovery_api_key,
            expected_key,
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid or missing recovery API key.",
        )