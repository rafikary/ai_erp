from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import httpx
from app.core.config import settings

router = APIRouter(prefix="/chat", tags=["AI Chat"])


# ── Schemas ────────────────────────────────────────────────────────────────────
class ChatMessage(BaseModel):
    role: str   # user | assistant | system
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    # ERP context injected by frontend
    active_module: Optional[str] = None
    metadata_context: Optional[list] = None   # entity definitions
    rules_context: Optional[list] = None      # active rules
    knowledge_context: Optional[list] = None  # relevant KB chunks
    include_knowledge: Optional[bool] = True  # whether to query RAG automatically
    safe_sql_mode: bool = True
    max_tokens: int = 1024


class ChatResponse(BaseModel):
    reply: str
    model: str
    sql_generated: Optional[str] = None
    entities_used: List[str] = []
    rules_triggered: List[str] = []
    documents_referenced: List[str] = []
    tokens_used: int
    execution_ms: int
    timestamp: str


# ── Endpoints ─────────────────────────────────────────────────────────────────
@router.post("", response_model=ChatResponse, summary="Context-aware ERP chat")
async def chat(request: ChatRequest):
    """
    ERP AI chat proxy endpoint.
    Forwards prompt and ERP context directly to the AI Service.
    """
    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(
                f"{settings.AI_SERVICE_URL}/v1/chat",
                json=request.model_dump(),
                timeout=60.0,
            )
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"AI Service error: {response.text}",
                )
            return response.json()
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502,
                detail=f"Failed to communicate with AI Service: {exc}",
            )
