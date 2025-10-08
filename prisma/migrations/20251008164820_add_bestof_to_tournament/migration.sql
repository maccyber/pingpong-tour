-- AlterTable (idempotent)
-- Use IF NOT EXISTS to avoid failure when column already exists (e.g., production drift)
ALTER TABLE "Tournament" ADD COLUMN IF NOT EXISTS "bestOf" INTEGER NOT NULL DEFAULT 5;
