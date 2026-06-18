from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone
import httpx
from app.core.config import settings

router = APIRouter(prefix="/ai-studio", tags=["AI Studio"])


# ── Schemas ────────────────────────────────────────────────────────────────────
class GenerateRequest(BaseModel):
    prompt: str
    include_schema: bool = True
    include_forms: bool = True
    include_workflow: bool = True
    include_reports: bool = True
    include_dashboard: bool = True
    metadata_context: Optional[dict] = None   # existing entities as context
    rules_context: Optional[list] = None      # existing rules as context


class GenerateSchemaRequest(BaseModel):
    prompt: str
    existing_entities: Optional[list] = None


class GenerateWorkflowRequest(BaseModel):
    module_name: str
    entities: list
    business_description: Optional[str] = None


class GenerateReportRequest(BaseModel):
    module_name: str
    entity: str
    report_type: str = "summary"  # summary | detail | trend | aging


# ── Endpoints ─────────────────────────────────────────────────────────────────
@router.post("/generate", summary="Generate complete module from prompt")
async def generate_module(payload: GenerateRequest):
    async with httpx.AsyncClient() as client:
        try:
            metadata_ctx = None
            if payload.metadata_context:
                metadata_ctx = payload.metadata_context.get("entities", []) if isinstance(payload.metadata_context, dict) else payload.metadata_context

            ai_payload = {
                "prompt": payload.prompt,
                "metadata_context": metadata_ctx,
                "rules_context": payload.rules_context
            }
            response = await client.post(
                f"{settings.AI_SERVICE_URL}/v1/studio/generate",
                json=ai_payload,
                timeout=60.0,
            )
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"AI Service error: {response.text}",
                )

            ai_result = response.json()
            module_name = ai_result.get("module_name", "Generated Module")
            table_name = ai_result.get("table_name", "generated_table")

            result = {
                "module_name": module_name,
                "generated_at": ai_result.get("generated_at"),
                "prompt": payload.prompt,
            }

            if payload.include_schema:
                result["schema"] = ai_result.get("schema")
            if payload.include_forms:
                result["forms"] = _generate_forms(module_name)
            if payload.include_workflow:
                result["workflow"] = ai_result.get("workflow")
            if payload.include_reports:
                result["reports"] = ai_result.get("reports")
            if payload.include_dashboard:
                result["dashboard_cards"] = ai_result.get("dashboard_cards")

            return result
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502,
                detail=f"Failed to communicate with AI Service: {exc}",
            )


@router.post("/generate/schema", summary="Generate database schema from prompt")
async def generate_schema(payload: GenerateSchemaRequest):
    module_name = _extract_module_name(payload.prompt)
    return _generate_schema(module_name, module_name.lower().replace(" ", "_") + "s")


@router.post("/generate/workflow", summary="Generate workflow from module definition")
async def generate_workflow(payload: GenerateWorkflowRequest):
    return _generate_workflow(payload.module_name)


@router.post("/generate/report", summary="Generate report template")
async def generate_report(payload: GenerateReportRequest):
    table = payload.entity.lower() + "s"
    return _generate_reports(payload.module_name, table)


# ── Internal generators ────────────────────────────────────────────────────────
def _extract_module_name(prompt: str) -> str:
    import re
    match = re.search(r"(?:create|build|generate|make)\s+(.+?)(?:\s+module|\s+system|\s+workflow|$)", prompt, re.I)
    if match:
        return match.group(1).strip().title()
    words = prompt.split()[:3]
    return " ".join(words).title()


def _generate_schema(module_name: str, table_name: str) -> dict:
    return {
        "entities": [
            {
                "name": module_name.replace(" ", ""),
                "table_name": table_name,
                "fields": [
                    {"id": "1", "name": "id",          "label": "ID",          "type": "string",   "required": True},
                    {"id": "2", "name": "code",         "label": "Code",        "type": "string",   "required": True},
                    {"id": "3", "name": "name",         "label": "Name",        "type": "string",   "required": True},
                    {"id": "4", "name": "description",  "label": "Description", "type": "text",     "required": False},
                    {"id": "5", "name": "status",       "label": "Status",      "type": "enum",     "required": True, "default_value": "draft", "enum_values": ["draft", "active", "inactive", "closed"]},
                    {"id": "6", "name": "total_amount", "label": "Total Amount","type": "currency",  "required": False},
                    {"id": "7", "name": "created_by",   "label": "Created By",  "type": "relation", "required": True, "related_entity": "User"},
                    {"id": "8", "name": "created_at",   "label": "Created At",  "type": "datetime", "required": True},
                ],
                "sql": f"CREATE TABLE {table_name} (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  code VARCHAR(20) NOT NULL UNIQUE,\n  name VARCHAR(255) NOT NULL,\n  description TEXT,\n  status VARCHAR(20) DEFAULT 'draft',\n  total_amount NUMERIC(20,2),\n  created_by UUID REFERENCES users(id),\n  created_at TIMESTAMPTZ DEFAULT NOW()\n);",
            }
        ]
    }


def _generate_forms(module_name: str) -> list:
    return [{
        "entity_name": module_name.replace(" ", ""),
        "form_title": f"New {module_name}",
        "sections": [
            {
                "title": "General Information",
                "fields": [
                    {"field": {"id": "1", "name": "code", "label": "Code", "type": "string", "required": True}, "col_span": 1},
                    {"field": {"id": "2", "name": "name", "label": "Name", "type": "string", "required": True}, "col_span": 1},
                    {"field": {"id": "3", "name": "description", "label": "Description", "type": "text", "required": False}, "col_span": 2},
                ]
            },
            {
                "title": "Configuration",
                "fields": [
                    {"field": {"id": "4", "name": "status", "label": "Status", "type": "enum", "required": True, "default_value": "draft"}, "col_span": 1},
                    {"field": {"id": "5", "name": "total_amount", "label": "Total Amount", "type": "currency", "required": False}, "col_span": 1},
                ]
            }
        ]
    }]


def _generate_workflow(module_name: str) -> dict:
    return {
        "name": f"{module_name} Approval Workflow",
        "steps": [
            {"id": "s1", "name": "Submit Form",          "type": "form",         "config": {"form": module_name.lower()}, "next_steps": ["s2"]},
            {"id": "s2", "name": "Manager Review",       "type": "approval",     "config": {"role": "manager", "timeout_hours": 24}, "next_steps": ["s3", "s5"]},
            {"id": "s3", "name": "Director Approval",    "type": "approval",     "config": {"role": "director", "condition": "amount > 100000000"}, "next_steps": ["s4"]},
            {"id": "s4", "name": "Post to System",       "type": "action",       "config": {"action": "post"}, "next_steps": []},
            {"id": "s5", "name": "Notify Rejection",     "type": "notification", "config": {"template": "rejected"}, "next_steps": []},
        ]
    }


def _generate_reports(module_name: str, table_name: str) -> list:
    return [
        {
            "name": f"{module_name} Summary",
            "description": "Monthly summary grouped by status",
            "query": f"SELECT status, COUNT(*) AS count, SUM(total_amount) AS total FROM {table_name} GROUP BY status",
            "columns": [{"key": "status", "label": "Status", "type": "string"}, {"key": "count", "label": "Count", "type": "number"}, {"key": "total", "label": "Total", "type": "currency"}],
            "chart_type": "bar",
        },
        {
            "name": f"{module_name} Detail List",
            "description": "Full transaction list with filters",
            "query": f"SELECT * FROM {table_name} ORDER BY created_at DESC LIMIT 100",
            "columns": [{"key": "code", "label": "Code", "type": "string"}, {"key": "name", "label": "Name", "type": "string"}, {"key": "status", "label": "Status", "type": "string"}, {"key": "total_amount", "label": "Amount", "type": "currency"}],
            "chart_type": "table",
        }
    ]


def _generate_dashboard(module_name: str, table_name: str) -> list:
    return [
        {"title": f"Total {module_name}s",    "type": "stat", "query": f"SELECT COUNT(*) FROM {table_name}", "icon": "FileText", "color": "#6366f1"},
        {"title": "Pending Approval",         "type": "stat", "query": f"SELECT COUNT(*) FROM {table_name} WHERE status='pending'", "icon": "Clock", "color": "#f59e0b"},
        {"title": "This Month Total",         "type": "stat", "query": f"SELECT SUM(total_amount) FROM {table_name} WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW())", "icon": "DollarSign", "color": "#10b981"},
    ]
