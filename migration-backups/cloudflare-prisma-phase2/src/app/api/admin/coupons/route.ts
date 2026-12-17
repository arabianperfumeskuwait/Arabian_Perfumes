
import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const instant = false;

function validDate(value: unknown): Date | null | undefined {
  if (value === null || value === "") return null;
  if (typeof value !== "string") return undefined;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function validNumber(value: unknown): number | null {
  if (value === null || value === "") return null;

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
}

export async function GET() {
  const access = await getAdminAccess();

  if (access.status !== "authorized") {
    return NextResponse.json(
      { error: "You are not authorized to manage coupons." },
      { status: access.status === "unauthenticated" ? 401 : 403 },
    );
  }

  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { redemptions: true },
        },
        redemptions: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            status: true,
            redeemedAt: true,
            createdAt: true,
            user: {
              select: {
                name: true,
                email: true,
              },
            },
            order: {
              select: {
                orderNumber: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      coupons: coupons.map((coupon) => ({
        ...coupon,
        discountValue: coupon.discountValue.toNumber(),
        minimumOrderAmount: coupon.minimumOrderAmount.toNumber(),
        maximumDiscount: coupon.maximumDiscount?.toNumber() ?? null,
        createdAt: coupon.createdAt.toISOString(),
        updatedAt: coupon.updatedAt.toISOString(),
        startsAt: coupon.startsAt?.toISOString() ?? null,
        expiresAt: coupon.expiresAt?.toISOString() ?? null,
        redemptions: coupon.redemptions.map((redemption) => ({
          ...redemption,
          createdAt: redemption.createdAt.toISOString(),
          redeemedAt: redemption.redeemedAt?.toISOString() ?? null,
        })),
      })),
    });
  } catch (error) {
    console.error("Admin coupon listing failed:", error);

    return NextResponse.json(
      { error: "Unable to load coupons." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const access = await getAdminAccess();

  if (access.status !== "authorized") {
    return NextResponse.json(
      { error: "You are not authorized to create coupons." },
      { status: access.status === "unauthenticated" ? 401 : 403 },
    );
  }

  try {
    const body = await request.json();

    const code =
      typeof body.code === "string"
        ? body.code.trim().toUpperCase()
        : "";

    const discountType = body.discountType;
    const discountValue = validNumber(body.discountValue);
    const minimumOrderAmount = validNumber(body.minimumOrderAmount);
    const maximumDiscount =
      body.maximumDiscount === null || body.maximumDiscount === ""
        ? null
        : validNumber(body.maximumDiscount);
    const usageLimit =
      body.usageLimit === null || body.usageLimit === ""
        ? null
        : validNumber(body.usageLimit);
    const startsAt = validDate(body.startsAt);
    const expiresAt = validDate(body.expiresAt);

    if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
      return NextResponse.json(
        { error: "Coupon code must be 3–40 characters and contain only letters, numbers, hyphens or underscores." },
        { status: 400 },
      );
    }

    if (discountType !== "PERCENTAGE" && discountType !== "FIXED") {
      return NextResponse.json(
        { error: "Invalid discount type." },
        { status: 400 },
      );
    }

    if (
      discountValue === null ||
      discountValue <= 0 ||
      (discountType === "PERCENTAGE" && discountValue > 100)
    ) {
      return NextResponse.json(
        { error: "Enter a valid discount value. Percentage discounts cannot exceed 100%." },
        { status: 400 },
      );
    }

    if (minimumOrderAmount === null || minimumOrderAmount < 0) {
      return NextResponse.json(
        { error: "Minimum order amount must be zero or greater." },
        { status: 400 },
      );
    }

    if (
      maximumDiscount !== null &&
      (maximumDiscount === null || maximumDiscount <= 0)
    ) {
      return NextResponse.json(
        { error: "Maximum discount must be greater than zero." },
        { status: 400 },
      );
    }

    if (
      usageLimit !== null &&
      (!Number.isInteger(usageLimit) || usageLimit < 1)
    ) {
      return NextResponse.json(
        { error: "Usage limit must be a positive whole number." },
        { status: 400 },
      );
    }

    if (startsAt === undefined || expiresAt === undefined) {
      return NextResponse.json(
        { error: "Invalid coupon date." },
        { status: 400 },
      );
    }

    if (startsAt && expiresAt && expiresAt <= startsAt) {
      return NextResponse.json(
        { error: "Expiry date must be later than the start date." },
        { status: 400 },
      );
    }

    const coupon = await prisma.coupon.create({
      data: {
        code,
        discountType,
        discountValue,
        minimumOrderAmount,
        maximumDiscount,
        usageLimit,
        startsAt,
        expiresAt,
        isActive: body.isActive !== false,
      },
    });

    return NextResponse.json(
      { coupon: { ...coupon, discountValue: coupon.discountValue.toNumber() } },
      { status: 201 },
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A coupon with this code already exists." },
        { status: 409 },
      );
    }

    console.error("Admin coupon creation failed:", error);

    return NextResponse.json(
      { error: "Unable to create coupon." },
      { status: 500 },
    );
  }
}
