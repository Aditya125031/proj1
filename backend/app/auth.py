import os
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import text
from app.database import engine

router = APIRouter(prefix="/auth", tags=["auth"])
bearer = HTTPBearer()
SECRET = os.environ["JWT_SECRET"]

class Credentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)

def password_bytes(password: str) -> bytes:
    encoded = password.encode()
    if len(encoded) > 72:  # bcrypt's limit
        raise HTTPException(422, "Password is too long")
    return encoded

@router.post("/register", status_code=201)
def register(data: Credentials):
    password_hash = bcrypt.hashpw(password_bytes(data.password), bcrypt.gensalt()).decode()
    with engine.begin() as conn:
        user = conn.execute(
            text("""INSERT INTO users (email, password_hash)
                    VALUES (:email, :hash)
                    ON CONFLICT (email) DO NOTHING
                    RETURNING id, email"""),
            {"email": data.email.lower(), "hash": password_hash},
        ).mappings().first()
    if user is None:
        raise HTTPException(409, "Email already registered")
    return dict(user)

@router.post("/login")
def login(data: Credentials):
    with engine.connect() as conn:
        user = conn.execute(
            text("SELECT id, password_hash FROM users WHERE email = :email"),
            {"email": data.email.lower()},
        ).mappings().first()
    if user is None or not bcrypt.checkpw(password_bytes(data.password), user["password_hash"].encode()):
        raise HTTPException(401, "Wrong email or password")
    expires = datetime.now(timezone.utc) + timedelta(hours=24)
    token = jwt.encode({"sub": str(user["id"]), "exp": expires}, SECRET, algorithm="HS256")
    return {"access_token": token, "token_type": "bearer"}

def current_user_id(creds: HTTPAuthorizationCredentials = Depends(bearer)) -> int:
    try:
        payload = jwt.decode(creds.credentials, SECRET, algorithms=["HS256"])
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid or expired token")
    return int(payload["sub"])

@router.get("/me")
def me(user_id: int = Depends(current_user_id)):
    return {"user_id": user_id}