from fastapi import APIRouter, UploadFile, File
from ..storage import UPLOAD_DIR
router = APIRouter(prefix="/files", tags=["files"])
@router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    safe = file.filename.replace("/", "_").replace("\\", "_")
    target = UPLOAD_DIR / safe
    target.write_bytes(await file.read())
    return {"name": safe, "size": target.stat().st_size}
@router.get("")
def list_files():
    return [{"name": p.name, "size": p.stat().st_size} for p in UPLOAD_DIR.iterdir() if p.is_file()]
