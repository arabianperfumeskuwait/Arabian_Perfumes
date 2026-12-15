
import { NextResponse } from "next/server";
import { getCheckoutUser } from "@/lib/checkout-server";
import { prisma } from "@/lib/prisma";

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;

export async function GET(request: Request) {
  try {
    const user = await getCheckoutUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to view your notifications." },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(request.url);

    const requestedLimit = Number(searchParams.get("limit"));
    const requestedPage = Number(searchParams.get("page"));

    const limit =
      Number.isInteger(requestedLimit) && requestedLimit > 0
        ? Math.min(requestedLimit, MAX_LIMIT)
        : DEFAULT_LIMIT;

    const page =
      Number.isInteger(requestedPage) && requestedPage > 0
        ? requestedPage
        : 1;

    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          type: true,
          title: true,
          message: true,
          url: true,
          readAt: true,
          createdAt: true,
        },
      }),

      prisma.notification.count({
        where: { userId: user.id },
      }),

      prisma.notification.count({
        where: {
          userId: user.id,
          readAt: null,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      notifications,
      total,
      unreadCount,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: skip + notifications.length < total,
    });
  } catch (error) {
    console.error("Get customer notifications error:", error);

    return NextResponse.json(
      { error: "Unable to load notifications." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCheckoutUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to update notifications." },
        { status: 401 },
      );
    }

    const body = await request.json();

    if (body?.markAllRead === true) {
      const result = await prisma.notification.updateMany({
        where: {
          userId: user.id,
          readAt: null,
        },
        data: {
          readAt: new Date(),
        },
      });

      return NextResponse.json({
        success: true,
        updatedCount: result.count,
      });
    }

    const notificationId =
      typeof body?.notificationId === "string"
        ? body.notificationId.trim()
        : "";

    if (!notificationId) {
      return NextResponse.json(
        { error: "A valid notification ID is required." },
        { status: 400 },
      );
    }

    const result = await prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId: user.id,
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      updatedCount: result.count,
    });
  } catch (error) {
    console.error("Update customer notification error:", error);

    return NextResponse.json(
      { error: "Unable to update notifications." },
      { status: 500 },
    );
  }
}
