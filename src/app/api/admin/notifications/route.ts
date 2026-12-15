import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { webpush } from "@/lib/web-push";

const BATCH_SIZE = 50;

function adminError(status: number) {
  return NextResponse.json(
    {
      error:
        status === 401 ? "Authentication required." : "Access denied.",
    },
    { status },
  );
}

async function checkAdmin() {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    return { response: adminError(401) };
  }

  if (access.status === "forbidden") {
    return { response: adminError(403) };
  }

  return { response: null };
}

export async function GET() {
  try {
    const { response } = await checkAdmin();
    if (response) return response;

    const audienceCount = await prisma.pushSubscription.count({
      where: {
        marketingEnabled: true,
        user: {
          is: {
            marketingConsent: true,
            isActive: true,
          },
        },
      },
    });

    return NextResponse.json({ audienceCount });
  } catch (error) {
    console.error("Marketing audience count error:", error);

    return NextResponse.json(
      { error: "Unable to load the notification audience." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const { response } = await checkAdmin();
    if (response) return response;

    const body = await request.json();

    const title =
      typeof body.title === "string" ? body.title.trim() : "";

    const message =
      typeof body.message === "string" ? body.message.trim() : "";

    const destination =
      typeof body.url === "string" ? body.url.trim() : "/";

    if (!title || title.length > 80) {
      return NextResponse.json(
        { error: "Title is required and must be 80 characters or fewer." },
        { status: 400 },
      );
    }

    if (!message || message.length > 240) {
      return NextResponse.json(
        { error: "Message is required and must be 240 characters or fewer." },
        { status: 400 },
      );
    }

    if (
      !destination.startsWith("/") ||
      destination.startsWith("//") ||
      destination.includes("\\")
    ) {
      return NextResponse.json(
        {
          error:
            "Enter a valid internal destination path, such as /collections.",
        },
        { status: 400 },
      );
    }

    const subscriptions = await prisma.pushSubscription.findMany({
      where: {
        marketingEnabled: true,
        user: {
          is: {
            marketingConsent: true,
            isActive: true,
          },
        },
      },
      select: {
        id: true,
        userId: true,
        endpoint: true,
        p256dh: true,
        auth: true,
      },
    });

    if (subscriptions.length === 0) {
      return NextResponse.json(
        {
          error: "There are no devices subscribed to marketing notifications.",
          audienceCount: 0,
        },
        { status: 409 },
      );
    }

    // Create one persistent inbox entry per signed-in customer.
    const recipientIds = [
      ...new Set(
        subscriptions
          .map((subscription) => subscription.userId)
          .filter((id): id is string => Boolean(id)),
      ),
    ];

    const createdNotifications =
      recipientIds.length > 0
        ? await Promise.all(
            recipientIds.map((userId) =>
              prisma.notification.create({
                data: {
                  userId,
                  type: "MARKETING",
                  title,
                  message,
                  url: destination,
                  pushStatus: "PENDING",
                },
                select: {
                  id: true,
                  userId: true,
                },
              }),
            ),
          )
        : [];

    const payload = JSON.stringify({
      type: "marketing",
      title,
      body: message,
      icon: "/images/Logo.png",
      badge: "/images/Logo.png",
      tag: `arabian-perfumes-marketing-${Date.now()}`,
      url: destination,
    });

    let sent = 0;
    let failed = 0;

    const staleIds: string[] = [];
    const successfulUserIds = new Set<string>();

    for (
      let start = 0;
      start < subscriptions.length;
      start += BATCH_SIZE
    ) {
      const batch = subscriptions.slice(start, start + BATCH_SIZE);

      const results = await Promise.allSettled(
        batch.map((subscription) =>
          webpush.sendNotification(
            {
              endpoint: subscription.endpoint,
              keys: {
                p256dh: subscription.p256dh,
                auth: subscription.auth,
              },
            },
            payload,
          ),
        ),
      );

      results.forEach((result, index) => {
        const subscription = batch[index];

        if (result.status === "fulfilled") {
          sent++;

          if (subscription.userId) {
            successfulUserIds.add(subscription.userId);
          }

          return;
        }

        failed++;

        const statusCode = (
          result.reason as { statusCode?: number } | undefined
        )?.statusCode;

        if (statusCode === 404 || statusCode === 410) {
          staleIds.push(subscription.id);
        } else {
          console.error(
            "Marketing push delivery failed:",
            statusCode || result.reason,
          );
        }
      });
    }

    // Mark a customer's inbox entry SENT if at least one of their
    // subscribed devices accepted the push.

    const successfulNotificationIds = createdNotifications
      .filter(
        (notification) =>
          notification.userId !== null &&
          successfulUserIds.has(notification.userId),
      )
      .map((notification) => notification.id);

    const failedNotificationIds = createdNotifications
      .filter(
        (notification) =>
          notification.userId === null ||
          !successfulUserIds.has(notification.userId),
      )
      .map((notification) => notification.id);

    if (successfulNotificationIds.length > 0) {
      await prisma.notification.updateMany({
        where: { id: { in: successfulNotificationIds } },
        data: { pushStatus: "SENT" },
      });
    }

    if (failedNotificationIds.length > 0) {
      await prisma.notification.updateMany({
        where: { id: { in: failedNotificationIds } },
        data: { pushStatus: "FAILED" },
      });
    }

    if (staleIds.length > 0) {
      await prisma.pushSubscription.deleteMany({
        where: { id: { in: staleIds } },
      });
    }

    return NextResponse.json({
      success: true,
      audienceCount: subscriptions.length,
      inboxRecipients: recipientIds.length,
      sent,
      failed,
      removedExpired: staleIds.length,
      message: "Marketing notification campaign processed.",
    });
  } catch (error) {
    console.error("Marketing notification campaign error:", error);

    return NextResponse.json(
      { error: "Unable to send the marketing notification campaign." },
      { status: 500 },
    );
  }
}