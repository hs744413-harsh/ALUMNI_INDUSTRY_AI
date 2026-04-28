# AlumniSphere — Industry-Level Architecture & Improvement Plan

> **Scope**: Full analysis of the current codebase, proposed restructuring, AI system design, feature completion, database design, scalability, security, and DevOps — all targeting **100k+ users**.

---

## 1. Current State Audit

### 1.1 Backend (FastAPI + SQLite)

| Area | Current State | Verdict |
|---|---|---|
| **Framework** | FastAPI 2.0, sync endpoints | ✅ Good foundation |
| **Database** | SQLite (dev) / PostgreSQL (env var) | ⚠️ SQLite not production-ready |
| **ORM** | SQLAlchemy with `declarative_base` | ✅ Solid |
| **Models** | 4 tables: [User](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/models.py#5-13), [Alumni](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/models.py#15-26), [Job](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/models.py#28-38), [Event](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/models.py#40-49) | ❌ Missing: Chat, Session, Mentor, Notification |
| **Auth** | JWT with bcrypt, `python-jose` | ⚠️ No RBAC enforcement on routes |
| **AI** | Groq LLM, FAISS vector search, sklearn classifier | ⚠️ In-memory storage, no persistence |
| **API Design** | RESTful CRUD with Pydantic schemas | ⚠️ No pagination, no rate limiting |
| **Error Handling** | Basic HTTPExceptions | ⚠️ No global exception handler |
| **CORS** | `allow_origins=["*"]` | ❌ Security risk in production |
| **Secrets** | Hardcoded JWT secret, API key in [.env](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/.env) | ❌ Critical vulnerability |
| **Tests** | None | ❌ Zero test coverage |

### 1.2 Frontend (Vite + React)

| Area | Current State | Verdict |
|---|---|---|
| **Framework** | Vite 8 + React 19 | ✅ Modern stack |
| **Routing** | react-router-dom v7 with [PrivateRoute](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/frontend/src/App.jsx#13-17) | ✅ Good |
| **State** | AuthContext only, no global state manager | ⚠️ Limited state management |
| **API Layer** | Axios with JWT interceptor | ✅ Good foundation |
| **Pages** | 8 pages (Login, Dashboard, Alumni, Jobs, Events, Chat, Resume, Admin) | ✅ Feature-complete for MVP |
| **Components** | Only 1 shared component ([Layout](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/frontend/src/components/Layout.jsx#15-82)) | ❌ Not componentized |
| **Styling** | Single 34KB [index.css](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/frontend/src/index.css) | ⚠️ Monolithic, not modular |
| **Real-time** | None | ❌ No WebSocket/SSE |
| **Error Boundaries** | None | ❌ Missing |

### 1.3 AI Modules

| Module | Current State | Gap |
|---|---|---|
| [llm_chatbot.py](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/ai/llm_chatbot.py) | Groq (Llama-3.3-70b) with memory + context | Memory is [dict](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/ai/ml_engine.py#7-12) in RAM — lost on restart |
| [vector_search.py](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/ai/vector_search.py) | FAISS + `all-MiniLM-L6-v2` | In-memory only, no persist to disk |
| [career_advisor.py](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/ai/career_advisor.py) | Groq LLM for career advice | No structured output, no streaming |
| [resume_classifier.py](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/ai/resume_classifier.py) | sklearn model (TF-IDF + classifier) | Static model, no retraining pipeline |
| [skill_extractor.py](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/ai/skill_extractor.py) | Keyword match from hardcoded list | ❌ No NLP, misses variations |
| [mentor_recommender.py](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/ai/mentor_recommender.py) | CountVectorizer + cosine similarity | Adequate for small scale |
| [memory_store.py](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/ai/memory_store.py) | `defaultdict` in memory | ❌ Volatile, no TTL, no limit |
| [ml_engine.py](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/ai/ml_engine.py) | Loads `recommender.pkl` (missing file) | ❌ Broken — file doesn't exist |

### 1.4 Critical Gaps Summary

```mermaid
mindmap
  root((AlumniSphere Gaps))
    Security
      No RBAC on routes
      Hardcoded secrets
      CORS wildcard
      No rate limiting
    Scalability
      SQLite in production
      In-memory AI state
      No caching
      No message queue
    Features
      No real-time chat
      No mentorship booking
      No notifications
      No job AI matching
    DevOps
      No Docker
      No CI/CD
      No monitoring
      No health checks
    Quality
      Zero tests
      No logging framework
      No error boundaries
```

---

## 2. Proposed Architecture

### 2.1 Modular Monolith (Recommended over Microservices)

> **Why not microservices?** For a team handling a single product at this stage, a modular monolith gives you clean separation with **none** of the operational overhead of distributed systems. You can extract services later when organic scaling demands it.

```
alumni_industry_ai/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # App factory + lifespan
│   │   ├── config.py                  # Pydantic Settings (env vars)
│   │   ├── database.py                # Engine, SessionLocal, Base
│   │   ├── dependencies.py            # Shared deps (get_db, get_current_user)
│   │   │
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   │   ├── router.py
│   │   │   │   ├── service.py         # Business logic
│   │   │   │   ├── models.py          # SQLAlchemy models
│   │   │   │   ├── schemas.py         # Pydantic schemas
│   │   │   │   └── security.py        # JWT, hashing
│   │   │   │
│   │   │   ├── alumni/
│   │   │   │   ├── router.py
│   │   │   │   ├── service.py
│   │   │   │   ├── models.py
│   │   │   │   └── schemas.py
│   │   │   │
│   │   │   ├── jobs/
│   │   │   │   ├── router.py
│   │   │   │   ├── service.py
│   │   │   │   ├── models.py
│   │   │   │   └── schemas.py
│   │   │   │
│   │   │   ├── events/                # Same pattern
│   │   │   ├── chat/                  # WebSocket + REST
│   │   │   ├── mentorship/            # NEW: Booking system
│   │   │   ├── notifications/         # NEW: Real-time + email
│   │   │   └── admin/
│   │   │
│   │   ├── ai/
│   │   │   ├── pipeline.py            # Orchestrator
│   │   │   ├── embeddings.py          # Embedding service
│   │   │   ├── vector_store.py        # FAISS / ChromaDB
│   │   │   ├── rag.py                 # RAG chain
│   │   │   ├── chatbot.py             # LLM chatbot
│   │   │   ├── resume_analyzer.py     # Resume pipeline
│   │   │   ├── job_matcher.py         # NEW: AI job matching
│   │   │   ├── career_advisor.py
│   │   │   └── prompts/
│   │   │       ├── system.py          # System prompts
│   │   │       └── templates.py       # Prompt templates
│   │   │
│   │   ├── core/
│   │   │   ├── middleware.py           # Rate limiting, logging
│   │   │   ├── exceptions.py          # Global exception handlers
│   │   │   ├── logging.py             # Structured logging
│   │   │   └── cache.py               # Redis cache layer
│   │   │
│   │   └── migrations/                # Alembic
│   │       ├── env.py
│   │       └── versions/
│   │
│   ├── tests/
│   │   ├── conftest.py
│   │   ├── test_auth.py
│   │   ├── test_alumni.py
│   │   └── test_ai_pipeline.py
│   │
│   ├── alembic.ini
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                           # (current structure, with additions)
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/                # Button, Input, Modal, Card
│   │   │   ├── layout/               # Sidebar, Header, Footer
│   │   │   └── features/             # Feature-specific components
│   │   ├── hooks/                     # useWebSocket, usePagination
│   │   ├── pages/
│   │   ├── api/
│   │   ├── context/
│   │   ├── utils/
│   │   └── styles/                    # Modular CSS files
│   └── Dockerfile
│
├── docker-compose.yml
├── .github/workflows/ci.yml
└── README.md
```

### 2.2 Architecture Diagram

```mermaid
graph TB
    subgraph Client["Frontend (React + Vite)"]
        UI[React SPA]
        WS[WebSocket Client]
    end

    subgraph Gateway["API Gateway / Nginx"]
        LB[Load Balancer]
        RL[Rate Limiter]
    end

    subgraph Backend["FastAPI Backend"]
        API[REST API Routers]
        WSS[WebSocket Server]
        MW[Middleware Layer]
        
        subgraph Modules["Domain Modules"]
            AUTH[Auth Module]
            ALM[Alumni Module]
            JOB[Jobs Module]
            EVT[Events Module]
            CHT[Chat Module]
            MNT[Mentorship Module]
            NTF[Notifications Module]
            ADM[Admin Module]
        end
        
        subgraph AI["AI Pipeline"]
            EMB[Embedding Service]
            VEC[Vector Store - FAISS/Chroma]
            RAG[RAG Engine]
            LLM[LLM - Groq/OpenAI]
            RES[Resume Analyzer]
            JM[Job Matcher]
        end
    end

    subgraph Data["Data Layer"]
        PG[(PostgreSQL)]
        RD[(Redis Cache)]
        KF[Kafka / RabbitMQ]
    end

    subgraph Infra["Infrastructure"]
        DOC[Docker Compose]
        MON[Prometheus + Grafana]
        LOG[Structured Logging]
    end

    UI -->|HTTP| LB
    WS -->|WS| LB
    LB --> RL --> API
    LB --> WSS
    API --> MW --> Modules
    Modules --> PG
    Modules --> RD
    CHT --> WSS
    NTF --> KF
    Modules --> AI
    AI --> VEC
    AI --> LLM
    MON --> Backend
```

---

## 3. AI System Design

### 3.1 Alumni Recommendation System

```mermaid
flowchart LR
    A[User Profile/Query] --> B[Generate Embedding]
    B --> C[Vector Similarity Search - FAISS]
    C --> D[Re-rank with LLM]
    D --> E[Return Top-K Alumni]
    
    F[Alumni DB] --> G[Batch Embed on Startup]
    G --> C
```

| Component | Recommendation |
|---|---|
| **Embedding Model** | `all-MiniLM-L6-v2` (current, good) → upgrade to `all-mpnet-base-v2` for better accuracy |
| **Vector Database** | FAISS (current) → add ChromaDB for persistence + metadata filtering |
| **Re-ranking** | Add LLM-based re-ranking for top-20 candidates |
| **Update Strategy** | Rebuild index on alumni CRUD, debounced with background task |

### 3.2 Resume Analyzer Pipeline

```mermaid
flowchart TD
    A[PDF Upload] --> B[Text Extraction - pdfminer]
    B --> C{Quality Check}
    C -->|Poor| D[OCR Fallback - Tesseract]
    C -->|Good| E[Parallel Processing]
    
    E --> F[Skill Extraction - NER + Keywords]
    E --> G[Category Classification - sklearn]
    E --> H[Experience Parsing - Regex + LLM]
    
    F --> I[Generate Embedding]
    G --> I
    H --> I
    
    I --> J[Match Jobs - Vector Similarity]
    I --> K[Match Mentors - Vector Similarity]
    I --> L[Career Advice - RAG + LLM]
    
    J --> M[Structured Response]
    K --> M
    L --> M
```

**Improvement**: Replace keyword-only [skill_extractor.py](file:///c:/Users/hs744/OneDrive/Desktop/alumni_industry_ai/backend/ai/skill_extractor.py) with a hybrid approach:
```python
# ai/skill_extractor.py — Hybrid Approach
from sentence_transformers import SentenceTransformer
import spacy

nlp = spacy.load("en_core_web_sm")  # NER for organizations, skills
model = SentenceTransformer("all-MiniLM-L6-v2")

SKILL_EMBEDDINGS = {}  # pre-computed embeddings for known skills

def extract_skills(text: str) -> list[str]:
    # 1. Keyword match (fast, high precision)
    keyword_hits = [s for s in COMMON_SKILLS if s in text.lower()]
    
    # 2. NER extraction (catch company/tool names)
    doc = nlp(text)
    ner_hits = [ent.text for ent in doc.ents if ent.label_ in ("ORG", "PRODUCT")]
    
    # 3. Semantic match (catch variations like "React.js" vs "ReactJS")
    sentences = text.split(".")
    semantic_hits = _semantic_skill_match(sentences)
    
    return list(set(keyword_hits + ner_hits + semantic_hits))
```

### 3.3 Career Guidance Chatbot — RAG Architecture

```mermaid
flowchart TD
    A[User Message] --> B[Conversation Memory - Redis]
    B --> C[Query Understanding - LLM]
    C --> D{Intent Detection}
    
    D -->|Alumni Search| E[Vector Search FAISS]
    D -->|Job Search| F[Job DB Query]
    D -->|Career Advice| G[RAG Pipeline]
    D -->|General Chat| H[Direct LLM]
    
    E --> I[Context Assembly]
    F --> I
    G --> I
    H --> I
    
    I --> J[System Prompt + Context + History]
    J --> K[LLM Response - Groq]
    K --> L[Store in Memory]
    L --> M[Return to User]
```

**Prompt Design — System Prompt Template**:
```python
SYSTEM_PROMPT = """You are AlumniSphere AI, an expert alumni networking assistant.

## Your Capabilities
- Search alumni by skills, company, batch, branch
- Recommend mentors based on career goals
- Provide career guidance based on resume analysis
- Help find relevant job opportunities

## Context
{alumni_context}
{job_context}
{mentor_context}

## Rules
1. ALWAYS cite specific alumni names and companies when available
2. If no relevant data found, say so honestly
3. Suggest actionable next steps
4. Keep responses concise but thorough
5. Use markdown formatting for readability
"""
```

### 3.4 AI Technology Stack Summary

| Component | Current | Recommended | Rationale |
|---|---|---|---|
| **LLM Provider** | Groq (Llama-3.3-70b) | Keep Groq + add fallback to Google Gemini | Redundancy |
| **Embedding** | `all-MiniLM-L6-v2` | `all-mpnet-base-v2` | 25% better accuracy |
| **Vector DB** | FAISS (in-memory) | ChromaDB (persistent) | Persistence + metadata filtering |
| **Memory** | Python dict | Redis with TTL | Persistence + scalability |
| **Skill Extraction** | Keyword list | spaCy NER + semantic match | Catches variations |
| **Resume Parsing** | pdfminer only | pdfminer + Tesseract OCR fallback | Handles scanned PDFs |
| **Orchestration** | Sequential calls | LangChain / custom pipeline | Cleaner RAG implementation |

---

## 4. Feature Completion Design

### 4.1 Real-Time Chat System (WebSocket)

```python
# app/modules/chat/websocket.py
from fastapi import WebSocket, WebSocketDisconnect

class ConnectionManager:
    def __init__(self):
        self.active: dict[str, list[WebSocket]] = {}  # room_id -> connections

    async def connect(self, room_id: str, ws: WebSocket):
        await ws.accept()
        self.active.setdefault(room_id, []).append(ws)

    async def broadcast(self, room_id: str, message: dict):
        for conn in self.active.get(room_id, []):
            await conn.send_json(message)

manager = ConnectionManager()

@router.websocket("/ws/chat/{room_id}")
async def chat_ws(websocket: WebSocket, room_id: str):
    await manager.connect(room_id, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            # Persist to DB + broadcast
            await manager.broadcast(room_id, data)
    except WebSocketDisconnect:
        manager.disconnect(room_id, websocket)
```

### 4.2 Mentorship Booking System

New models: `MentorProfile`, `BookingSlot`, `Booking`
- Alumni opt-in as mentors with availability slots
- Students browse mentors (AI-recommended) and book 30/60 min sessions
- Calendar integration via iCal export
- Status flow: `pending → confirmed → completed → reviewed`

### 4.3 Job Portal with AI Matching

```python
# ai/job_matcher.py
def match_jobs_to_profile(user_skills: list[str], top_k: int = 10):
    """Embed user skills, search against job description embeddings."""
    user_embedding = embed_text(" ".join(user_skills))
    job_embeddings = get_job_index()  # Pre-built FAISS index of job descriptions
    scores, indices = job_embeddings.search(user_embedding, top_k)
    return [{"job": jobs[i], "match_score": float(s)} for s, i in zip(scores, indices)]
```

### 4.4 Notification System

| Channel | Technology | Use Case |
|---|---|---|
| **In-app real-time** | WebSocket / SSE | New messages, booking updates |
| **Email** | Background task + SMTP (SendGrid) | Weekly digest, booking confirmations |
| **Push** | Web Push API (future) | Mobile notifications |

### 4.5 Admin Dashboard Enhancements

- User management (CRUD, role assignment, ban/unban)
- Analytics: signups/week, active users, AI usage stats
- Content moderation: review flagged content
- System health: API response times, error rates

---

## 5. Database Schema Design

### 5.1 Complete Schema (PostgreSQL)

```mermaid
erDiagram
    users ||--o{ alumni_profiles : "has"
    users ||--o{ chat_messages : "sends"
    users ||--o{ bookings : "creates"
    users ||--o{ notifications : "receives"
    users ||--o{ job_applications : "submits"
    
    alumni_profiles ||--o{ mentor_profiles : "optionally has"
    mentor_profiles ||--o{ availability_slots : "defines"
    mentor_profiles ||--o{ bookings : "receives"
    
    jobs ||--o{ job_applications : "has"
    
    chat_rooms ||--o{ chat_messages : "contains"
    chat_rooms ||--o{ chat_room_members : "has"
    users ||--o{ chat_room_members : "joins"
    
    bookings ||--o{ reviews : "has"

    users {
        int id PK
        string email UK
        string password_hash
        string role "user|alumni|mentor|admin"
        string full_name
        string avatar_url
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    
    alumni_profiles {
        int id PK
        int user_id FK
        string name
        string company
        string skills
        string branch
        int batch
        string linkedin
        string bio
        string location
        datetime created_at
    }
    
    mentor_profiles {
        int id PK
        int alumni_id FK
        string expertise
        string bio
        int rate_per_hour
        boolean is_available
        float avg_rating
        int total_sessions
    }
    
    availability_slots {
        int id PK
        int mentor_id FK
        datetime start_time
        datetime end_time
        boolean is_booked
    }
    
    bookings {
        int id PK
        int mentee_id FK
        int mentor_id FK
        int slot_id FK
        string status "pending|confirmed|completed|cancelled"
        string meeting_link
        text notes
        datetime created_at
    }
    
    reviews {
        int id PK
        int booking_id FK
        int reviewer_id FK
        int rating "1-5"
        text comment
        datetime created_at
    }
    
    jobs {
        int id PK
        string title
        string company
        text description
        string location
        string job_type "full-time|part-time|internship|contract"
        string salary_range
        string skills_required
        int posted_by FK
        boolean is_active
        datetime deadline
        datetime created_at
    }
    
    job_applications {
        int id PK
        int job_id FK
        int user_id FK
        string status "applied|reviewed|shortlisted|rejected|hired"
        text cover_letter
        string resume_url
        float ai_match_score
        datetime applied_at
    }
    
    events {
        int id PK
        string name
        string location
        datetime event_date
        text description
        int organizer_id FK
        int max_attendees
        string event_type "webinar|meetup|workshop|conference"
        datetime created_at
    }
    
    chat_rooms {
        int id PK
        string name
        string type "direct|group"
        datetime created_at
    }
    
    chat_messages {
        int id PK
        int room_id FK
        int sender_id FK
        text content
        string message_type "text|file|system"
        boolean is_read
        datetime sent_at
    }
    
    notifications {
        int id PK
        int user_id FK
        string type "booking|message|job|system"
        string title
        text body
        boolean is_read
        string action_url
        datetime created_at
    }
```

### 5.2 Indexing Strategy

```sql
-- High-traffic query indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_alumni_skills ON alumni_profiles USING GIN(to_tsvector('english', skills));
CREATE INDEX idx_alumni_company ON alumni_profiles(company);
CREATE INDEX idx_alumni_batch ON alumni_profiles(batch);
CREATE INDEX idx_jobs_active ON jobs(is_active, created_at DESC);
CREATE INDEX idx_jobs_skills ON jobs USING GIN(to_tsvector('english', skills_required));
CREATE INDEX idx_chat_room_sent ON chat_messages(room_id, sent_at DESC);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_bookings_status ON bookings(mentee_id, status);
CREATE INDEX idx_job_apps_user ON job_applications(user_id, status);
```

---

## 6. Scalability Architecture

### 6.1 Caching (Redis)

```python
# app/core/cache.py
import redis.asyncio as redis
import json

class CacheService:
    def __init__(self, url: str = "redis://localhost:6379"):
        self.redis = redis.from_url(url)

    async def get(self, key: str):
        data = await self.redis.get(key)
        return json.loads(data) if data else None

    async def set(self, key: str, value, ttl: int = 300):
        await self.redis.set(key, json.dumps(value), ex=ttl)

    async def invalidate(self, pattern: str):
        keys = await self.redis.keys(pattern)
        if keys:
            await self.redis.delete(*keys)

# Usage: Cache alumni list for 5 min, invalidate on CRUD
```

**What to cache**: Admin stats (60s), alumni list (300s), job listings (300s), user sessions

### 6.2 Message Queue (for Async Tasks)

| Task | Queue | Priority |
|---|---|---|
| Send email notifications | `notifications.email` | Normal |
| Rebuild vector index | `ai.reindex` | Low |
| Process resume upload | `ai.resume` | High |
| Generate analytics | `admin.analytics` | Low |

For initial scale, use **Celery + Redis** (simpler than Kafka). Migrate to Kafka when event-driven architecture is needed.

### 6.3 Load Balancing

```nginx
# nginx.conf
upstream backend {
    least_conn;
    server backend-1:8000;
    server backend-2:8000;
    server backend-3:8000;
}

server {
    listen 80;
    
    location /api/ {
        proxy_pass http://backend;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /ws/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
    
    location / {
        root /usr/share/nginx/html;
        try_files $uri /index.html;
    }
}
```

---

## 7. Security Hardening

### 7.1 RBAC Middleware

```python
# app/dependencies.py
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme), db=Depends(get_db)):
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = db.query(User).filter(User.email == payload["sub"]).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or disabled")
    return user

def require_role(*roles: str):
    def checker(user = Depends(get_current_user)):
        if user.role not in roles:
            raise HTTPException(status_code=403, detail="Insufficient permissions")
        return user
    return checker

# Usage in routers:
@router.delete("/{id}", dependencies=[Depends(require_role("admin"))])
def delete_alumni(id: int, db=Depends(get_db)):
    ...
```

### 7.2 Security Checklist

| Item | Implementation |
|---|---|
| **JWT** | RS256 with rotating keys, refresh tokens |
| **RBAC** | `require_role()` dependency on protected routes |
| **Rate Limiting** | `slowapi` — 100 req/min for API, 10/min for AI endpoints |
| **CORS** | Whitelist specific frontend domains |
| **Input Validation** | Pydantic validators + SQLAlchemy parameterized queries |
| **Password Policy** | Minimum 8 chars, complexity check in schema |
| **Secrets** | Environment variables via `pydantic-settings`, never in code |
| **Headers** | HSTS, X-Content-Type, X-Frame-Options via middleware |
| **File Upload** | Max 10MB, PDF-only validation, virus scan |
| **SQL Injection** | Already mitigated by SQLAlchemy ORM |

### 7.3 API Rate Limiting

```python
# app/core/middleware.py
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

# In main.py
app.state.limiter = limiter

# In routers
@router.post("/chat/", dependencies=[Depends(get_current_user)])
@limiter.limit("10/minute")
async def chat(request: Request, body: ChatRequest):
    ...
```

---

## 8. DevOps

### 8.1 Docker Setup

```dockerfile
# backend/Dockerfile
FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

```yaml
# docker-compose.yml
services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
    env_file: ./backend/.env
    depends_on: [postgres, redis]

  frontend:
    build: ./frontend
    ports: ["3000:80"]

  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: alumnisphere
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes: [pgdata:/var/lib/postgresql/data]
    ports: ["5432:5432"]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]

  nginx:
    image: nginx:alpine
    ports: ["80:80", "443:443"]
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf
    depends_on: [backend, frontend]

volumes:
  pgdata:
```

### 8.2 CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/ci.yml
name: CI/CD
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_DB: test_db
          POSTGRES_PASSWORD: test
        ports: [5432:5432]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: '3.12' }
      - run: pip install -r backend/requirements.txt
      - run: pytest backend/tests/ -v --cov=app

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker compose build
      - run: docker compose push  # Push to container registry

  deploy:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to production
        run: |
          # SSH into production server and pull latest images
          ssh ${{ secrets.PROD_HOST }} "cd /app && docker compose pull && docker compose up -d"
```

### 8.3 Monitoring

```yaml
# Add to docker-compose.yml
  prometheus:
    image: prom/prometheus
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
    ports: ["9090:9090"]

  grafana:
    image: grafana/grafana
    ports: ["3001:3000"]
    environment:
      GF_SECURITY_ADMIN_PASSWORD: ${GRAFANA_PASSWORD}
```

**FastAPI metrics endpoint** using `prometheus-fastapi-instrumentator`:
```python
from prometheus_fastapi_instrumentator import Instrumentator
Instrumentator().instrument(app).expose(app)
```

### 8.4 Deployment Strategy (AWS)

| Component | AWS Service | Purpose |
|---|---|---|
| **Compute** | ECS Fargate or EC2 + Docker | Run containers |
| **Database** | RDS PostgreSQL | Managed DB with backups |
| **Cache** | ElastiCache (Redis) | Session + cache |
| **Storage** | S3 | Resume uploads, static assets |
| **CDN** | CloudFront | Frontend static files |
| **DNS** | Route 53 | Domain management |
| **Secrets** | Secrets Manager | API keys, DB passwords |
| **Monitoring** | CloudWatch + Grafana | Logs + metrics |
| **CI/CD** | GitHub Actions → ECR → ECS | Automated deployment |

---

## 9. Implementation Roadmap

### Sprint 1 (Week 1-2): Foundation
1. Restructure backend into modular monolith
2. Add `pydantic-settings` for configuration management
3. Set up Alembic migrations
4. Implement RBAC (`get_current_user`, `require_role`)
5. Add global exception handler and structured logging
6. Docker + docker-compose setup

### Sprint 2 (Week 3-4): Database & Security
7. Expand schema (12 tables as designed above)
8. Add API rate limiting with `slowapi`
9. Implement pagination on all list endpoints
10. Lock down CORS to specific origins
11. Add Redis for caching + chat memory

### Sprint 3 (Week 5-6): AI Pipeline
12. Upgrade to ChromaDB for persistent vector storage
13. Implement RAG pipeline for chatbot
14. Build AI job matching engine
15. Improve skill extraction (spaCy NER + semantic)
16. Add streaming responses for LLM endpoints

### Sprint 4 (Week 7-8): Features
17. WebSocket chat system
18. Mentorship booking module
19. Notification system (in-app + email)
20. Enhanced admin dashboard
21. Job application tracking

### Sprint 5 (Week 9-10): Production & DevOps
22. CI/CD pipeline (GitHub Actions)
23. Monitoring (Prometheus + Grafana)
24. Load testing (Locust)
25. Frontend error boundaries + loading states
26. Health check endpoints + readiness probes

---

## Verification Plan

### Automated Tests
- **Backend**: `pytest backend/tests/ -v --cov=app` — covers auth, CRUD, AI pipeline
- **Frontend**: `npm test` — component tests with Vitest
- **Integration**: Docker Compose up → hit all endpoints with httpx test client
- **Load test**: `locust -f loadtest.py --host=http://localhost:8000` — verify 100+ concurrent users

### Manual Verification
- **User**: Deploy locally with `docker-compose up`, test login/register flow, verify RBAC (admin vs user access)
- **AI**: Upload a sample resume, verify career advice quality and mentor matching relevance
- **Real-time**: Open two browser tabs, verify WebSocket chat messages appear in real-time

> [!IMPORTANT]
> This is a **phased plan**. I recommend we tackle Sprint 1 first (restructure + security + Docker). Shall I proceed with implementing Sprint 1, or would you like to adjust priorities?
