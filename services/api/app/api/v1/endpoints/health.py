from fastapi import APIRouter, status
from datetime import datetime, timezone
import httpx
from app.core.config import settings

router = APIRouter(tags=["Health"])


@router.get("/health", summary="Health check")
async def health():
    return {
        "status": "ok",
        "service": "Enterprise OPS Platform API",
        "version": "1.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/health/ready", summary="Readiness check")
async def readiness():
    """Check if the service and its dependencies are ready."""
    db_ok = False
    try:
        from app.core.database import engine
        from sqlalchemy import text
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1;"))
            db_ok = True
    except Exception:
        db_ok = False

    ai_ok = False
    try:
        async with httpx.AsyncClient() as client:
            r = await client.get(f"{settings.AI_SERVICE_URL}/health", timeout=1.0)
            if r.status_code == 200:
                ai_ok = True
    except Exception:
        ai_ok = False

    return {
        "status": "ready" if (db_ok and ai_ok) else "degraded",
        "database": "online" if db_ok else "offline",
        "ai_service": "online" if ai_ok else "offline",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

