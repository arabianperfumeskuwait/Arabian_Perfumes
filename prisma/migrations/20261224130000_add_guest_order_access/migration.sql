ALTER TABLE "Address"
DROP COLUMN IF EXISTS "area";

ALTER TABLE "Order"
DROP COLUMN IF EXISTS "shippingArea";

ALTER TABLE "Order"
ADD COLUMN "guestAccessTokenHash" TEXT;

CREATE UNIQUE INDEX "Order_guestAccessTokenHash_key"
ON "Order"("guestAccessTokenHash");