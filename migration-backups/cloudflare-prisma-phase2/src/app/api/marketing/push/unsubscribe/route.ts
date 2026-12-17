
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const endpoint = body.endpoint;

    if (typeof endpoint !== "string" || endpoint.length > 4096) {
      return NextResponse.json(
        { error: "Invalid subscription endpoint." },
        { status: 400 }
      );
    }

    let parsedEndpoint: URL;

    try {
      parsedEndpoint = new URL(endpoint);
    } catch {
      return NextResponse.json(
        { error: "Invalid subscription endpoint." },
        { status: 400 }
      );
    }

    if (parsedEndpoint.protocol !== "https:") {
      return NextResponse.json(
        { error: "Invalid subscription endpoint." },
        { status: 400 }
      );
    }

    await prisma.pushSubscription.updateMany({
      where: {
        endpoint,
        marketingEnabled: true,
      },
      data: {
        marketingEnabled: false,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Marketing notifications disabled for this device.",
    });
  } catch (error) {
    console.error("Marketing push unsubscribe error:", error);

    return NextResponse.json(
      { error: "Unable to disable marketing notifications." },
      { status: 500 }
    );
  }
}
