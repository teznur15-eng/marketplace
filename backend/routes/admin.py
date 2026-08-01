"""Admin routes — dashboard stats, user management, project moderation."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import select, func, update
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_session
from models.user import User, Role
from models.project import Project, ProjectStatus
from models.order import Order, OrderStatus
from models.log import Log, LogLevel
from routes.deps import require_admin
from services.user_service import list_users, ban_user, unban_user, update_role

router = APIRouter()


class BanRequest(BaseModel):
    reason: str


class RoleRequest(BaseModel):
    role: Role


@router.get("/stats")
async def dashboard_stats(
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_session),
):
    total_users = await db.scalar(select(func.count(User.id)))
    total_projects = await db.scalar(select(func.count(Project.id)))
    total_orders = await db.scalar(select(func.count(Order.id)))
    total_revenue = await db.scalar(
        select(func.coalesce(func.sum(Order.amount), 0)).where(Order.status == OrderStatus.completed)
    )
    pending_projects = await db.scalar(
        select(func.count(Project.id)).where(Project.status == ProjectStatus.pending)
    )
    banned_users = await db.scalar(select(func.count(User.id)).where(User.is_banned == True))
    return {
        "users": total_users,
        "projects": total_projects,
        "orders": total_orders,
        "revenue": total_revenue,
        "pending_projects": pending_projects,
        "banned_users": banned_users,
    }


@router.get("/users")
async def admin_list_users(
    limit: int = Query(50, le=200),
    offset: int = 0,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_session),
):
    users = await list_users(db, limit, offset)
    return {
        "items": [
            {
                "id": u.id,
                "telegram_id": u.telegram_id,
                "username": u.username,
                "full_name": u.full_name,
                "email": u.email,
                "role": u.role.value,
                "is_banned": u.is_banned,
                "balance": u.balance,
                "warnings": u.warnings,
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u in users
        ]
    }


@router.post("/users/{user_id}/ban")
async def admin_ban_user(
    user_id: str,
    payload: BanRequest,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_session),
):
    await ban_user(db, user_id, payload.reason)
    return {"banned": True}


@router.post("/users/{user_id}/unban")
async def admin_unban_user(
    user_id: str,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_session),
):
    await unban_user(db, user_id)
    return {"banned": False}


@router.post("/users/{user_id}/role")
async def admin_set_role(
    user_id: str,
    payload: RoleRequest,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_session),
):
    await update_role(db, user_id, payload.role)
    return {"role": payload.role.value}


@router.get("/projects/pending")
async def pending_projects(
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_session),
):
    result = await db.execute(
        select(Project).where(Project.status == ProjectStatus.pending).order_by(Project.created_at.desc())
    )
    projects = result.scalars().all()
    return {
        "items": [
            {
                "id": p.id,
                "name": p.name,
                "developer_id": p.developer_id,
                "short_description": p.short_description,
                "price": p.price,
                "created_at": p.created_at.isoformat() if p.created_at else None,
            }
            for p in projects
        ]
    }


@router.post("/projects/{project_id}/approve")
async def approve_project(
    project_id: str,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_session),
):
    await db.execute(
        update(Project).where(Project.id == project_id).values(status=ProjectStatus.published)
    )
    await db.commit()
    return {"status": "published"}


@router.post("/projects/{project_id}/reject")
async def reject_project(
    project_id: str,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_session),
):
    await db.execute(
        update(Project).where(Project.id == project_id).values(status=ProjectStatus.rejected)
    )
    await db.commit()
    return {"status": "rejected"}


@router.get("/logs")
async def admin_logs(
    level: LogLevel | None = None,
    limit: int = Query(100, le=500),
    offset: int = 0,
    admin=Depends(require_admin),
    db: AsyncSession = Depends(get_session),
):
    q = select(Log).order_by(Log.created_at.desc()).limit(limit).offset(offset)
    if level:
        q = q.where(Log.level == level)
    result = await db.execute(q)
    logs = result.scalars().all()
    return {
        "items": [
            {
                "id": l.id,
                "level": l.level.value,
                "action": l.action,
                "detail": l.detail,
                "user_id": l.user_id,
                "created_at": l.created_at.isoformat() if l.created_at else None,
            }
            for l in logs
        ]
    }
