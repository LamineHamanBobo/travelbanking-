from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.utils import get_current_client
from database import get_db
from models import Client, Document, Dossier, MessageAgent, Transaction
from routers.transactions import deadline_and_remaining, first_transaction_date
from schemas import DossierDetailOut
from services.mock_ia import pre_apurement_mock

router = APIRouter(prefix="/dossiers", tags=["dossiers"])

DOC_TYPES = [
    "passeport",
    "billet_avion",
    "visa",
    "tampon_immigration",
    "certificat_scolarite",
    "ordre_mission",
]


@router.post("/upload")
async def upload_dossier(
    passeport: Optional[UploadFile] = File(None),
    billet_avion: Optional[UploadFile] = File(None),
    visa: Optional[UploadFile] = File(None),
    tampon_immigration: Optional[UploadFile] = File(None),
    certificat_scolarite: Optional[UploadFile] = File(None),
    ordre_mission: Optional[UploadFile] = File(None),
    client: Client = Depends(get_current_client),
    db: AsyncSession = Depends(get_db),
):
    from services.storage import save_upload

    first_date = await first_transaction_date(db, client.id)
    deadline, _ = deadline_and_remaining(first_date)
    if deadline is None:
        raise HTTPException(status_code=400, detail="Aucune transaction à apurer")

    dossier = Dossier(
        client_id=client.id,
        statut="SOUMIS",
        deadline_j37=deadline,
    )
    db.add(dossier)
    await db.flush()  # get dossier.id

    files = {
        "passeport": passeport,
        "billet_avion": billet_avion,
        "visa": visa,
        "tampon_immigration": tampon_immigration,
        "certificat_scolarite": certificat_scolarite,
        "ordre_mission": ordre_mission,
    }
    for type_doc, upl in files.items():
        if upl is not None:
            path = await save_upload(dossier.id, type_doc, upl)
            db.add(
                Document(
                    dossier_id=dossier.id,
                    type_doc=type_doc,
                    file_path=path,
                    statut_ocr="VERIFIE",
                    score_ocr=92.0,
                )
            )

    # Mock AI pre-clearance (human agent always validates last)
    result = await pre_apurement_mock(dossier.id, client.id, db)
    dossier.score_ia = result["score_ia"]
    dossier.pays_destination = result["pays_destination"]
    dossier.statut = "PRE_APURE"

    await db.commit()
    await db.refresh(dossier)

    return {
        "dossier_id": str(dossier.id),
        "statut": dossier.statut,
        "score_ia": float(dossier.score_ia) if dossier.score_ia is not None else None,
        "pays_destination": dossier.pays_destination,
        "txns_pre_apurees": [str(u) for u in result["txns_selectionnees"]],
    }


@router.get("/{dossier_id}", response_model=DossierDetailOut)
async def get_dossier(
    dossier_id: str,
    client: Client = Depends(get_current_client),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Dossier).where(Dossier.id == dossier_id))
    dossier = res.scalar_one_or_none()
    if not dossier or dossier.client_id != client.id:
        raise HTTPException(status_code=404, detail="Dossier introuvable")

    tx = await db.execute(
        select(Transaction).where(Transaction.dossier_id == dossier_id)
    )
    transactions = tx.scalars().all()

    docs = await db.execute(select(Document).where(Document.dossier_id == dossier_id))
    documents = docs.scalars().all()

    msg = await db.execute(
        select(MessageAgent)
        .where(MessageAgent.dossier_id == dossier_id)
        .order_by(MessageAgent.sent_at.desc())
        .limit(1)
    )
    dernier_message = msg.scalar_one_or_none()

    return DossierDetailOut(
        dossier=dossier,
        transactions=transactions,
        documents=documents,
        dernier_message=dernier_message,
    )
