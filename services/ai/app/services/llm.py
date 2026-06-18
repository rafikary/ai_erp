"""
LLM Service — Provider abstraction with layered fallback.

Priority:
  1. OpenAI (if OPENAI_API_KEY set)
  2. Ollama (if running on localhost:11434)
  3. Smart mock (always available, no external dependency)
"""
import os
import re
from typing import Optional


class LLMService:
    def __init__(self):
        self.provider = self._detect_provider()

    def _detect_provider(self) -> str:
        if os.getenv("OPENAI_API_KEY"):
            return "openai"
        # Check Ollama availability (non-blocking)
        try:
            import httpx
            r = httpx.get("http://localhost:11434/api/tags", timeout=1.0)
            if r.status_code == 200:
                return "ollama"
        except Exception:
            pass
        return "mock"

    async def complete(
        self,
        user: str,
        system: str = "You are an AI assistant for an enterprise ERP system.",
        max_tokens: int = 1024,
        temperature: float = 0.3,
    ) -> str:
        if self.provider == "openai":
            return await self._openai(system, user, max_tokens, temperature)
        if self.provider == "ollama":
            return await self._ollama(system, user, max_tokens)
        return self._mock(user)

    async def _openai(self, system: str, user: str, max_tokens: int, temperature: float) -> str:
        try:
            from openai import AsyncOpenAI
            client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))
            model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
            response = await client.chat.completions.create(
                model=model,
                messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
                max_tokens=max_tokens,
                temperature=temperature,
            )
            return response.choices[0].message.content or ""
        except Exception as e:
            return f"OpenAI error: {e}. Falling back to mock."

    async def _ollama(self, system: str, user: str, max_tokens: int) -> str:
        try:
            import httpx
            model = os.getenv("OLLAMA_MODEL", "qwen2.5-coder:1.5b")
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    "http://localhost:11434/api/chat",
                    json={
                        "model": model,
                        "messages": [
                            {"role": "system", "content": system},
                            {"role": "user",   "content": user},
                        ],
                        "stream": False,
                        "options": {"num_predict": max_tokens},
                    },
                    timeout=120.0,
                )
                result = response.json()
                return result.get("message", {}).get("content", "") or result.get("response", "")
        except Exception as e:
            return f"Ollama error: {e}. Ensure Ollama is running."

    def _mock(self, user: str) -> str:
        """Smart mock responses for development without API keys."""
        u = user.lower()
        if "create" in u and ("po" in u or "purchase" in u):
            return "Draft PO created successfully. Routed to Manager for approval per active rules."
        if "inventory" in u and ("stock" in u or "minimum" in u):
            return "Found 24 SKUs below minimum stock level. Low Stock Alert rule triggered. Replenishment POs recommended."
        if "sales report" in u or "revenue" in u:
            return "MTD Revenue: Rp 4.82 Billion (+12.4% vs prior month). Top performer: Region Jawa (+18%)."
        if "pending" in u and "approval" in u:
            return "28 items pending approval. 5 high-priority above Rp 10M require immediate action."
        if "reject" in u or "why" in u:
            return "Rejection reason: Vendor not in approved list. Audit trail logged. Director approval required for resubmission."
        if "rule" in u:
            return "3 active rules evaluated. PO High Value Approval triggered (amount > Rp 100M)."
        return (
            "I'm the Enterprise OPS AI (mock mode). Connect OpenAI or Ollama for production responses. "
            "Current context: metadata entities loaded, active rules monitored, knowledge base indexed."
        )


# Singleton
llm_service = LLMService()
