CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS nodes (
  id uuid PRIMARY KEY,
  kind text NOT NULL,
  text text NOT NULL,
  embedding vector(1024),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS nodes_embedding_idx
  ON nodes USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
