from datetime import datetime, date
from decimal import Decimal
from typing import Optional, List
from uuid import UUID
from pydantic import BaseModel, ConfigDict


class ClientOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    cid: str
    nom: str
    prenom: str
    telephone: str


class AgentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    nom: str
    prenom: str
    email: str
    role: str


# ---- Auth ----
class RequestOtpIn(BaseModel):
    cid: str
    nom: str
    prenom: str
    telephone: str


class VerifyOtpIn(BaseModel):
    telephone: str
    code: str
    fcm_token: Optional[str] = None


class LoginAgentIn(BaseModel):
    email: str
    password: str


class TokenClientOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    client: ClientOut


class TokenAgentOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    agent: AgentOut


# ---- Transactions ----
class TransactionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    montant: Decimal
    devise: str
    pays: str
    ville: Optional[str] = None
    date_transaction: datetime
    statut: str


class TransactionAApurerOut(TransactionOut):
    jours_restants: int
    deadline_j37: Optional[datetime] = None


# ---- Documents ----
class DocumentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    type_doc: str
    file_path: str
    statut_ocr: str
    score_ocr: Optional[Decimal] = None
    uploaded_at: datetime


# ---- Dossiers ----
class DossierOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    client_id: UUID
    pays_destination: Optional[str] = None
    date_debut: Optional[date] = None
    date_fin: Optional[date] = None
    statut: str
    score_ia: Optional[Decimal] = None
    submitted_at: datetime
    apured_at: Optional[datetime] = None
    deadline_j37: datetime


class MessageAgentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    contenu: str
    sent_at: datetime
    lu_client: bool


class DossierDetailOut(BaseModel):
    dossier: DossierOut
    transactions: List[TransactionOut]
    documents: List[DocumentOut]
    dernier_message: Optional[MessageAgentOut] = None


# ---- Agent actions ----
class ApurerIn(BaseModel):
    txns_finales: List[UUID]


class AnomalieIn(BaseModel):
    contenu: str


# ---- Notifications ----
class NotificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    type_notif: str
    message: str
    sent_at: datetime
    lu: bool
    dossier_id: Optional[UUID] = None
