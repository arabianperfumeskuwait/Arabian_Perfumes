-- CreateTable
CREATE TABLE "CouponRedemption" (
    "id" TEXT NOT NULL,
    "couponId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'RESERVED',
    "redeemedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CouponRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CouponRedemption_orderId_key" ON "CouponRedemption"("orderId");

-- CreateIndex
CREATE INDEX "CouponRedemption_userId_idx" ON "CouponRedemption"("userId");

-- CreateIndex
CREATE INDEX "CouponRedemption_status_idx" ON "CouponRedemption"("status");

-- CreateIndex
CREATE UNIQUE INDEX "CouponRedemption_couponId_userId_key" ON "CouponRedemption"("couponId", "userId");

-- AddForeignKey
ALTER TABLE "CouponRedemption" ADD CONSTRAINT "CouponRedemption_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "Coupon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CouponRedemption" ADD CONSTRAINT "CouponRedemption_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CouponRedemption" ADD CONSTRAINT "CouponRedemption_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill historical WELCOME10 redemptions.
-- Successful payments and COD orders count as redeemed.
-- Pending Razorpay orders retain a reservation.

WITH eligible_orders AS (
    SELECT
        o."id",
        o."userId",
        o."createdAt",
        o."paymentMethod",
        o."paymentStatus",
        ROW_NUMBER() OVER (
            PARTITION BY o."userId"
            ORDER BY
                CASE
                    WHEN o."paymentStatus" = 'PAID'
                      OR o."paymentMethod" = 'COD'
                    THEN 0
                    ELSE 1
                END,
                o."createdAt" ASC
        ) AS row_number
    FROM "Order" o
    WHERE
        UPPER(o."discountCode") = 'WELCOME10'
        AND (
            o."paymentStatus" = 'PAID'
            OR (
                o."paymentMethod" = 'COD'
                AND o."status" NOT IN (
                    'PAYMENT_FAILED',
                    'CANCELLED',
                    'CANCELED'
                )
            )
            OR (
                o."paymentMethod" = 'RAZORPAY'
                AND o."paymentStatus" = 'PENDING'
                AND o."status" = 'PENDING'
            )
        )
)
INSERT INTO "CouponRedemption" (
    "id",
    "couponId",
    "userId",
    "orderId",
    "status",
    "redeemedAt",
    "createdAt"
)
SELECT
    gen_random_uuid()::text,
    c."id",
    e."userId",
    e."id",
    CASE
        WHEN e."paymentStatus" = 'PAID'
          OR e."paymentMethod" = 'COD'
        THEN 'REDEEMED'
        ELSE 'RESERVED'
    END,
    CASE
        WHEN e."paymentStatus" = 'PAID'
          OR e."paymentMethod" = 'COD'
        THEN e."createdAt"
        ELSE NULL
    END,
    e."createdAt"
FROM eligible_orders e
CROSS JOIN "Coupon" c
WHERE
    e.row_number = 1
    AND c."code" = 'WELCOME10';