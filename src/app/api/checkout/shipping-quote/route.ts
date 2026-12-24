import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import {
  getCheckoutUser,
  getFreeDeliveryLaunchAt,
  getShippingFeeForAddress,
} from "@/lib/checkout-server";

export async function POST(request: Request) {
  try {
    const user = await getCheckoutUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to calculate delivery." },
        { status: 401 },
      );
    }

    const body = await request.json();
    const addressId = body?.addressId;

    if (typeof addressId !== "string" || !addressId) {
      return NextResponse.json(
        { error: "Please select a delivery address." },
        { status: 400 },
      );
    }

    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: user.id,
      },
    });

    if (!address) {
      return NextResponse.json(
        { error: "Delivery address not found." },
        { status: 404 },
      );
    }

    const [quote, launchAt] = await Promise.all([
      getShippingFeeForAddress(address),
      Promise.resolve(getFreeDeliveryLaunchAt()),
    ]);

    const usedBenefits = await prisma.order.count({
      where: {
        userId: user.id,
        freeDeliveryOffer: true,
        shippingMethod: "STANDARD",
        createdAt: { gte: launchAt },
        status: { not: "PAYMENT_FAILED" },
        paymentStatus: { not: "FAILED" },
      },
    });

    const freeDeliveriesRemaining = Math.max(0, 3 - usedBenefits);
    const freeDeliveryAvailable = freeDeliveriesRemaining > 0;

    return NextResponse.json({
      success: true,
      distanceMeters: quote.distanceMeters,
      distanceKm: Number((quote.distanceMeters / 1000).toFixed(2)),
      shippingFeePaise: freeDeliveryAvailable ? 0 : quote.shippingFeePaise,
      freeDeliveryAvailable,
      freeDeliveriesRemaining,
      currency: "INR",
    });
  } catch (error) {
    console.error("Shipping quote error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to calculate delivery charge.",
      },
      { status: 500 },
    );
  }
}