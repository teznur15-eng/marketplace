"""File upload route — secure upload with validation and dedup."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from config.settings import settings
from database import get_session
from models.user import Role
from routes.deps import get_current_user
from services.storage_service import save_upload, is_allowed

router = APIRouter()


class UploadResult(BaseModel):
    path: str
    filename: str
    size: int
    sha256: str


@router.post("/project-file", response_model=UploadResult)
async def upload_project_file(
    file: UploadFile = File(...),
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Upload a main project file (zip/rar/etc). Developer only."""
    if user.role not in (Role.developer, Role.admin, Role.moderator):
        raise HTTPException(status_code=403, detail="Developer account required")

    if not file.filename or not is_allowed(file.filename):
        raise HTTPException(status_code=415, detail="File type not allowed")

    data = await file.read()
    max_bytes = settings.max_upload_mb * 1024 * 1024
    if len(data) > max_bytes:
        raise HTTPException(status_code=413, detail=f"File exceeds {settings.max_upload_mb}MB limit")

    rel_path, original_name, size, sha = await save_upload(data, file.filename, "projects")
    return UploadResult(path=rel_path, filename=original_name, size=size, sha256=sha)


@router.post("/image", response_model=UploadResult)
async def upload_image(
    file: UploadFile = File(...),
    user=Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Upload a demo image / avatar."""
    if not file.filename or not is_allowed(file.filename):
        raise HTTPException(status_code=415, detail="File type not allowed")

    data = await file.read()
    max_bytes = 10 * 1024 * 1024  # 10MB for images
    if len(data) > max_bytes:
        raise HTTPException(status_code=413, detail="Image exceeds 10MB limit")

    rel_path, original_name, size, sha = await save_upload(data, file.filename, "images")
    return UploadResult(path=rel_path, filename=original_name, size=size, sha256=sha)
