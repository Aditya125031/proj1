import os
from app.auth import router as auth_router
from fastapi import FastAPI
from sqlalchemy import text
from app.database import engine
from app.workspaces import router as workspaces_router
from app.tasks import router as tasks_router
from fastapi.middleware.cors import CORSMiddleware


app=FastAPI(title="TaskFlow")
app.include_router(auth_router)
app.include_router(workspaces_router)   # below the auth router
app.include_router(tasks_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}
