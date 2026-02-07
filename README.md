# CADly — AI-Powered Design for Manufacturing Platform

**CADly turns any CAD design into a manufacturing-ready part.** It connects to Fusion 360, detects manufacturing violations in real-time, auto-fixes geometry with one click, recommends machines and materials, and runs multi-agent AI design reviews — all from a single web interface.

> DFMPro charges $5,000/year. CADly does more, for free, in real-time.

---

## What It Does

| Feature | Description |
|---------|-------------|
| **DFM Violation Detection** | 13 rules across FDM, SLA, CNC, and Injection Molding. Detects thin walls, small holes, sharp corners, steep overhangs, deep holes, missing draft angles, and more. |
| **One-Click Auto-Fix** | Automatically thickens walls, resizes holes to standard drill sizes, and adds fillets to sharp corners — live in Fusion 360. |
| **Process Switch Simulator** | "What if I switch from CNC to FDM?" Instantly see which violations appear/disappear, the cost delta, and a step-by-step redesign roadmap. |
| **AI Design Review Board** | 4 specialist AI agents (CNC Expert, FDM Expert, Materials Engineer, Cost Optimizer) review your part in parallel via Dedalus Labs, then a synthesis agent combines their opinions with model handoff. |
| **Machine Recommendation** | Database of 16 real machines. Ranks by fit score based on build volume, precision, speed, and cost. |
| **Material Recommendation** | 23 materials with property spider charts. Ranked by weighted match to your requirements. |
| **Sustainability Scoring** | Waste analysis, carbon footprint per process, green score with letter grades, and AI-powered sustainability recommendations via a 3-agent Dedalus swarm. |
| **Cost Estimation** | FDM / SLA / CNC / Injection Molding cost breakdown with quantity curves and crossover point detection. |
| **Dedalus MCP Server** | All DFM tools exposed as an MCP server for deployment on Dedalus Labs infrastructure. |

---

## Architecture

```
┌──────────────────────────────────┐
│     Next.js Frontend (React)     │
│     localhost:8080               │
│     Tailwind CSS + React Query   │
└───────────┬──────────────────────┘
            │ HTTP + WebSocket
            ▼
┌──────────────────────────────────┐     ┌──────────────────────────┐
│     FastAPI Backend (Python)     │     │     Fusion 360 CAD       │
│     localhost:3000               │     │                          │
│                                  │     │   ┌──────────────────┐   │
│  ┌─── DFM Engine (13 rules)     │ HTTP│   │ Fusion Add-in    │   │
│  ├─── Auto-Fix Engine            │◄───►│   │ HTTP :5000       │   │
│  ├─── Process Simulator          │     │   │ Task queue for   │   │
│  ├─── Cost Estimator             │     │   │ thread safety    │   │
│  ├─── Machine/Material Matcher   │     │   └──────────────────┘   │
│  ├─── Sustainability Scorer      │     └──────────────────────────┘
│  └─── SSE Agent Streaming        │
│                                  │
│  Dedalus Labs Integration:       │     ┌──────────────────────────┐
│  ├─── AI Review Board (4 agents) │────►│   Dedalus Labs Cloud     │
│  ├─── AI Sustainability Scorer   │     │   Agent Orchestration    │
│  └─── Model Handoffs             │     │   MCP Server Hosting     │
│       (Haiku → Sonnet)           │     └──────────────────────────┘
│                                  │
│  Dedalus MCP Server:             │
│  └─── 11 tools for deployment    │
│       on Dedalus infrastructure  │
└──────────────────────────────────┘
```

---

## Dedalus Labs Integration

CADly uses Dedalus Labs for multi-agent AI orchestration and MCP server hosting.

### AI Design Review Board (`src/agents/`)

4 specialist agents run **in parallel** via `DedalusRunner`, with a **model handoff** from a fast extraction model to a powerful reasoning model:

```python
# Phase 1: 4 specialists run in parallel on fast model (Haiku)
results = await asyncio.gather(
    runner.run(input=cnc_prompt, model="anthropic/claude-haiku-3-5"),
    runner.run(input=fdm_prompt, model="anthropic/claude-haiku-3-5"),
    runner.run(input=materials_prompt, model="anthropic/claude-haiku-3-5"),
    runner.run(input=cost_prompt, model="anthropic/claude-haiku-3-5"),
)

# Phase 2: Model handoff → synthesis on powerful model (Sonnet)
synthesis = await runner.run(input=synthesis_prompt, model="anthropic/claude-sonnet-4-5")
```

**Agents:**
- **CNC Expert** — Evaluates machinability, tool access, fixturing, tolerances
- **FDM Expert** — Evaluates printability, orientation, support needs, layer adhesion
- **Materials Engineer** — Recommends materials per process, flags geometry-material conflicts
- **Cost Optimizer** — Finds cheapest path, identifies quantity breakpoints

### AI Sustainability Scoring (`src/sustainability/ai_scorer.py`)

3-agent Dedalus swarm:
1. **Environmental Analyst** + **Energy Expert** run in parallel
2. **Sustainability Synthesizer** combines both with model handoff

### Dedalus MCP Server (`src/dedalus_mcp_server.py`)

11 MCP tools packaged for deployment on Dedalus infrastructure:

| Tool | Description |
|------|-------------|
| `get_body_properties` | Volume, area, bounding box from Fusion 360 |
| `analyze_walls` | Wall thickness detection |
| `analyze_holes` | Hole geometry analysis |
| `get_edges_info` | Edge data for corner analysis |
| `get_faces_info` | Face normals for overhang detection |
| `run_dfm_analysis` | Full DFM violation check (13 rules) |
| `apply_dfm_fix` | Auto-fix a specific violation |
| `get_cost_estimates` | FDM/SLA/CNC/IM cost breakdown |
| `simulate_process_switch` | What-if process switching |
| `get_machine_recommendations` | Machine matching |
| `get_material_recommendations` | Material matching |

Deploy: Push to GitHub → Connect to Dedalus → 3-click deploy.

### SSE Agent Streaming (`POST /api/agent/analyze`)

Real-time streaming analysis endpoint using Dedalus agents:
- **Phase 1:** Geometry extraction from Fusion 360
- **Model Handoff:** Fast model → Powerful model (SSE event)
- **Phase 2:** Multi-agent AI reasoning via Dedalus
- **Streaming:** Individual findings streamed as SSE events
- **Final Report:** Synthesized results with AI review + costs

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 14, React 18, TypeScript, Tailwind CSS, React Query |
| **Backend** | Python 3.11, FastAPI, httpx (async), WebSockets |
| **CAD Integration** | Fusion 360 Add-in (HTTP server, task queue for thread safety) |
| **AI Agents** | Dedalus Labs SDK (`dedalus-labs`, `AsyncDedalus`, `DedalusRunner`) |
| **MCP Server** | Dedalus MCP Framework (`dedalus-mcp`, `@tool` decorator, `MCPServer`) |
| **Data** | JSON-driven rule engine, machine DB (16 machines), material DB (23 materials) |

---

## How to Run

**Prerequisites:** Python 3.11+, Node.js 18+, Fusion 360

```bash
# 1. Backend
pip install -r requirements.txt
cp .env.example .env  # Add DEDALUS_API_KEY
python -m uvicorn src.main:app --host 0.0.0.0 --port 3000 --app-dir .

# 2. Frontend (separate terminal)
cd frontend
npm install
npm run dev  # Runs on port 8080

# 3. Fusion 360 Add-in
# Load MCP/ directory as add-in in Fusion 360 (runs on port 5000)
```

Open **http://localhost:8080** in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Fusion 360 connection status |
| `POST` | `/api/analyze` | Run DFM analysis (13 rules) |
| `POST` | `/api/fix` | Apply single auto-fix |
| `POST` | `/api/fix-all` | Fix all violations in order |
| `GET` | `/api/cost` | Cost estimates (4 processes) |
| `POST` | `/api/cost/compare` | Cost comparison with quantity curves |
| `POST` | `/api/simulate` | Process switch simulation |
| `GET` | `/api/machines` | Machine recommendations |
| `GET` | `/api/materials` | Material recommendations |
| `GET` | `/api/sustainability` | Green score + waste/carbon |
| `POST` | `/api/review` | AI Design Review Board (Dedalus) |
| `POST` | `/api/agent/analyze` | SSE streaming agent analysis (Dedalus) |
| `WS` | `/ws` | Real-time updates |

---

## Project Structure

```
cadly-v2/
├── frontend/                    # Next.js 14 + TypeScript + Tailwind
│   ├── app/                     # Pages and layouts
│   ├── components/ui/           # React components (24 files)
│   ├── lib/api/                 # API clients (analysis, cost, agent, review, etc.)
│   ├── lib/types/               # TypeScript interfaces
│   └── lib/hooks/               # Custom hooks (WebSocket, analysis, fixes)
├── src/
│   ├── main.py                  # FastAPI entry point
│   ├── config.py                # Settings + Fusion endpoint registry (42 endpoints)
│   ├── dedalus_mcp_server.py    # Dedalus MCP server (11 tools)
│   ├── agents/                  # AI Review Board (4 specialists + synthesis)
│   │   ├── review_board.py      # Dedalus multi-agent orchestrator
│   │   ├── report_synthesizer.py
│   │   └── specialists/         # CNC, FDM, Materials, Cost agents
│   ├── analysis/                # Geometry analyzers (walls, holes, corners, overhangs)
│   ├── dfm/                     # Rule engine + registry (13 rules from JSON)
│   ├── fixes/                   # Auto-fix modules (hole, wall, corner)
│   ├── fusion/                  # Fusion 360 async HTTP client + geometry helpers
│   ├── simulator/               # Process switch + redesign planner
│   ├── recommend/               # Machine + material matching engine
│   ├── costs/                   # Cost estimator + quantity curves + comparison
│   ├── sustainability/          # Waste, carbon, green score, AI scorer (Dedalus)
│   ├── models/                  # Dataclasses (violations, geometry, costs, etc.)
│   └── api/                     # REST routes + WebSocket + middleware
├── MCP/                         # Fusion 360 Add-in (HTTP server on port 5000)
├── data/
│   ├── rules.json               # 13 DFM rules
│   ├── machines.json            # 16 machines with specs
│   ├── materials.json           # 23 materials with properties
│   └── standard_holes.json      # 76 standard drill sizes
└── requirements.txt
```

---

## Built By

**Nayansh Patni** — Carnegie Mellon University

Built for TartanHacks 2026.
