import os
import random

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import Agent, Client
from schemas import (
    LoginAgentIn,
    RequestOtpIn,
    TokenAgentOut,
    TokenClientOut,
    VerifyOtpIn,
)
from auth.utils import create_access_token, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])

# In-memory OTP store: telephone -> {code, nom, prenom, cid}
_OTP_STORE: dict[str, dict] = {}

OTP_MOCK = os.getenv("OTP_MOCK", "true").lower() == "true"
OTP_MOCK_CODE = os.getenv("OTP_MOCK_CODE", "123456")


@router.post("/request-otp")
async def request_otp(payload: RequestOtpIn):
    code = OTP_MOCK_CODE if OTP_MOCK else f"{random.randint(0, 999999):06d}"
    _OTP_STORE[payload.telephone] = {
        "code": code,
        "nom": payload.nom,
        "prenom": payload.prenom,
        "cid": payload.cid,
    }
    # Mock SMS: display in logs
    print(f"[OTP MOCK] Code pour {payload.telephone} : {code}")
    return {"message": "OTP envoyé"}


@router.post("/verify-otp", response_model=TokenClientOut)
async def verify_otp(payload: VerifyOtpIn, db: AsyncSession = Depends(get_db)):
    entry = _OTP_STORE.get(payload.telephone)
    # In mock mode accept the mock code even without a prior request
    expected = entry["code"] if entry else (OTP_MOCK_CODE if OTP_MOCK else None)
    if expected is None or payload.code != expected:
        raise HTTPException(status_code=401, detail="Code OTP invalide")

    res = await db.execute(select(Client).where(Client.telephone == payload.telephone))
    client = res.scalar_one_or_none()

    if not client:
        if not entry:
            raise HTTPException(
                status_code=400, detail="Données client manquantes pour la création"
            )
        client = Client(
            cid=entry["cid"],
            nom=entry["nom"],
            prenom=entry["prenom"],
            telephone=payload.telephone,
            fcm_token=payload.fcm_token,
        )
        db.add(client)
    else:
        if payload.fcm_token:
            client.fcm_token = payload.fcm_token

    await db.commit()
    await db.refresh(client)
    _OTP_STORE.pop(payload.telephone, None)

    token = create_access_token(str(client.id), "CLIENT")
    return TokenClientOut(access_token=token, client=client)


@router.post("/login-agent", response_model=TokenAgentOut)
async def login_agent(payload: LoginAgentIn, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Agent).where(Agent.email == payload.email))
    agent = res.scalar_one_or_none()
    if not agent or not verify_password(payload.password, agent.password_hash):
        raise HTTPException(status_code=401, detail="Identifiants invalides")

    token = create_access_token(str(agent.id), agent.role)
    return TokenAgentOut(access_token=token, agent=agent)
