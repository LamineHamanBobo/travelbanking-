import os
from datetime import datetime, timedelta
from typing import Optional

from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
import bcrypt
from jose import JWTError, jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import Agent, Client

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "travelbanking-secret-key-ecobank-2025")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login-agent", auto_error=False)


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(12)).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def create_access_token(subject: str, role: str, extra: Optional[dict] = None) -> str:
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {"sub": subject, "role": role, "exp": expire}
    if extra:
        payload.update(extra)
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def _decode(token: Optional[str]) -> dict:
    if not token:
        raise HTTPException(status_code=401, detail="Token manquant")
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise HTTPException(status_code=401, detail="Token invalide")


async def get_current_client(
    token: Optional[str] = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db),
) -> Client:
    payload = _decode(token)
    if payload.get("role") != "CLIENT":
        raise HTTPException(status_code=403, detail="Accès client requis")
    client_id = payload.get("sub")
    res = await db.execute(select(Client).where(Client.id == client_id))
    client = res.scalar_one_or_none()
    if not client:
        raise HTTPException(status_code=401, detail="Client introuvable")
    return client


async def get_current_agent(
    token: Optional[str] = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db),
) -> Agent:
    payload = _decode(token)
    if payload.get("role") not in ("AGENT", "SUPERVISEUR"):
        raise HTTPException(status_code=403, detail="Accès agent requis")
    agent_id = payload.get("sub")
    res = await db.execute(select(Agent).where(Agent.id == agent_id))
    agent = res.scalar_one_or_none()
    if not agent:
        raise HTTPException(status_code=401, detail="Agent introuvable")
    return agent


def require_role(*roles: str):
    async def _checker(agent: Agent = Depends(get_current_agent)) -> Agent:
        if agent.role not in roles:
            raise HTTPException(status_code=403, detail="Rôle non autorisé")
        return agent

    return _checker
