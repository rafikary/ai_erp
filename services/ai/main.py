"""
Enterprise OPS Platform — AI Service
====================================
Port: 8001

Architecture:
  /v1/chat      — Context-aware ERP chat (metadata + rules + KB)
  /v1/studio    — Module generation from prompt
  /v1/rag       — RAG document ingestion + retrieval
  /v1/analyze   — Structured data analysis

LLM Strategy (layered fallback):
  1. OpenAI if OPENAI_API_KEY set
  2. Ollama if running on port 11434
  3. Smart mock (works immediately, no API key needed)

Run:
  uvicorn main:app --reload --port 8001
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from app.routers import chat, studio, rag
from app.services.llm import llm_service


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("[AI] Enterprise OPS AI Service starting on :8001")
    print(f"   LLM Backend: {llm_service.provider}")
    print("   Endpoints: /v1/chat /v1/studio /v1/rag /v1/analyze")
    yield
    print("[SHUTDOWN] AI Service shutting down")


app = FastAPI(
    title="Enterprise OPS AI Service",
    version="1.0.0",
    description="AI intelligence layer for Enterprise OPS Platform — RAG, generation, and context-aware ERP chat.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:8000", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────────────────────────────────────
app.include_router(chat.router,   prefix="/v1")
app.include_router(studio.router, prefix="/v1")
app.include_router(rag.router,    prefix="/v1")


# ── Core routes ────────────────────────────────────────────────────────────────
@app.get("/", tags=["Root"])
async def root():
    return {
        "service": "Enterprise OPS AI Service",
        "version": "1.0.0",
        "provider": llm_service.provider,
        "endpoints": ["/v1/chat", "/v1/studio/generate", "/v1/rag/ingest", "/v1/rag/query", "/v1/analyze"],
    }


@app.get("/health", tags=["Health"])
async def health():
    return {
        "status": "ok",
        "service": "Enterprise OPS AI Service",
        "llm_provider": llm_service.provider,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/v1/analyze", tags=["Analysis"])
async def analyze(data: dict):
    """Analyze ERP data and return structured insights."""
    query = data.get("query", "")
    module = data.get("module")
    response = await llm_service.complete(
        system="You are an ERP data analyst. Analyze the provided data and return structured insights.",
        user=f"Module: {module or 'all'}\nQuery: {query}\nData: {data.get('data', {})}",
    )
    return {
        "query": query,
        "module": module,
        "insights": response,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
