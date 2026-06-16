from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.utils import get_current_client
from database import get_db
from models import Client, Transaction
from schemas import TransactionAApurerOut

router = APIRouter(prefix="/transactions", tags=["transactions"])


async def first_transaction_date(db: AsyncSession, client_id):
    """Returns the date of the client's FIRST transaction (global, per client)."""
    res = await db.execute(
        select(Transaction.date_transaction)
        .where(Transaction.client_id == client_id)
        .order_by(Transaction.date_transaction.asc())
        .limit(1)
    )
    return res.scalar_one_or_none()


def deadline_and_remaining(first_date):
    """J+37 is UNIQUE and GLOBAL per client, computed from the FIRST transaction."""
    if not first_date:
        return None, 0
    deadline = first_date + timedelta(days=37)
    delta = deadline - datetime.utcnow()
    return deadline, max(0, delta.days)


@router.get("/a-apurer", response_model=list[TransactionAApurerOut])
async def transactions_a_apurer(
    client: Client = Depends(get_current_client),
    db: AsyncSession = Depends(get_db),
):
    first_date = await first_transaction_date(db, client.id)
    deadline, jours_restants = deadline_and_remaining(first_date)

    res = await db.execute(
        select(Transaction)
        .where(Transaction.client_id == client.id)
        .where(Transaction.statut == "A_APURER")
        .order_by(Transaction.date_transaction.asc())
    )
    txns = res.scalars().all()

    return [
        TransactionAApurerOut(
            id=t.id,
            montant=t.montant,
            devise=t.devise,
            pays=t.pays,
            ville=t.ville,
            date_transaction=t.date_transaction,
            statut=t.statut,
            jours_restants=jours_restants,
            deadline_j37=deadline,
        )
        for t in txns
    ]
