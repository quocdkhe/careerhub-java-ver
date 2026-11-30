# AI Service — CV/JD Matching Microservice

FastAPI service and RabbitMQ worker for AI-driven CV parsing, JD parsing, multi-dimensional scoring, and LLM-generated candidate evaluations.

## Architecture

```
Java API  ──→  PostgreSQL + transactional outbox
    │                    │
    └── RabbitMQ commands ──→ Python worker ──→ RabbitMQ results ──→ Java result consumers
                                  │
                                  └── downloads CVs from S3/R2

FastAPI HTTP endpoints remain available for Swagger and direct/manual use.
```

## Endpoints

| Method | Path | Purpose | LLM? |
|--------|------|---------|------|
| POST | `/ai/parse-jd` | JD text → structured JSON + embedding | ✅ |
| POST | `/ai/parse-cv` | CV URL(s) (S3/R2, PDF/DOCX) → structured JSON + embedding | ✅ |
| POST | `/ai/score` | CV ↔ JD → 5-dimension score + evaluation (narrative optional) | ❌ (✅ if `include_narrative=true`) |
| POST | `/ai/evaluate` | CV ↔ JD → qualitative HR narrative (skills/experience/education breakdown) | ✅ |
| GET | `/health` | Health check | ❌ |
| GET | `/docs` | Swagger UI | ❌ |

## Scoring Dimensions

| ID | Name | Method | Tech |
|----|------|--------|------|
| D1 | Semantic | Cosine similarity of embeddings, stretched over `[COSINE_MIN, COSINE_MAX]` | numpy |
| D2 | Skills | Weighted skill overlap — exact / implied (e.g. react → javascript) / fuzzy / category match | `skill_matcher.py` |
| D3 | Experience | `cv_years / jd_min_years`, capped at 1.0 | arithmetic |
| D4 | Education | `cv_degree_level / jd_required_degree_level`, capped at 1.0 | enum mapping |
| D5 | Location | Driving-time estimate (OSRM route on geocoded lat/lng) × work-mode fit (onsite/hybrid/remote) | Nominatim + OSRM |

`final_score = Σ(Di × Wi) × 100`, weights configurable per-request (`weights` field on `/ai/score`) or via `DEFAULT_WEIGHT_*` in `.env`.

## Setup

### 1. Install Dependencies

```bash
python -m venv .venv
source .venv/bin/activate      # Linux/macOS
.venv\Scripts\activate         # Windows
pip install -r requirements.txt
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env to set API keys
```

Embedding always uses Gemini (`gemini-embedding-001`), regardless of which `LLM_PROVIDER` you pick — so `GEMINI_API_KEY` is required in every setup.

**Free dev stack:**
```
LLM_PROVIDER=groq
GROQ_API_KEY=gsk_...
GEMINI_API_KEY=...             # still required for embeddings
```

**Production stack:**
```
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=...
```

### 3. Run the Server

Start RabbitMQ separately with Docker Compose. Then run this script from `scoring-service` to start
the Python worker and FastAPI natively. Their output is shown in the terminal:

```bash
./run.sh start
```

Stop the Python worker and FastAPI with:

```bash
./run.sh stop
```

RabbitMQ remains running in Docker Compose.

Open `http://localhost:8000/docs` for Swagger.

The Java application connects to RabbitMQ at `127.0.0.1:5672` by default. Set `RABBITMQ_HOST`,
`RABBITMQ_PORT`, `RABBITMQ_USER`, and `RABBITMQ_PASSWORD` in the Python `.env` if needed. For the
local compose setup, the defaults are `careerhub` / `careerhub-dev`.

### 4. Docker Deployment

```bash
docker-compose up --build
```

## Project Structure

```
MVP_AI_Matching/
├── app/
│   ├── main.py                  FastAPI app + router mounts
│   ├── config.py                pydantic-settings (loads .env, SCORE_DIMENSIONS)
│   ├── schemas.py                Pydantic models (ParsedCV, ParsedJD, CVJobEvaluation, ...)
│   ├── api/                     HTTP endpoints (parse, score, evaluate)
│   └── services/
│       ├── pdf_extractor.py       PDF/DOCX text extraction (+ OCR fallback)
│       ├── llm_client.py          Shared LLM client (anthropic/gemini/groq)
│       ├── parser.py              LLM-based CV/JD → structured JSON (+ geocoding)
│       ├── embedder.py            Gemini embeddings
│       ├── scorer.py              5-dimension scoring engine (D1-D5)
│       ├── skill_matcher.py       Skill alias/implied/fuzzy/category matching
│       ├── skill_data.py          Skill alias + category data
│       ├── skill_implies.py       Skill implication graph (e.g. react → javascript)
│       ├── evaluator.py           LLM narrative + qualitative evaluation
│       └── location_service.py    Geocoding + driving-time (Nominatim/OSRM)
├── tests/                       pytest unit tests (parser, scorer, evaluator — no LLM/network)
├── scripts/                     offline generation of the skill-implication data
├── quick_test.py                CLI smoke test against a running server
├── requirements.txt
├── .env.example
├── Dockerfile
├── docker-compose.yml
└── run.sh                       start/stop helper for RabbitMQ, worker, and FastAPI
```

## Testing

```bash
pytest -v
```

All tests are self-contained unit tests (LLM calls and geocoding are monkeypatched) — no API keys or network access needed.

## Manual Smoke Test

Against a running server (manual HTTP smoke path: health → parse-jd → parse-cv → score):

```bash
python quick_test.py --base-url http://localhost:8000
```

## Java RabbitMQ integration

For CV/JD parsing and application scoring, Java writes commands to its transactional outbox and
publishes them to RabbitMQ. The worker consumes CV, JD, and ready-application score commands, then
publishes results for Java to persist. Java does not call `/ai/parse-cv`, `/ai/parse-jd`, or
`/ai/score` over HTTP; those routes remain available for Swagger and manual callers. Qualitative
narrative is available separately via `/ai/evaluate`.
