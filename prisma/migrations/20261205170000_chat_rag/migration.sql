-- Chat sessions, messages, knowledge docs, RAG index state.
--
-- pgvector: do NOT create the extension in this migration (local Homebrew Postgres
-- often lacks vector.control). On Amazon RDS, run separately after enabling the
-- extension in the parameter group / console:
--   CREATE EXTENSION IF NOT EXISTS vector;
-- Bedrock Knowledge Base then creates its own embedding tables on that instance.

-- Chat
CREATE TYPE "ChatMessageSender" AS ENUM ('visitor', 'bot');
CREATE TYPE "KnowledgeDocSource" AS ENUM ('website', 'company_docs', 'upload');
CREATE TYPE "RagSyncStatus" AS ENUM ('idle', 'crawling', 'embedding', 'synced', 'stale', 'failed');

CREATE TABLE "chat_sessions" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "visitor_id" TEXT,
    "page_uri" TEXT,
    "bedrock_session_id" TEXT,
    "lead_captured" BOOLEAN NOT NULL DEFAULT false,
    "lead_email" TEXT,
    "calendly_triggered" BOOLEAN NOT NULL DEFAULT false,
    "support_ticket_ref" TEXT,
    "message_count" INTEGER NOT NULL DEFAULT 0,
    "visitor_location" TEXT,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ended_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chat_sessions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "chat_sessions_session_id_key" ON "chat_sessions"("session_id");
CREATE INDEX "chat_sessions_started_at_idx" ON "chat_sessions"("started_at");
CREATE INDEX "chat_sessions_lead_captured_idx" ON "chat_sessions"("lead_captured");

CREATE TABLE "chat_messages" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "sender" "ChatMessageSender" NOT NULL,
    "text" TEXT NOT NULL,
    "citations" JSONB,
    "actions" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "chat_messages_session_id_created_at_idx" ON "chat_messages"("session_id", "created_at");

ALTER TABLE "chat_messages"
  ADD CONSTRAINT "chat_messages_session_id_fkey"
  FOREIGN KEY ("session_id") REFERENCES "chat_sessions"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "knowledge_documents" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "source" "KnowledgeDocSource" NOT NULL DEFAULT 'upload',
    "s3_key" TEXT NOT NULL,
    "content_type" TEXT NOT NULL DEFAULT 'text/markdown',
    "byte_size" INTEGER NOT NULL DEFAULT 0,
    "page_url" TEXT,
    "checksum" TEXT,
    "status" "PublishStatus" NOT NULL DEFAULT 'published',
    "uploaded_by" TEXT,
    "last_synced_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "knowledge_documents_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "knowledge_documents_s3_key_key" ON "knowledge_documents"("s3_key");
CREATE INDEX "knowledge_documents_source_status_idx" ON "knowledge_documents"("source", "status");

CREATE TABLE "rag_index_state" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "total_pages" INTEGER NOT NULL DEFAULT 0,
    "indexed_pages" INTEGER NOT NULL DEFAULT 0,
    "total_chunks" INTEGER NOT NULL DEFAULT 0,
    "total_documents" INTEGER NOT NULL DEFAULT 0,
    "vector_db_status" "RagSyncStatus" NOT NULL DEFAULT 'idle',
    "crawler_status" "RagSyncStatus" NOT NULL DEFAULT 'idle',
    "last_indexed_at" TIMESTAMP(3),
    "last_error" TEXT,
    "bedrock_kb_id" TEXT,
    "ingestion_job_id" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rag_index_state_pkey" PRIMARY KEY ("id")
);

INSERT INTO "rag_index_state" ("id", "updated_at")
VALUES ('default', CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- Bedrock Knowledge Base (RDS/Aurora pgvector) creates its own embedding tables
-- when you configure the vector store in the Bedrock console / CDK stack.
-- Do not manually create Bedrock's internal vector schema here; the extension
-- above is the required prerequisite on the same RDS instance used by the site.