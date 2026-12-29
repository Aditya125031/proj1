from app.auth import router as auth_router
from fastapi import FastAPI
from sqlalchemy import text
from app.database import engine
from app.workspaces import router as workspaces_router
from app.tasks import router as tasks_router


app=FastAPI(title="TaskFlow")
app.include_router(auth_router)
app.include_router(workspaces_router)   # below the auth router
app.include_router(tasks_router)

@app.get("/health")
def health():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}
