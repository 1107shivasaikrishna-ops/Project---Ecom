-- Enable pgvector and full text extensions
CREATE EXTENSION IF NOT EXISTS vector;

-- 1. CUSTOMER PERSISTENT MEMORY TABLE
CREATE TABLE IF NOT EXISTS customer_memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT UNIQUE NOT NULL,
  customer_name TEXT,
  preferred_language TEXT DEFAULT 'en',
  budget_range JSONB DEFAULT '{"min": 0, "max": 1000000}'::jsonb,
  preferred_brands TEXT[] DEFAULT '{}',
  shopping_interests TEXT[] DEFAULT '{}',
  previous_recommendations JSONB DEFAULT '[]'::jsonb,
  search_history TEXT[] DEFAULT '{}',
  support_tickets JSONB DEFAULT '[]'::jsonb,
  conversation_context JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for instant memory lookup by user ID
CREATE INDEX IF NOT EXISTS customer_memories_user_id_idx ON customer_memories(user_id);

-- 2. UNIFIED MULTI-SOURCE KNOWLEDGE BASE TABLE
CREATE TABLE IF NOT EXISTS knowledge_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  source_type TEXT NOT NULL, -- 'FAQ', 'POLICY', 'PRODUCT', 'INVENTORY', 'MANUAL', 'SOP', 'WARRANTY', 'BLOG', 'SUPPORT_ARTICLE'
  content TEXT NOT NULL,
  embedding vector(1536),
  fts tsvector GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || content)) STORED,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- HNSW Vector Index for Knowledge Base
CREATE INDEX IF NOT EXISTS knowledge_documents_hnsw_idx 
ON knowledge_documents 
USING hnsw (embedding vector_cosine_ops);

-- GIN Index for Fast Keyword Text Search
CREATE INDEX IF NOT EXISTS knowledge_documents_fts_idx 
ON knowledge_documents 
USING gin (fts);

-- Unified Multi-Source RRF Hybrid Search Function
CREATE OR REPLACE FUNCTION unified_knowledge_search(
  query_text TEXT,
  source_filter TEXT DEFAULT 'ALL',
  match_limit INT DEFAULT 6,
  rrf_k INT DEFAULT 60
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  source_type TEXT,
  content TEXT,
  metadata JSONB,
  rrf_score FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  WITH fts_matches AS (
    SELECT kd.id, kd.title, kd.source_type, kd.content, kd.metadata,
           ROW_NUMBER() OVER (ORDER BY ts_rank_cd(kd.fts, websearch_to_tsquery('english', query_text)) DESC) AS rank_fts
    FROM knowledge_documents kd
    WHERE kd.fts @@ websearch_to_tsquery('english', query_text)
      AND (source_filter = 'ALL' OR kd.source_type = source_filter)
    LIMIT match_limit * 2
  )
  SELECT 
    f.id,
    f.title,
    f.source_type,
    f.content,
    f.metadata,
    (1.0 / (rrf_k + f.rank_fts))::FLOAT AS rrf_score
  FROM fts_matches f
  ORDER BY rrf_score DESC
  LIMIT match_limit;
END;
$$;
