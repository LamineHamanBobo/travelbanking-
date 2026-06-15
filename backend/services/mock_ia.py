import asyncio
import random

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from models import Transaction


async def pre_apurement_mock(dossier_id, client_id, db: AsyncSession) -> dict:
    """Mock AI pre-clearance.

    Queries all A_APURER transactions of the client, links them to the
    dossier, sets their status to PROCESSING and returns the selected UUIDs
    plus a confidence score. The agent ALWAYS validates last.
    """
    await asyncio.sleep(2)  # Simulates analysis time

    score = round(random.uniform(75, 95), 2)

    res = await db.execute(
        select(Transaction)
        .where(Transaction.client_id == client_id)
        .where(Transaction.statut == "A_APURER")
        .order_by(Transaction.date_transaction.asc())
    )
    txns = res.scalars().all()

    selected = []
    pays = None
    for t in txns:
        t.dossier_id = dossier_id
        t.statut = "PROCESSING"
        selected.append(t.id)
        if pays is None:
            pays = t.pays

    await db.flush()

    return {
        "score_ia": score,
        "txns_selectionnees": selected,
        "pays_destination": pays or "Détecté automatiquement",
        "date_debut": None,
        "date_fin": None,
    }
