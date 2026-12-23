-- These columns were in schema.prisma but had no migration, so new databases were missing them.
ALTER TABLE "case_studies" ADD COLUMN IF NOT EXISTS "full_content" TEXT,
ADD COLUMN IF NOT EXISTS "quote_author" TEXT,
ADD COLUMN IF NOT EXISTS "quote_role" TEXT,
ADD COLUMN IF NOT EXISTS "quote_text" TEXT;
