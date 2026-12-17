
import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const instant = false;

type Context = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: Context) {
  const access = await getAdminAccess();

  if (access.status !== "authorized") {
    return NextResponse.json(
      { error: "You are not authorized to update coupons." },
      { status: access.status === "unauthenticated" ? 401 : 403 },
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.coupon.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Coupon not found." },
        { status: 404 },
      );
    }

    const data: Record<string, unknown> = {};

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json(
          { error: "Invalid active status." },
          { status: 400 },
        );
      }
      data.isActive = body.isActive;
    }

    if (body.code !== undefined) {
      if (typeof body.code !== "string") {
        return NextResponse.json(
          { error: "Invalid coupon code." },
          { status: 400 },
        );
      }

      const code = body.code.trim().toUpperCase();

      if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
        return NextResponse.json(
          { error: "Invalid coupon code format." },
          { status: 400 },
        );
      }

      data.code = code;
    }

    if (body.discountType !== undefined) {
      if (!["PERCENTAGE", "FIXED"].includes(body.discountType)) {
        return NextResponse.json(
          { error: "Invalid discount type." },
          { status: 400 },
        );
      }
      data.discountType = body.discountType;
    }

    for (const field of [
      "discountValue",
      "minimumOrderAmount",
      "maximumDiscount",
      "usageLimit",
    ] as const) {
      if (body[field] === undefined) continue;

      if (body[field] === null || body[field] === "") {
        if (field === "maximumDiscount" || field === "usageLimit") {
          data[field] = null;
          continue;
        }
      }

      const value = Number(body[field]);

      if (!Number.isFinite(value)) {
        return NextResponse.json(
          { error: `Invalid ${field}.` },
          { status: 400 },
        );
      }

      if (field === "usageLimit" && (!Number.isInteger(value) || value < 1)) {
        return NextResponse.json(
          { error: "Usage limit must be a positive whole number." },
          { status: 400 },
        );
      }

      if (field !== "usageLimit" && value < 0) {
        return NextResponse.json(
          { error: `${field} cannot be negative.` },
          { status: 400 },
        );
      }

      if (field === "discountValue" && value <= 0) {
        return NextResponse.json(
          { error: "Discount value must be greater than zero." },
          { status: 400 },
        );
      }

      data[field] = value;
    }

    const discountType =
      (data.discountType as string | undefined) ??
      existing.discountType;

    const discountValue =
      (data.discountValue as number | undefined) ??
      existing.discountValue.toNumber();

    if (discountType === "PERCENTAGE" && discountValue > 100) {
      return NextResponse.json(
        { error: "Percentage discount cannot exceed 100%." },
        { status: 400 },
      );
    }

    for (const field of ["startsAt", "expiresAt"] as const) {
      if (body[field] === undefined) continue;

      if (body[field] === null || body[field] === "") {
        data[field] = null;
        continue;
      }

      if (typeof body[field] !== "string") {
        return NextResponse.json(
          { error: `Invalid ${field}.` },
          { status: 400 },
        );
      }

      const date = new Date(body[field]);

      if (Number.isNaN(date.getTime())) {
        return NextResponse.json(
          { error: `Invalid ${field}.` },
          { status: 400 },
        );
      }

      data[field] = date;
    }

    const startsAt =
      (data.startsAt as Date | null | undefined) ?? existing.startsAt;
    const expiresAt =
      (data.expiresAt as Date | null | undefined) ?? existing.expiresAt;

    if (startsAt && expiresAt && expiresAt <= startsAt) {
      return NextResponse.json(
        { error: "Expiry date must be later than the start date." },
        { status: 400 },
      );
    }

    const coupon = await prisma.coupon.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      coupon: {
        ...coupon,
        discountValue: coupon.discountValue.toNumber(),
        minimumOrderAmount: coupon.minimumOrderAmount.toNumber(),
        maximumDiscount: coupon.maximumDiscount?.toNumber() ?? null,
      },
    });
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

    console.error("Admin coupon update failed:", error);

    return NextResponse.json(
      { error: "Unable to update coupon." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: Context) {
  const access = await getAdminAccess();

  if (access.status !== "authorized") {
    return NextResponse.json(
      { error: "You are not authorized to delete coupons." },
      { status: access.status === "unauthenticated" ? 401 : 403 },
    );
  }

  try {
    const { id } = await context.params;

    const coupon = await prisma.coupon.findUnique({
      where: { id },
      include: {
        _count: {
          select: { redemptions: true },
        },
      },
    });

    if (!coupon) {
      return NextResponse.json(
        { error: "Coupon not found." },
        { status: 404 },
      );
    }

    if (coupon._count.redemptions > 0) {
      return NextResponse.json(
        {
          error:
            "This coupon has redemption records. Deactivate it instead of deleting it.",
        },
        { status: 409 },
      );
    }

    await prisma.coupon.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin coupon deletion failed:", error);

    return NextResponse.json(
      { error: "Unable to delete coupon." },
      { status: 500 },
    );
  }
}
