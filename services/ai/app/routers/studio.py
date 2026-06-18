from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timezone
from app.services.llm import llm_service
import re

router = APIRouter(prefix="/studio", tags=["AI Studio"])


class GenerateRequest(BaseModel):
    prompt: str
    metadata_context: Optional[list] = None
    rules_context: Optional[list] = None


@router.post("/generate", summary="Generate ERP module from prompt")
async def generate_module(payload: GenerateRequest):
    """Generate complete module definition from natural language prompt."""
    module_name = _extract_name(payload.prompt)
    table = module_name.lower().replace(" ", "_") + "s"

    # Build context-aware prompt
    ctx = ""
    if payload.metadata_context:
        existing = [e.get("name") for e in payload.metadata_context]
        ctx = f"\nExisting entities in system: {', '.join(existing)}. Reuse relationships where appropriate."

    system = (
        "You are an ERP database architect. Generate a complete ERP module definition in JSON format "
        "with entities, fields, workflow steps, report queries, and dashboard KPIs. "
        "Use PostgreSQL-compatible SQL. Follow ERP best practices."
    )
    user = f"Generate the '{module_name}' ERP module.{ctx}\nPrompt: {payload.prompt}"

    llm_response = await llm_service.complete(system=system, user=user, max_tokens=2048)

    # Return structured result (LLM response + derived schema)
    return {
        "module_name": module_name,
        "table_name": table,
        "llm_narrative": llm_response,
        "schema": _build_schema(module_name, table),
        "workflow": _build_workflow(module_name),
        "reports": _build_reports(module_name, table),
        "dashboard_cards": _build_dashboard(module_name, table),
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


@router.post("/generate/sql", summary="Generate SQL DDL from entity definition")
async def generate_sql(entity: dict):
    """Convert entity metadata to PostgreSQL CREATE TABLE statement."""
    system = "You are a PostgreSQL expert. Generate clean, production-ready DDL."
    user = f"Generate CREATE TABLE SQL for this entity:\n{entity}"
    sql = await llm_service.complete(system=system, user=user, max_tokens=512)
    return {"sql": sql, "generated_at": datetime.now(timezone.utc).isoformat()}


# ── Helpers ────────────────────────────────────────────────────────────────────
def _extract_name(prompt: str) -> str:
    m = re.search(r"(?:create|build|generate|make)\s+(.+?)(?:\s+module|\s+system|\s+workflow|$)", prompt, re.I)
    return m.group(1).strip().title() if m else " ".join(prompt.split()[:3]).title()


def _build_schema(name: str, table: str) -> dict:
    return {
        "entities": [{
            "name": name.replace(" ", ""),
            "table_name": table,
            "fields": [
                {"id": "1", "name": "id",          "type": "uuid",     "required": True,  "label": "ID"},
                {"id": "2", "name": "code",         "type": "string",   "required": True,  "label": "Code"},
                {"id": "3", "name": "name",         "type": "string",   "required": True,  "label": "Name"},
                {"id": "4", "name": "description",  "type": "text",     "required": False, "label": "Description"},
                {"id": "5", "name": "status",       "type": "enum",     "required": True,  "label": "Status", "enum_values": ["draft", "pending", "approved", "rejected", "closed"]},
                {"id": "6", "name": "total_amount", "type": "currency", "required": False, "label": "Total Amount"},
                {"id": "7", "name": "created_at",   "type": "datetime", "required": True,  "label": "Created At"},
                {"id": "8", "name": "created_by",   "type": "relation", "required": True,  "label": "Created By", "related_entity": "User"},
            ],
            "sql": (
                f"CREATE TABLE {table} (\n"
                f"  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n"
                f"  code VARCHAR(20) NOT NULL UNIQUE,\n"
                f"  name VARCHAR(255) NOT NULL,\n"
                f"  description TEXT,\n"
                f"  status VARCHAR(20) DEFAULT 'draft',\n"
                f"  total_amount NUMERIC(20,2),\n"
                f"  created_at TIMESTAMPTZ DEFAULT NOW(),\n"
                f"  created_by UUID REFERENCES users(id)\n"
                f");"
            ),
        }],
    }


def _build_workflow(name: str) -> dict:
    return {
        "name": f"{name} Approval Workflow",
        "steps": [
            {"id": "s1", "name": "Submit", "type": "form", "config": {}, "next_steps": ["s2"]},
            {"id": "s2", "name": "Manager Review", "type": "approval", "config": {"role": "manager"}, "next_steps": ["s3", "s4"]},
            {"id": "s3", "name": "Director Approval", "type": "approval", "config": {"role": "director", "condition": "amount > 100000000"}, "next_steps": ["s5"]},
            {"id": "s4", "name": "Reject Notification", "type": "notification", "config": {}, "next_steps": []},
            {"id": "s5", "name": "Post", "type": "action", "config": {"action": "post"}, "next_steps": []},
        ],
    }


def _build_reports(name: str, table: str) -> list:
    return [
        {"name": f"{name} Summary", "chart_type": "bar", "query": f"SELECT status, COUNT(*), SUM(total_amount) FROM {table} GROUP BY status"},
        {"name": f"{name} List", "chart_type": "table", "query": f"SELECT * FROM {table} ORDER BY created_at DESC LIMIT 100"},
    ]


def _build_dashboard(name: str, table: str) -> list:
    return [
        {"title": f"Total {name}s", "type": "stat", "query": f"SELECT COUNT(*) FROM {table}", "icon": "FileText", "color": "#6366f1"},
        {"title": "Pending", "type": "stat", "query": f"SELECT COUNT(*) FROM {table} WHERE status='pending'", "icon": "Clock", "color": "#f59e0b"},
    ]
