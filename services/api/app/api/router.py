from fastapi import APIRouter
from app.api.v1.endpoints import health, auth, metadata, rules, knowledge, ai_studio, chat

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(health.router, prefix="/v1")
api_router.include_router(auth.router, prefix="/v1")

# ── AI Layer ───────────────────────────────────────────────────────────────────
api_router.include_router(metadata.router, prefix="/v1")
api_router.include_router(rules.router, prefix="/v1")
api_router.include_router(knowledge.router, prefix="/v1")
api_router.include_router(ai_studio.router, prefix="/v1")
api_router.include_router(chat.router, prefix="/v1")

# ── ERP Modules (stub — add progressively) ────────────────────────────────────
# api_router.include_router(purchasing.router, prefix="/v1/purchasing")
# api_router.include_router(inventory.router, prefix="/v1/inventory")
# api_router.include_router(sales.router, prefix="/v1/sales")
# api_router.include_router(accounting.router, prefix="/v1/accounting")
# api_router.include_router(production.router, prefix="/v1/production")
# api_router.include_router(approvals.router, prefix="/v1/approvals")
# api_router.include_router(reports.router, prefix="/v1/reports")
# api_router.include_router(master_data.router, prefix="/v1/master-data")
# api_router.include_router(admin.router, prefix="/v1/admin")
