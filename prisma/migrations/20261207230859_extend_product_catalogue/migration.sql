-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "character" TEXT,
ADD COLUMN     "highlights" JSONB,
ADD COLUMN     "mainAccords" JSONB,
ADD COLUMN     "nameSub" TEXT,
ADD COLUMN     "storyHighlight" TEXT,
ADD COLUMN     "tagline" TEXT;
