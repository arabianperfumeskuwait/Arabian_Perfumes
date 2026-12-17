
import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { webpush } from "@/lib/web-push";

export const maxDuration = 300;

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

const eligibleAudienceWhere = {
  marketingEnabled: true,
  user: {
    is: {
      marketingConsent: true,
      isActive: true,
    },
  },
} as const;

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

async function getExistingCampaign(idempotencyKey: string) {
  return prisma.marketingCampaign.findUnique({
    where: { idempotencyKey },
    select: {
      id: true,
      status: true,
      audienceCount: true,
      acceptedCount: true,
      failedCount: true,
      expiredRemoved: true,
      error: true,
      completedAt: true,
    },
  });
}

export async function GET() {
  try {
    const { response } = await checkAdmin();
    if (response) return response;

    const audienceCount = await prisma.pushSubscription.count({
      where: eligibleAudienceWhere,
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
  let campaignId: string | null = null;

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

    const idempotencyKey =
      typeof body.idempotencyKey === "string"
        ? body.idempotencyKey.trim()
        : "";

    if (!idempotencyKey || idempotencyKey.length > 100) {
      return NextResponse.json(
        { error: "A valid campaign idempotency key is required." },
        { status: 400 },
      );
    }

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

    // A repeated request with the same key must never send the campaign again.
    const existingCampaign =
      await getExistingCampaign(idempotencyKey);

    if (existingCampaign) {
      return NextResponse.json(
        {
          success: existingCampaign.status !== "FAILED",
          duplicate: true,
          campaign: existingCampaign,
          message: "This campaign submission has already been processed.",
        },
        { status: 200 },
      );
    }

    const subscriptions = await prisma.pushSubscription.findMany({
      where: eligibleAudienceWhere,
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

    // One inbox notification per customer, but one recipient record per device.
    const subscriptionsByUser = new Map<
      string,
      typeof subscriptions
    >();

    for (const subscription of subscriptions) {
      if (!subscription.userId) continue;

      const current =
        subscriptionsByUser.get(subscription.userId) ?? [];

      current.push(subscription);
      subscriptionsByUser.set(subscription.userId, current);
    }

    // Create campaign, inbox notifications and recipient snapshots atomically.
    const campaign = await prisma.$transaction(async (tx) => {
      const createdCampaign = await tx.marketingCampaign.create({
        data: {
          title,
          message,
          url: destination,
          status: "PROCESSING",
          audienceCount: subscriptions.length,
          idempotencyKey,
        },
        select: { id: true },
      });

      campaignId = createdCampaign.id;

      const notificationByUser = new Map<string, string>();

      for (const userId of subscriptionsByUser.keys()) {
        const notification = await tx.notification.create({
          data: {
            userId,
            type: "MARKETING",
            title,
            message,
            url: destination,
            pushStatus: "PENDING",
          },
          select: { id: true },
        });

        notificationByUser.set(userId, notification.id);
      }

      const firstSubscriptionByUser = new Set<string>();

      await tx.marketingCampaignRecipient.createMany({
        data: subscriptions.map((subscription) => {
          const userId = subscription.userId;
          let notificationId: string | undefined;

          if (userId && !firstSubscriptionByUser.has(userId)) {
            firstSubscriptionByUser.add(userId);
            notificationId = notificationByUser.get(userId);
          }

          return {
            campaignId: createdCampaign.id,
            userId,
            pushSubscriptionId: subscription.id,
            notificationId,
            status: "PENDING",
          };
        }),
      });

      return createdCampaign;
    });

    const payload = JSON.stringify({
      type: "marketing",
      title,
      body: message,
      icon: "/images/Logo.png",
      badge: "/images/Logo.png",
      tag: `arabian-perfumes-marketing-${campaign.id}`,
      url: destination,
    });

    let acceptedCount = 0;
    let failedCount = 0;
    let expiredRemoved = 0;

    const successfulUserIds = new Set<string>();
    const staleIds: string[] = [];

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

      await Promise.all(
        results.map(async (result, index) => {
          const subscription = batch[index];

          if (result.status === "fulfilled") {
            acceptedCount++;

            if (subscription.userId) {
              successfulUserIds.add(subscription.userId);
            }

            await prisma.marketingCampaignRecipient.updateMany({
              where: {
                campaignId: campaign.id,
                pushSubscriptionId: subscription.id,
              },
              data: {
                status: "ACCEPTED",
                acceptedAt: new Date(),
                providerStatusCode: 201,
                error: null,
              },
            });

            return;
          }

          const reason = result.reason as {
            statusCode?: number;
            message?: string;
          };

          const statusCode =
            typeof reason?.statusCode === "number"
              ? reason.statusCode
              : null;

          const isExpired =
            statusCode === 404 || statusCode === 410;

          failedCount++;

          if (isExpired) {
            staleIds.push(subscription.id);
            expiredRemoved++;
          }

          await prisma.marketingCampaignRecipient.updateMany({
            where: {
              campaignId: campaign.id,
              pushSubscriptionId: subscription.id,
            },
            data: {
              status: isExpired ? "EXPIRED" : "FAILED",
              providerStatusCode: statusCode,
              error:
                typeof reason?.message === "string"
                  ? reason.message.slice(0, 4000)
                  : "Push delivery failed.",
            },
          });

          if (!isExpired) {
            console.error(
              "Marketing push delivery failed:",
              statusCode ?? reason,
            );
          }
        }),
      );
    }

    // Inbox status is per customer: at least one accepted device means SENT.
    for (const [userId, notificationIds] of Array.from(
      subscriptionsByUser.keys(),
    ).map((userId) => {
      const notification = subscriptions.find(
        (subscription) => subscription.userId === userId,
      );

      return [
        userId,
        notification ? [userId] : [],
      ] as const;
    })) {
      const notificationRecipient =
        await prisma.marketingCampaignRecipient.findFirst({
          where: {
            campaignId: campaign.id,
            userId,
            notificationId: { not: null },
          },
          select: { notificationId: true },
        });

      if (!notificationRecipient?.notificationId) continue;

      await prisma.notification.update({
        where: { id: notificationRecipient.notificationId },
        data: {
          pushStatus: successfulUserIds.has(userId)
            ? "SENT"
            : "FAILED",
        },
      });
    }

    // Remove expired endpoints only after recording their campaign results.
    if (staleIds.length > 0) {
      await prisma.pushSubscription.deleteMany({
        where: { id: { in: staleIds } },
      });
    }

    const finalStatus =
      failedCount > 0 ? "COMPLETED_WITH_ERRORS" : "COMPLETED";

    const completedCampaign =
      await prisma.marketingCampaign.update({
        where: { id: campaign.id },
        data: {
          status: finalStatus,
          acceptedCount,
          failedCount,
          expiredRemoved,
          completedAt: new Date(),
        },
        select: {
          id: true,
          status: true,
          audienceCount: true,
          acceptedCount: true,
          failedCount: true,
          expiredRemoved: true,
          completedAt: true,
        },
      });

    return NextResponse.json({
      success: true,
      duplicate: false,
      campaign: completedCampaign,
      audienceCount: subscriptions.length,
      sent: acceptedCount,
      failed: failedCount,
      removedExpired: expiredRemoved,
      message: "Marketing notification campaign processed.",
    });
  } catch (error) {
    console.error("Marketing notification campaign error:", error);

    // Preserve the campaign record if an unexpected error happens after
    // campaign creation. Do not silently report a completed campaign.
    if (campaignId) {
      try {
        await prisma.marketingCampaign.update({
          where: { id: campaignId },
          data: {
            status: "FAILED",
            error:
              error instanceof Error
                ? error.message.slice(0, 4000)
                : "Unexpected campaign processing error.",
            completedAt: new Date(),
          },
        });
      } catch (updateError) {
        console.error(
          "Unable to mark campaign as failed:",
          updateError,
        );
      }
    }

    if (isUniqueConstraintError(error)) {
      // Handles concurrent requests that use the same idempotency key.
      // The first request owns the campaign; never send again here.
      return NextResponse.json(
        { error: "A campaign with this submission key already exists." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        error: "Unable to send the marketing notification campaign.",
        campaignId,
      },
      { status: 500 },
    );
  }
}
