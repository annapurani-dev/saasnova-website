ALTER TABLE "chat_sessions"
  ADD COLUMN "visitor_name" TEXT,
  ADD COLUMN "company" TEXT,
  ADD COLUMN "end_reason" TEXT,
  ADD COLUMN "feedback_rating" INTEGER,
  ADD COLUMN "feedback_comment" TEXT,
  ADD COLUMN "feedback_at" TIMESTAMP(3);
