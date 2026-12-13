-- Enable Vector extension if missing
CREATE EXTENSION IF NOT EXISTS vector;

-- Create Products Vector & Full-Text Search Table
CREATE TABLE IF NOT EXISTS product_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  embedding vector(1536),
  fts tsvector GENERATED ALWAYS AS (to_tsvector('english', content)) STORED,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- HNSW Vector Index for sub-10ms search
CREATE INDEX IF NOT EXISTS product_embeddings_hnsw_idx 
ON product_embeddings 
USING hnsw (embedding vector_cosine_ops);

-- GIN Index for Fast Text Search
CREATE INDEX IF NOT EXISTS product_embeddings_fts_idx 
ON product_embeddings 
USING gin (fts);

-- Hybrid Search Function using Reciprocal Rank Fusion (RRF)
CREATE OR REPLACE FUNCTION hybrid_product_search(
  query_text TEXT,
  category_filter TEXT DEFAULT 'ALL',
  min_price NUMERIC DEFAULT 0,
  max_price NUMERIC DEFAULT 1000000,
  match_limit INT DEFAULT 5,
  rrf_k INT DEFAULT 60
)
RETURNS TABLE (
  id UUID,
  product_id UUID,
  content TEXT,
  metadata JSONB,
  rrf_score FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  WITH fts_matches AS (
    SELECT pe.id, pe.product_id, pe.content, pe.metadata,
           ROW_NUMBER() OVER (ORDER BY ts_rank_cd(pe.fts, websearch_to_tsquery('english', query_text)) DESC) AS rank_fts
    FROM product_embeddings pe
    WHERE pe.fts @@ websearch_to_tsquery('english', query_text)
      AND (category_filter = 'ALL' OR pe.metadata->>'category' = category_filter)
      AND (pe.metadata->>'price')::numeric BETWEEN min_price AND max_price
    LIMIT match_limit * 2
  )
  SELECT 
    f.id,
    f.product_id,
    f.content,
    f.metadata,
    (1.0 / (rrf_k + f.rank_fts))::FLOAT AS rrf_score
  FROM fts_matches f
  ORDER BY rrf_score DESC
  LIMIT match_limit;
END;
$$;
