from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import text
from app.auth import current_user_id
from app.database import engine

router = APIRouter(prefix="/workspaces", tags=["workspaces"])

class NameRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=100)

def check_owner(conn, workspace_id: int, user_id: int):
    found = conn.execute(
        text("SELECT 1 FROM workspaces WHERE id = :wid AND user_id = :uid"),
        {"wid": workspace_id, "uid": user_id},
    ).first()
    if found is None:
        raise HTTPException(404, "Workspace not found")

@router.get("")
def list_workspaces(user_id: int = Depends(current_user_id)):
    with engine.connect() as conn:
        rows = conn.execute(
            text("SELECT id, name FROM workspaces WHERE user_id = :uid ORDER BY id"),
            {"uid": user_id},
        ).mappings().all()
    return [dict(r) for r in rows]

@router.post("", status_code=201)
def create_workspace(data: NameRequest, user_id: int = Depends(current_user_id)):
    with engine.begin() as conn:
        row = conn.execute(
            text("""INSERT INTO workspaces (user_id, name) VALUES (:uid, :name)
                    ON CONFLICT (user_id, name) DO NOTHING
                    RETURNING id, name"""),
            {"uid": user_id, "name": data.name},
        ).mappings().first()
    if row is None:
        raise HTTPException(409, "Workspace already exists")
    return dict(row)

@router.get("/{workspace_id}/projects")
def list_projects(workspace_id: int, user_id: int = Depends(current_user_id)):
    with engine.connect() as conn:
        check_owner(conn, workspace_id, user_id)
        rows = conn.execute(
            text("SELECT id, name FROM projects WHERE workspace_id = :wid ORDER BY id"),
            {"wid": workspace_id},
        ).mappings().all()
    return [dict(r) for r in rows]

@router.post("/{workspace_id}/projects", status_code=201)
def create_project(workspace_id: int, data: NameRequest,
                   user_id: int = Depends(current_user_id)):
    with engine.begin() as conn:
        check_owner(conn, workspace_id, user_id)
        row = conn.execute(
            text("""INSERT INTO projects (workspace_id, name) VALUES (:wid, :name)
                    ON CONFLICT (workspace_id, name) DO NOTHING
                    RETURNING id, name"""),
            {"wid": workspace_id, "name": data.name},
        ).mappings().first()
    if row is None:
        raise HTTPException(409, "Project already exists")
    return dict(row)