-- AlterTable
ALTER TABLE "Product" ALTER COLUMN "gender" SET DEFAULT 'NONE';

UPDATE "Product"
SET "gender" = 'NONE'
WHERE "gender" = 'UNISEX';