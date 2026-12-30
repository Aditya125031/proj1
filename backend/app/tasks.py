from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import text
from app.auth import current_user_id
from app.database import engine

router = APIRouter(tags=["tasks"])

Priority = Literal["low", "medium", "high"]
Status = Literal["todo", "in_progress", "completed"]

# IDs of the projects that belong to the logged-in user
OWNED = """(SELECT p.id FROM projects p
            JOIN workspaces w ON w.id = p.workspace_id
            WHERE w.user_id = :uid)"""

class TaskRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=200)
    description: str | None = None
    priority: Priority = "medium"
    status: Status = "todo"
    due_date: date | None = None

@router.post("/projects/{project_id}/tasks", status_code=201)
def create_task(project_id: int, data: TaskRequest,
                user_id: int = Depends(current_user_id)):
    with engine.begin() as conn:
        row = conn.execute(text(f"""
            INSERT INTO tasks (project_id, title, description, priority, status, due_date)
            SELECT id, :title, :description, :priority, :status, :due_date
            FROM projects WHERE id = :pid AND id IN {OWNED}
            RETURNING *
        """), {**data.model_dump(), "pid": project_id, "uid": user_id}).mappings().first()
    if row is None:
        raise HTTPException(404, "Project not found")
    return dict(row)

@router.get("/tasks")
def list_tasks(project_id: int | None = None, status: Status | None = None,
               priority: Priority | None = None, search: str | None = None,
               user_id: int = Depends(current_user_id)):
    with engine.connect() as conn:
        rows = conn.execute(text(f"""
            SELECT * FROM tasks
            WHERE project_id IN {OWNED}
              AND (CAST(:pid AS INTEGER) IS NULL OR project_id = :pid)
              AND (CAST(:status AS VARCHAR) IS NULL OR status = :status)
              AND (CAST(:priority AS VARCHAR) IS NULL OR priority = :priority)
              AND (CAST(:search AS VARCHAR) IS NULL
                   OR title ILIKE '%' || CAST(:search AS VARCHAR) || '%')
            ORDER BY id
        """), {"uid": user_id, "pid": project_id, "status": status,
               "priority": priority, "search": search}).mappings().all()
    return [dict(r) for r in rows]

@router.put("/tasks/{task_id}")
def update_task(task_id: int, data: TaskRequest,
                user_id: int = Depends(current_user_id)):
    with engine.begin() as conn:
        row = conn.execute(text(f"""
            UPDATE tasks SET title = :title, description = :description,
                priority = :priority, status = :status, due_date = :due_date
            WHERE id = :tid AND project_id IN {OWNED}
            RETURNING *
        """), {**data.model_dump(), "tid": task_id, "uid": user_id}).mappings().first()
    if row is None:
        raise HTTPException(404, "Task not found")
    return dict(row)

@router.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: int, user_id: int = Depends(current_user_id)):
    with engine.begin() as conn:
        result = conn.execute(
            text(f"DELETE FROM tasks WHERE id = :tid AND project_id IN {OWNED}"),
            {"tid": task_id, "uid": user_id})
    if result.rowcount == 0:
        raise HTTPException(404, "Task not found")

@router.get("/dashboard")
def dashboard(today: date, user_id: int = Depends(current_user_id)):
    with engine.connect() as conn:
        row = conn.execute(text(f"""
            SELECT
                COUNT(*) AS total,
                COUNT(*) FILTER (WHERE status = 'completed') AS completed,
                COUNT(*) FILTER (WHERE status <> 'completed') AS pending,
                COUNT(*) FILTER (WHERE status <> 'completed'
                                 AND due_date < :today) AS overdue
            FROM tasks
            WHERE project_id IN {OWNED}
        """), {"uid": user_id, "today": today}).mappings().first()
    return dict(row)