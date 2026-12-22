import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCheckoutUser, getShippingFeeForAddress } from "@/lib/checkout-server";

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

    const quote = await getShippingFeeForAddress(address);

    return NextResponse.json({
      success: true,
      distanceMeters: quote.distanceMeters,
      distanceKm: Number((quote.distanceMeters / 1000).toFixed(2)),
      shippingFeePaise: quote.shippingFeePaise,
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