
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Please sign in first." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        isActive: true,
        marketingConsent: true,
      },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Account not found or inactive." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const endpoint =
      typeof body.endpoint === "string" ? body.endpoint : "";
    const p256dh =
      typeof body.keys?.p256dh === "string" ? body.keys.p256dh : "";
    const auth =
      typeof body.keys?.auth === "string" ? body.keys.auth : "";

    let parsedEndpoint: URL;

    try {
      parsedEndpoint = new URL(endpoint);
    } catch {
      return NextResponse.json(
        { error: "Invalid push subscription endpoint." },
        { status: 400 }
      );
    }

    if (
      parsedEndpoint.protocol !== "https:" ||
      endpoint.length > 4096 ||
      !p256dh ||
      p256dh.length > 512 ||
      !auth ||
      auth.length > 512
    ) {
      return NextResponse.json(
        { error: "Invalid push subscription data." },
        { status: 400 }
      );
    }

    await prisma.pushSubscription.upsert({
      where: { endpoint },

      create: {
        userId: user.id,
        endpoint,
        p256dh,
        auth,
        marketingEnabled: user.marketingConsent,
      },

      update: {
        userId: user.id,
        p256dh,
        auth,
        marketingEnabled: user.marketingConsent,
      },
    });

    return NextResponse.json({
      success: true,
      marketingEnabled: user.marketingConsent,
      message: "Device registered for push notifications.",
    });
  } catch (error) {
    console.error("Save push subscription error:", error);

    return NextResponse.json(
      { error: "Unable to register this device." },
      { status: 500 }
    );
  }
}
