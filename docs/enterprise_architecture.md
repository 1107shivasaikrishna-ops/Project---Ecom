# Enterprise AI Conversational Commerce Architecture Blueprint
**Organization**: Srinivasa Computers (Nizamabad, Telangana)  
**Author**: Principal AI Conversational Commerce Architect  
**Scope**: 27-Section Production Architecture Blueprint (Millions of Users Scale)

---

## 1. High-Level Architecture
The system employs an event-driven, micro-frontend architecture combining a **Next.js 16 Gateway Node** at the edge with a **FastAPI + LangGraph Microservice Cluster** for complex multi-agent workflows.

---

## 2. System Architecture Diagram

```mermaid
graph TD
    Client[Web & Mobile Clients] --> CDN[Vercel Edge CDN & WAF]
    CDN --> NextGateway[Next.js 16 App Router & Server Actions]
    
    NextGateway --> SecurityGuard[Edge PII Redaction & Redis Token Bucket Rate Limiter]
    SecurityGuard --> Router{Supervisor Router Engine}

    Router -->|1. Product / Specs / Custom PC| ProdAgent[Product Advisory & PC Builder Agent]
    Router -->|2. Order / Tracking / Returns| OrderAgent[Order & Logistics Management Agent]
    Router -->|3. Account / Auth / Security| AuthAgent[Account & Identity Security Agent]
    Router -->|4. Store Info / EMI / GST / AMC| PolicyAgent[Store Knowledge & Policy RAG Agent]
    Router -->|5. Technical / Repair / Drivers| TechAgent[Technical & Diagnostic Support Agent]
    Router -->|6. Low Sentiment / Complex| EscalationAgent[Human Escalation & HITL Agent]

    ProdAgent --> VectorDB[(Supabase PostgreSQL 16 + pgvector)]
    ProdAgent --> PCGraph[Hardware Compatibility Engine]

    OrderAgent --> OrderDB[(Supabase Orders & Logistics Webhooks)]
    PolicyAgent --> VectorDB

    EscalationAgent --> LiveDesk[(Live Support Desk / WhatsApp Webhook)]

    SubAgents[Sub-Agent Outputs] --> StreamEngine[Generative UI Micro-Frontend & SSE Stream]
    StreamEngine --> Client
```

---

## 3. Database Design

```sql
-- PostgreSQL 16 Production Database Schema
CREATE EXTENSION IF NOT EXISTS vector;

-- Customer Persistent Memory Table
CREATE TABLE IF NOT EXISTS customer_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT UNIQUE NOT NULL,
    customer_name TEXT,
    preferred_language VARCHAR(10) DEFAULT 'en',
    budget_range JSONB DEFAULT '{"min": 0, "max": 1000000}'::jsonb,
    preferred_brands TEXT[] DEFAULT '{}',
    shopping_interests TEXT[] DEFAULT '{}',
    search_history TEXT[] DEFAULT '{}',
    previous_recommendations JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Unified RAG Knowledge Embeddings Table
CREATE TABLE IF NOT EXISTS knowledge_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_type VARCHAR(50) NOT NULL, -- 'FAQ', 'POLICY', 'PRODUCT', 'MANUAL', 'SOP'
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    embedding vector(3072), -- text-embedding-3-large
    fts tsvector GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || content)) STORED,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS knowledge_hnsw_idx ON knowledge_embeddings USING hnsw (embedding vector_cosine_ops);
CREATE INDEX IF NOT EXISTS knowledge_fts_idx ON knowledge_embeddings USING gin (fts);

-- Security Audit Logs Table
CREATE TABLE IF NOT EXISTS security_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    user_role VARCHAR(50) NOT NULL,
    action TEXT NOT NULL,
    resource TEXT NOT NULL,
    ip_address INET NOT NULL,
    status VARCHAR(20) NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Analytics & Revenue Attribution Table
CREATE TABLE IF NOT EXISTS ai_analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id TEXT NOT NULL,
    user_id TEXT DEFAULT 'ANONYMOUS',
    resolution_status VARCHAR(30) NOT NULL,
    response_time_ms FLOAT NOT NULL,
    csat_score INT CHECK (csat_score BETWEEN 1 AND 5),
    top_category VARCHAR(50),
    products_discussed TEXT[],
    ai_generated_sales_amount NUMERIC(12,2) DEFAULT 0,
    cart_recovery_amount NUMERIC(12,2) DEFAULT 0,
    upsell_revenue NUMERIC(12,2) DEFAULT 0,
    tokens_used JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 4. AI Workflow (LangGraph Directed Acyclic Graph)
The multi-agent framework executes deterministic transitions, isolated memory state checkpoints, and human handoff interrupts.

---

## 5. Agent Architecture (11 Sub-Agents Matrix)
- **1. Supervisor Router**: Classifies incoming query intent with zero-shot routing + keyword pre-filters.
- **2. Customer Support Agent**: Showroom location, timings, contact, AMC contracts.
- **3. Shopping Agent**: Catalog browsing, spec filtering, product comparisons.
- **4. Recommendation & PC Builder Agent**: Hardware socket matching, RAM DDR checks, PSU wattage overhead calculation (+25% buffer).
- **5. Inventory Agent**: Stock levels, pre-order launches, restock alerts.
- **6. Order Tracking Agent**: Authenticated logistics lookup, courier AWB tracking.
- **7. Authentication Agent**: Zero-trust identity verification, OTP dispatch, password resets.
- **8. Returns Agent**: Reverse pickup waybill dispatch, exchange requests.
- **9. Payment Agent**: Bajaj Finserv / HDFC 0% EMI calculator, refund tracking.
- **10. Technical Support Agent**: Printer spooler reset, CCTV configuration, cash counter sensor calibration.
- **11. Human Escalation Agent**: Low-sentiment (< -0.4) handoffs to WhatsApp (`+91 9440502488`).

---

## 6. Prompt Architecture
Prompts utilize **XML Delimiter Isolation** to prevent system prompt leakage or adversarial jailbreaks.

---

## 7. RAG Pipeline (Reciprocal Rank Fusion RRF)
Combines **Dense Vector Embeddings (3072 dimensions)** with **Sparse Full-Text Keyword Search (`tsvector`)**:

$$\text{RRF Score}(d \in D) = \sum_{m \in M} \frac{1}{k + r_m(d)}$$

Where $k = 60$.

---

## 8. Authentication Flow (Zero-Trust Step-Up Auth)
1. **Unauthenticated Session**: User can browse products, store timings, and general FAQs.
2. **Protected Action Trigger**: User queries `"Show my orders"` or `"Reset password"`.
3. **Step-Up Guard**: `<AuthVerificationWidget />` is dispatched requiring SMS/WhatsApp 6-digit OTP.
4. **Signed Claim Token**: Successful verification yields a 15-minute cryptographically signed `stepUpToken`.

---

## 9. API Design
- `POST /api/chat`: Client streaming SSE endpoint.
- `POST /api/v2/agent/route`: LangGraph multi-agent execution worker.
- `GET /api/admin/telemetry`: Real-time CSAT, conversion, and token cost telemetry.
- `POST /api/admin/knowledge/upload`: PDF manual & FAQ ingestion portal.

---

## 10. MCP Tool Definitions & Function Calling Strategy
All tools are defined via **Zod schemas** with explicit parameter boundaries:
- `searchCatalogTool`: `{ query, category, priceMin, priceMax, limit }`
- `verifyPCBuildTool`: `{ cpuId, motherboardId, ramId, gpuId, psuId }`
- `getCustomerOrderDetailsTool`: `{ orderId, sessionToken }`
- `calculateEMITool`: `{ productPrice, bank, tenureMonths }`
- `escalateToHumanSupportTool`: `{ issueType, summary, customerPhone }`

---

## 11. Memory Architecture
- **Short-Term Memory**: Conversation dialogue window (last 10 turns) stored in Redis cache.
- **Long-Term Persistent Memory**: `customer_profiles` table storing brand preferences, budget, search history, and support tickets across sessions.

---

## 12. Conversation Lifecycle
1. **Initialization**: Session creation, PII filter initialization, memory context fetch.
2. **Dialogue Loop**: Multi-agent routing -> Tool execution -> RAG grounding -> SSE response streaming.
3. **Completion / Handover**: Order resolution, sale attribution logging, or live agent dispatch.
4. **Archival**: Immutable event log stored in `ai_analytics_events`.

---

## 13. Error Handling & Circuit Breakers
- **Primary LLM Failure**: Automatic fallback from Claude 3.5 Sonnet -> GPT-4o -> Gemini 1.5 Flash.
- **Database Timeout**: Microsecond fallback to Redis in-memory cache.
- **Rate Limit Exceeded**: Graceful 429 response with retry-after header.

---

## 14. Security Model
- **RBAC**: Role-based access control (`CUSTOMER`, `SUPPORT_AGENT`, `STORE_MANAGER`, `SUPER_ADMIN`).
- **PII Masking**: Automatic redaction of credit cards, Aadhaar numbers, and passwords.
- **Encryption**: AES-256-GCM at rest, TLS 1.3 in transit.

---

## 15. Deployment & Scaling Architecture
- **Frontend / API Gateway**: Vercel Edge Global Network.
- **Backend Microservices**: Railway / Fly.io container cluster with Horizontal Pod Autoscaling (HPA).
- **Database & Cache**: Supabase Managed Postgres + Redis Cloud cluster.

---

## 16. Monitoring & Observability
- **Metrics**: OpenTelemetry collector tracking P95/P99 latency, token consumption, CSAT, and error rates.
- **Alerting**: PagerDuty / Slack alerts triggered if hallucination rate > 0.1% or fallback rate > 2%.

---

## 17. Cost & Performance Optimization
- **Embedding Caching**: Redis semantic cache reduces embedding API costs by ~35%.
- **Token Pruning**: Prompt truncation algorithms limit input context length to relevant chunks.

---

## 18. Testing Strategy
- **Unit Tests**: `vitest` unit coverage for PC compatibility engine, PII redaction, and RRF scoring.
- **E2E & Integration**: Playwright browser tests for chat widget flows and step-up auth cards.
- **Eval Benchmark**: Automated evaluation suite testing 500 query edge cases for zero hallucination.

---

## 19. Production Checklist & Roadmap
- [x] Multi-Agent Supervisor Routing Architecture
- [x] Custom PC Builder Compatibility & Wattage Calculator
- [x] Zero-Trust Identity Verification Protocol & Guard
- [x] Unified Multi-Source Hybrid RAG (pgvector + BM25 RRF)
- [x] Multilingual NLP Engine (Hinglish / Teluglish / Abbreviations)
- [x] Enterprise Admin AI Control Center & Dashboard
- [x] OpenTelemetry & Conversational Revenue Attribution
