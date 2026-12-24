
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateCart } from "@/lib/store-catalog";
import { getCheckoutUser } from "@/lib/checkout-server";

export async function GET() {
  try {
    const user = await getCheckoutUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please sign in first." },
        { status: 401 },
      );
    }

    const now = new Date();

    const coupons = await prisma.coupon.findMany({
      where: {
        isActive: true,
        AND: [
          {
            OR: [
              { startsAt: null },
              { startsAt: { lte: now } },
            ],
          },
          {
            OR: [
              { expiresAt: null },
              { expiresAt: { gt: now } },
            ],
          },
          {
            OR: [
              { usageLimit: null },
              {
                usageLimit: {
                  gt: 0,
                },
              },
            ],
          },
        ],
        redemptions: {
          none: {
            userId: user.id,
            status: { not: "RELEASED" },
          },
        },
      },
      select: {
        code: true,
        discountType: true,
        discountValue: true,
        minimumOrderAmount: true,
        maximumDiscount: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      coupons: coupons.map((coupon) => ({
        ...coupon,
        discountValue: Number(coupon.discountValue),
        minimumOrderAmount: Number(coupon.minimumOrderAmount),
        maximumDiscount:
          coupon.maximumDiscount === null
            ? null
            : Number(coupon.maximumDiscount),
      })),
    });
  } catch (error) {
    console.error("Available coupons error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load coupons." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid request." },
        { status: 400 },
      );
    }

    const data = body as Record<string, unknown>;

    if (
      typeof data.code !== "string" ||
      data.code.trim().length === 0 ||
      data.code.trim().length > 50
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid coupon code." },
        { status: 400 },
      );
    }

    const validatedCart = await validateCart(data.items);

    if (!validatedCart.success) {
      return NextResponse.json(
        { success: false, message: validatedCart.error },
        { status: 400 },
      );
    }

    const code = data.code.trim().toUpperCase();

    const coupon = await prisma.coupon.findUnique({
      where: { code },
    });

    if (!coupon || !coupon.isActive) {
      return NextResponse.json(
        { success: false, message: "This coupon code is invalid." },
        { status: 404 },
      );
    }

    // Every coupon can only be redeemed once per signed-in customer.
    const user = await getCheckoutUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to use this coupon." },
        { status: 401 },
      );
    }

    const previousRedemption = await prisma.couponRedemption.findUnique({
      where: {
        couponId_userId: {
          couponId: coupon.id,
          userId: user.id,
        },
      },
    });

    if (
      previousRedemption &&
      previousRedemption.status !== "RELEASED"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: `You have already used the ${coupon.code} coupon.`,
        },
        { status: 400 },
      );
    }

    // Check older orders created before coupon redemption tracking
    // was implemented for every coupon.
    const previousOrder = await prisma.order.findFirst({
      where: {
        userId: user.id,
        discountCode: coupon.code,
        OR: [
          { paymentStatus: "PAID" },
          {
            paymentMethod: "COD",
            status: {
              in: [
                "CONFIRMED",
                "PROCESSING",
                "PACKED",
                "SHIPPED",
                "OUT_FOR_DELIVERY",
                "DELIVERED",
              ],
            },
          },
        ],
      },
      select: {
        id: true,
      },
    });
    
    if (previousOrder) {
      return NextResponse.json(
        {
          success: false,
          message: `You have already used the ${coupon.code} coupon.`,
        },
        { status: 400 },
      );
    }

    const now = new Date();

    if (coupon.startsAt && coupon.startsAt > now) {
      return NextResponse.json(
        { success: false, message: "This coupon is not active yet." },
        { status: 400 },
      );
    }

    if (coupon.expiresAt && coupon.expiresAt <= now) {
      return NextResponse.json(
        { success: false, message: "This coupon has expired." },
        { status: 400 },
      );
    }

    if (
      coupon.usageLimit !== null &&
      coupon.usedCount >= coupon.usageLimit
    ) {
      return NextResponse.json(
        { success: false, message: "This coupon has reached its usage limit." },
        { status: 400 },
      );
    }

    const subtotalPaise = validatedCart.subtotalPaise;

    const minimumOrderPaise = Math.round(
      Number(coupon.minimumOrderAmount) * 100,
    );

    if (subtotalPaise < minimumOrderPaise) {
      return NextResponse.json(
        {
          success: false,
          message: `Minimum order amount for this coupon is ₹${Number(
            coupon.minimumOrderAmount,
          ).toFixed(2)}.`,
        },
        { status: 400 },
      );
    }

    const discountValue = Number(coupon.discountValue);

    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      return NextResponse.json(
        { success: false, message: "This coupon is configured incorrectly." },
        { status: 400 },
      );
    }

    let discountPaise = 0;

    if (coupon.discountType === "PERCENTAGE") {
      if (discountValue > 100) {
        return NextResponse.json(
          { success: false, message: "This coupon is configured incorrectly." },
          { status: 400 },
        );
      }

      discountPaise = Math.round(
        (subtotalPaise * discountValue) / 100,
      );
    } else if (coupon.discountType === "FIXED") {
      discountPaise = Math.round(discountValue * 100);
    } else {
      return NextResponse.json(
        { success: false, message: "Unsupported coupon discount type." },
        { status: 400 },
      );
    }

    if (coupon.maximumDiscount !== null) {
      const maximumDiscountPaise = Math.round(
        Number(coupon.maximumDiscount) * 100,
      );

      discountPaise = Math.min(
        discountPaise,
        maximumDiscountPaise,
      );
    }

    discountPaise = Math.min(discountPaise, subtotalPaise);

    if (
      !Number.isSafeInteger(discountPaise) ||
      discountPaise <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This coupon cannot be applied to this order.",
        },
        { status: 400 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Coupon applied successfully.",
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
      },
      subtotalPaise,
      discountPaise,
      payableSubtotalPaise: subtotalPaise - discountPaise,
    });
  } catch (error) {
    console.error("Coupon validation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to validate coupon. Please try again.",
      },
      { status: 500 },
    );
  }
}
