-- AlterTable
ALTER TABLE "PushSubscription" ADD COLUMN     "marketingEnabled" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "userId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "PushSubscription_marketingEnabled_idx" ON "PushSubscription"("marketingEnabled");
