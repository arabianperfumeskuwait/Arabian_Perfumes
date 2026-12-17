
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

function isValidEndpoint(endpoint: unknown): endpoint is string {
  if (typeof endpoint !== "string" || endpoint.length > 4096) {
    return false;
  }

  try {
    return new URL(endpoint).protocol === "https:";
  } catch {
    return false;
  }
}

// Check the marketing preference for the authenticated customer's device.
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Please sign in first." },
        { status: 401 }
      );
    }

    const endpoint = new URL(request.url).searchParams.get("endpoint");

    if (!isValidEndpoint(endpoint)) {
      return NextResponse.json(
        { error: "Invalid subscription endpoint." },
        { status: 400 }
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

    const subscription = await prisma.pushSubscription.findFirst({
      where: {
        endpoint,
        userId: user.id,
        marketingEnabled: true,
      },
      select: {
        id: true,
      },
    });

    return NextResponse.json({
      subscribed:
        user.marketingConsent === true &&
        subscription !== null,
    });
  } catch (error) {
    console.error("Marketing subscription status error:", error);

    return NextResponse.json(
      { error: "Unable to check notification preferences." },
      { status: 500 }
    );
  }
}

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

    // The saved profile preference is the source of truth.
    if (!user.marketingConsent) {
      return NextResponse.json(
        {
          error:
            "Marketing notifications are disabled in your account preferences.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();

    const endpoint = body?.endpoint;
    const p256dh = body?.keys?.p256dh;
    const auth = body?.keys?.auth;

    if (
      !isValidEndpoint(endpoint) ||
      typeof p256dh !== "string" ||
      !p256dh ||
      p256dh.length > 512 ||
      typeof auth !== "string" ||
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
        marketingEnabled: true,
      },

      update: {
        userId: user.id,
        p256dh,
        auth,
        marketingEnabled: true,
      },
    });

    return NextResponse.json({
      success: true,
      subscribed: true,
      message: "Marketing notifications enabled for this device.",
    });
  } catch (error) {
    console.error("Marketing push subscription error:", error);

    return NextResponse.json(
      { error: "Unable to enable marketing notifications." },
      { status: 500 }
    );
  }
}
