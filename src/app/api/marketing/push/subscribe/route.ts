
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

// Check whether this browser has explicitly enabled marketing notifications.
export async function GET(request: Request) {
  try {
    const endpoint = new URL(request.url).searchParams.get("endpoint");

    if (!isValidEndpoint(endpoint)) {
      return NextResponse.json(
        { error: "Invalid subscription endpoint." },
        { status: 400 }
      );
    }

    const subscription = await prisma.pushSubscription.findUnique({
      where: { endpoint },
      select: { marketingEnabled: true },
    });

    return NextResponse.json({
      subscribed: subscription?.marketingEnabled === true,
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
    const body = await request.json();

    // Consent must be explicitly provided by the visitor.
    if (body.marketingConsent !== true) {
      return NextResponse.json(
        { error: "Explicit marketing notification consent is required." },
        { status: 400 }
      );
    }

    const endpoint = body.endpoint;
    const p256dh = body.keys?.p256dh;
    const auth = body.keys?.auth;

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

    const session = await getServerSession(authOptions);

    let userId: string | null = null;

    if (session?.user?.email) {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true, isActive: true },
      });

      if (!user || !user.isActive) {
        return NextResponse.json(
          { error: "Account not found or inactive." },
          { status: 403 }
        );
      }

      userId = user.id;
    }

    await prisma.pushSubscription.upsert({
      where: { endpoint },

      create: {
        userId,
        endpoint,
        p256dh,
        auth,
        marketingEnabled: true,
      },

      update: {
        ...(userId ? { userId } : {}),
        p256dh,
        auth,
        marketingEnabled: true,
      },
    });

    return NextResponse.json({
      success: true,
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
