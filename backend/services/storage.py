import os

import aiofiles
from fastapi import UploadFile

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")


async def save_upload(dossier_id, type_doc: str, file: UploadFile) -> str:
    """Saves an uploaded file to uploads/<dossier_id>/ (mock S3).

    Returns the relative stored path.
    """
    folder = os.path.join(UPLOAD_DIR, str(dossier_id))
    os.makedirs(folder, exist_ok=True)

    safe_name = os.path.basename(file.filename or f"{type_doc}.bin")
    filename = f"{type_doc}_{safe_name}"
    path = os.path.join(folder, filename)

    async with aiofiles.open(path, "wb") as out:
        content = await file.read()
        await out.write(content)

    return path
