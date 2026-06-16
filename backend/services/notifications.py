import os

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from models import Client, Notification

FCM_MOCK = os.getenv("FCM_MOCK", "true").lower() == "true"


async def send_notification(
    db: AsyncSession,
    client_id,
    type_notif: str,
    message: str,
    dossier_id=None,
) -> Notification:
    """Persists a notification and sends a (mock) FCM push to the client."""
    notif = Notification(
        client_id=client_id,
        dossier_id=dossier_id,
        type_notif=type_notif,
        message=message,
    )
    db.add(notif)
    await db.flush()

    if FCM_MOCK:
        res = await db.execute(select(Client).where(Client.id == client_id))
        client = res.scalar_one_or_none()
        token = client.fcm_token if client else None
        print(
            f"[FCM MOCK] -> client={client_id} token={token} "
            f"type={type_notif} message={message!r}"
        )

    return notif
