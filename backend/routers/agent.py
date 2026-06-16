from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.utils import require_role
from database import get_db
from models import Agent, AuditLog, Client, Document, Dossier, MessageAgent, Transaction
from routers.transactions import deadline_and_remaining, first_transaction_date
from schemas import AnomalieIn, ApurerIn
from services.notifications import send_notification

router = APIRouter(prefix="/agent", tags=["agent"])


def _txn_dict(t: Transaction):
    return {
        "id": str(t.id),
        "montant": float(t.montant),
        "devise": t.devise,
        "pays": t.pays,
        "ville": t.ville,
        "date_transaction": t.date_transaction.isoformat(),
        "statut": t.statut,
    }


@router.get("/voyages")
async def voyages(
    agent: Agent = Depends(require_role("AGENT")),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(Dossier)
        .where(Dossier.statut == "PRE_APURE")
        .order_by(Dossier.deadline_j37.asc())
    )
    dossiers = res.scalars().all()

    out = []
    for d in dossiers:
        cl = (await db.execute(select(Client).where(Client.id == d.client_id))).scalar_one_or_none()

        # transactions pre-cleared by AI = linked to this dossier (PROCESSING)
        pre = (
            await db.execute(
                select(Transaction)
                .where(Transaction.dossier_id == d.id)
                .where(Transaction.statut == "PROCESSING")
                .order_by(Transaction.date_transaction.asc())
            )
        ).scalars().all()

        # remaining non-selected transactions of the client still A_APURER
        restantes = (
            await db.execute(
                select(Transaction)
                .where(Transaction.client_id == d.client_id)
                .where(Transaction.statut == "A_APURER")
                .order_by(Transaction.date_transaction.asc())
            )
        ).scalars().all()

        documents = (
            await db.execute(select(Document).where(Document.dossier_id == d.id))
        ).scalars().all()

        first_date = await first_transaction_date(db, d.client_id)
        _, jours_restants = deadline_and_remaining(first_date)

        out.append(
            {
                "id": str(d.id),
                "dossier_id": str(d.id),
                "client": {
                    "id": str(cl.id) if cl else None,
                    "cid": cl.cid if cl else None,
                    "nom": cl.nom if cl else "",
                    "prenom": cl.prenom if cl else "",
                }
                if cl
                else {},
                "pays_destination": d.pays_destination,
                "date_debut": d.date_debut.isoformat() if d.date_debut else None,
                "date_fin": d.date_fin.isoformat() if d.date_fin else None,
                "score_ia": float(d.score_ia) if d.score_ia is not None else None,
                "deadline_j37": d.deadline_j37.isoformat(),
                "jours_restants": jours_restants,
                "txns_pre_apurees": [_txn_dict(t) for t in pre],
                "txns_restantes": [_txn_dict(t) for t in restantes],
                "documents": [
                    {
                        "id": str(doc.id),
                        "type_doc": doc.type_doc,
                        "file_path": doc.file_path,
                        "statut_ocr": doc.statut_ocr,
                    }
                    for doc in documents
                ],
            }
        )
    return out


@router.post("/dossiers/{dossier_id}/apurer")
async def apurer(
    dossier_id: str,
    payload: ApurerIn,
    agent: Agent = Depends(require_role("AGENT")),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Dossier).where(Dossier.id == dossier_id))
    dossier = res.scalar_one_or_none()
    if not dossier:
        raise HTTPException(status_code=404, detail="Dossier introuvable")

    # txns the AI had pre-selected (linked + PROCESSING)
    pre = (
        await db.execute(
            select(Transaction)
            .where(Transaction.dossier_id == dossier_id)
            .where(Transaction.statut == "PROCESSING")
        )
    ).scalars().all()
    txns_ia = {t.id for t in pre}
    txns_finales = {u for u in payload.txns_finales}

    # Apply the agent's final decision (human in the loop)
    for t in pre:
        if t.id in txns_finales:
            t.statut = "APUREE"
        else:
            t.statut = "NON_COUVERTE"

    # Allow adding client transactions that were not pre-selected by the AI
    extra_ids = txns_finales - txns_ia
    if extra_ids:
        extra = (
            await db.execute(
                select(Transaction)
                .where(Transaction.client_id == dossier.client_id)
                .where(Transaction.id.in_(extra_ids))
            )
        ).scalars().all()
        for t in extra:
            t.dossier_id = dossier.id
            t.statut = "APUREE"

    dossier.statut = "VALIDE"
    dossier.apured_at = datetime.utcnow()

    action = "APURE" if txns_ia == txns_finales else "APURE_MODIFIE"
    db.add(
        AuditLog(
            agent_id=agent.id,
            dossier_id=dossier.id,
            action=action,
            txns_ia=list(txns_ia),
            txns_finales=list(txns_finales),
            commentaire=None,
        )
    )

    await send_notification(
        db,
        dossier.client_id,
        "APUREMENT",
        "Votre dossier a été apuré par un agent Ecobank.",
        dossier_id=dossier.id,
    )

    await db.commit()
    return {"success": True, "action": action, "dossier_id": str(dossier.id)}


@router.post("/dossiers/{dossier_id}/anomalie")
async def anomalie(
    dossier_id: str,
    payload: AnomalieIn,
    agent: Agent = Depends(require_role("AGENT")),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Dossier).where(Dossier.id == dossier_id))
    dossier = res.scalar_one_or_none()
    if not dossier:
        raise HTTPException(status_code=404, detail="Dossier introuvable")

    db.add(
        MessageAgent(
            agent_id=agent.id,
            dossier_id=dossier.id,
            contenu=payload.contenu,
        )
    )
    dossier.statut = "ANOMALIE"

    db.add(
        AuditLog(
            agent_id=agent.id,
            dossier_id=dossier.id,
            action="ANOMALIE",
            commentaire=payload.contenu,
        )
    )

    await send_notification(
        db,
        dossier.client_id,
        "ANOMALIE",
        f"Un agent a signalé une anomalie sur votre dossier : {payload.contenu}",
        dossier_id=dossier.id,
    )

    await db.commit()
    return {"success": True, "dossier_id": str(dossier.id)}
