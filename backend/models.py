import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Text, Numeric, DateTime, Date, Boolean, ForeignKey, text,
)
from sqlalchemy.dialects.postgresql import UUID, JSONB, ARRAY
from sqlalchemy.orm import relationship
from database import Base


def gen_uuid():
    return uuid.uuid4()


class Client(Base):
    __tablename__ = "client"
    id = Column(UUID(as_uuid=True), primary_key=True, default=gen_uuid)
    cid = Column(String(50), unique=True, nullable=False)
    nom = Column(String(100), nullable=False)
    prenom = Column(String(100), nullable=False)
    telephone = Column(String(20), unique=True, nullable=False)
    fcm_token = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


class Dossier(Base):
    __tablename__ = "dossier"
    id = Column(UUID(as_uuid=True), primary_key=True, default=gen_uuid)
    client_id = Column(UUID(as_uuid=True), ForeignKey("client.id"))
    pays_destination = Column(String(100))
    date_debut = Column(Date)
    date_fin = Column(Date)
    statut = Column(String(20), default="SOUMIS")
    score_ia = Column(Numeric(5, 2))
    submitted_at = Column(DateTime, default=datetime.utcnow)
    apured_at = Column(DateTime)
    deadline_j37 = Column(DateTime, nullable=False)

    client = relationship("Client")
    transactions = relationship("Transaction", back_populates="dossier")
    documents = relationship("Document", back_populates="dossier")


class Transaction(Base):
    __tablename__ = "transaction"
    id = Column(UUID(as_uuid=True), primary_key=True, default=gen_uuid)
    client_id = Column(UUID(as_uuid=True), ForeignKey("client.id"))
    dossier_id = Column(UUID(as_uuid=True), ForeignKey("dossier.id"), nullable=True)
    montant = Column(Numeric(15, 2), nullable=False)
    devise = Column(String(3), nullable=False)
    pays = Column(String(100), nullable=False)
    ville = Column(String(100))
    date_transaction = Column(DateTime, nullable=False)
    statut = Column(String(20), default="A_APURER")
    ref_externe = Column(String(100))

    dossier = relationship("Dossier", back_populates="transactions")


class Document(Base):
    __tablename__ = "document"
    id = Column(UUID(as_uuid=True), primary_key=True, default=gen_uuid)
    dossier_id = Column(UUID(as_uuid=True), ForeignKey("dossier.id"))
    type_doc = Column(String(30), nullable=False)
    file_path = Column(Text, nullable=False)
    statut_ocr = Column(String(20), default="EN_ATTENTE")
    score_ocr = Column(Numeric(5, 2))
    ocr_data = Column(JSONB)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    dossier = relationship("Dossier", back_populates="documents")


class Agent(Base):
    __tablename__ = "agent"
    id = Column(UUID(as_uuid=True), primary_key=True, default=gen_uuid)
    nom = Column(String(100), nullable=False)
    prenom = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    role = Column(String(20), nullable=False)
    password_hash = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class AuditLog(Base):
    __tablename__ = "audit_log"
    id = Column(UUID(as_uuid=True), primary_key=True, default=gen_uuid)
    agent_id = Column(UUID(as_uuid=True), ForeignKey("agent.id"))
    dossier_id = Column(UUID(as_uuid=True), ForeignKey("dossier.id"))
    action = Column(String(20), nullable=False)
    txns_ia = Column(ARRAY(UUID(as_uuid=True)), default=list)
    txns_finales = Column(ARRAY(UUID(as_uuid=True)), default=list)
    commentaire = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)


class MessageAgent(Base):
    __tablename__ = "message_agent"
    id = Column(UUID(as_uuid=True), primary_key=True, default=gen_uuid)
    agent_id = Column(UUID(as_uuid=True), ForeignKey("agent.id"))
    dossier_id = Column(UUID(as_uuid=True), ForeignKey("dossier.id"))
    contenu = Column(Text, nullable=False)
    sent_at = Column(DateTime, default=datetime.utcnow)
    lu_client = Column(Boolean, default=False)


class Notification(Base):
    __tablename__ = "notification"
    id = Column(UUID(as_uuid=True), primary_key=True, default=gen_uuid)
    client_id = Column(UUID(as_uuid=True), ForeignKey("client.id"))
    dossier_id = Column(UUID(as_uuid=True), ForeignKey("dossier.id"), nullable=True)
    type_notif = Column(String(30), nullable=False)
    message = Column(Text, nullable=False)
    sent_at = Column(DateTime, default=datetime.utcnow)
    lu = Column(Boolean, default=False)
