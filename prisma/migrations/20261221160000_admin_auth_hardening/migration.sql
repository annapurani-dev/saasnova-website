ALTER TABLE "admin_users" ADD COLUMN "failed_login_count" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "admin_users" ADD COLUMN "locked_until" TIMESTAMP(3);
ALTER TABLE "admin_users" ADD COLUMN "password_changed_at" TIMESTAMP(3);
