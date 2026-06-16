from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.utils import get_current_client
from database import get_db
from models import Client, Notification
from schemas import NotificationOut

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=list[NotificationOut])
async def list_notifications(
    client: Client = Depends(get_current_client),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(
        select(Notification)
        .where(Notification.client_id == client.id)
        .where(Notification.lu.is_(False))
        .order_by(Notification.sent_at.desc())
    )
    return res.scalars().all()


@router.put("/{notif_id}/lire")
async def mark_read(
    notif_id: str,
    client: Client = Depends(get_current_client),
    db: AsyncSession = Depends(get_db),
):
    res = await db.execute(select(Notification).where(Notification.id == notif_id))
    notif = res.scalar_one_or_none()
    if not notif or notif.client_id != client.id:
        raise HTTPException(status_code=404, detail="Notification introuvable")
    notif.lu = True
    await db.commit()
    return {"success": True}
