# Enterprise OPS Platform

> Modular ERP platform for multi-client enterprise operations.

## Monorepo Structure

```
enterprise-ops-platform/
├── apps/
│   └── web/                  # Vue 3 + TypeScript + Tailwind CSS frontend
├── services/
│   ├── api/                  # Python FastAPI backend (clean architecture)
│   └── ai/                   # Python AI service (LLM assistant skeleton)
├── packages/
│   └── shared/               # Shared types and utilities
├── package.json              # Root monorepo (pnpm workspaces)
├── pnpm-workspace.yaml
└── README.md
```

## Getting Started

### Frontend (Vue 3)
```bash
cd apps/web
pnpm install
pnpm dev
```

### Backend (FastAPI)
```bash
cd services/api
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### AI Service
```bash
cd services/ai
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

## Modules Roadmap
- [x] Dashboard
- [x] Auth / Login
- [ ] Master Data
- [ ] Purchasing
- [ ] Inventory
- [ ] Sales
- [ ] Accounting
- [ ] Production
- [ ] Approvals
- [ ] Reports
- [ ] AI Assistant
- [ ] Admin
