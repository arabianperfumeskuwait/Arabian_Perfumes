
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { webpush } from "@/lib/web-push";

const WELCOME_MESSAGES = [
  {
    title: "Welcome to Arabian Perfumes",
    message: "We're delighted to have you with us.",
    url: "/",
  },
  {
    title: "Your Welcome Offer",
    message: "5% off your first order with promo code WELCOMEAPK.",
    url: "/",
  },
  {
    title: "A Delivery Treat",
    message: "Enjoy free delivery on your first three orders.",
    url: "/",
  },
] as const;

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

async function sendWelcomeMessage(
  userId: string,
  step: number,
  item: (typeof WELCOME_MESSAGES)[number],
) {
  const idempotencyKey = `welcome-profile:${userId}:${step}`;

  const existing = await prisma.marketingCampaign.findUnique({
    where: { idempotencyKey },
    select: { id: true, status: true },
  });

  if (existing) {
    return {
      step,
      status: existing.status,
      duplicate: true,
    };
  }

  const subscriptions = await prisma.pushSubscription.findMany({
    where: {
      userId,
      marketingEnabled: true,
      user: {
        is: {
          isActive: true,
          profileCompleted: true,
          marketingConsent: true,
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
    return { step, status: "NO_SUBSCRIPTIONS", duplicate: false };
  }

  let campaignId: string;
  let notificationId: string;

  try {
    const campaign = await prisma.$transaction(async (tx) => {
      const createdCampaign = await tx.marketingCampaign.create({
        data: {
          title: item.title,
          message: item.message,
          url: item.url,
          status: "PROCESSING",
          audienceCount: subscriptions.length,
          idempotencyKey,
        },
        select: { id: true },
      });

      const notification = await tx.notification.create({
        data: {
          userId,
          type: "MARKETING",
          title: item.title,
          message: item.message,
          url: item.url,
          pushStatus: "PENDING",
        },
        select: { id: true },
      });

      await tx.marketingCampaignRecipient.createMany({
        data: subscriptions.map((subscription, index) => ({
          campaignId: createdCampaign.id,
          userId,
          pushSubscriptionId: subscription.id,
          notificationId: index === 0 ? notification.id : null,
          status: "PENDING",
        })),
      });

      return {
        id: createdCampaign.id,
        notificationId: notification.id,
      };
    });

    campaignId = campaign.id;
    notificationId = campaign.notificationId;
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { step, status: "ALREADY_PROCESSING", duplicate: true };
    }
    throw error;
  }

  const payload = JSON.stringify({
    type: "marketing",
    title: item.title,
    body: item.message,
    icon: "/images/Logo.png",
    badge: "/images/Logo.png",
    tag: `arabian-perfumes-welcome-${step}`,
    url: item.url,
  });

  let acceptedCount = 0;
  let failedCount = 0;
  const staleIds: string[] = [];

  const results = await Promise.allSettled(
    subscriptions.map((subscription) =>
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

  for (let index = 0; index < results.length; index++) {
    const result = results[index];
    const subscription = subscriptions[index];

    if (result.status === "fulfilled") {
      acceptedCount++;

      await prisma.marketingCampaignRecipient.updateMany({
        where: {
          campaignId,
          pushSubscriptionId: subscription.id,
        },
        data: {
          status: "ACCEPTED",
          acceptedAt: new Date(),
          providerStatusCode: 201,
          error: null,
        },
      });
    } else {
      failedCount++;

      const reason = result.reason as {
        statusCode?: number;
        message?: string;
      };

      const statusCode =
        typeof reason?.statusCode === "number"
          ? reason.statusCode
          : null;

      const expired = statusCode === 404 || statusCode === 410;

      if (expired) staleIds.push(subscription.id);

      await prisma.marketingCampaignRecipient.updateMany({
        where: {
          campaignId,
          pushSubscriptionId: subscription.id,
        },
        data: {
          status: expired ? "EXPIRED" : "FAILED",
          providerStatusCode: statusCode,
          error:
            typeof reason?.message === "string"
              ? reason.message.slice(0, 4000)
              : "Push delivery failed.",
        },
      });

      if (!expired) {
        console.error("Welcome push delivery failed:", reason);
      }
    }
  }

  await prisma.notification.update({
    where: { id: notificationId },
    data: {
      pushStatus: acceptedCount > 0 ? "SENT" : "FAILED",
    },
  });

  if (staleIds.length > 0) {
    await prisma.pushSubscription.deleteMany({
      where: { id: { in: staleIds } },
    });
  }

  const status =
    failedCount > 0 ? "COMPLETED_WITH_ERRORS" : "COMPLETED";

  await prisma.marketingCampaign.update({
    where: { id: campaignId },
    data: {
      status,
      acceptedCount,
      failedCount,
      expiredRemoved: staleIds.length,
      completedAt: new Date(),
    },
  });

  return {
    step,
    status,
    acceptedCount,
    failedCount,
    duplicate: false,
  };
}

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        isActive: true,
        profileCompleted: true,
        marketingConsent: true,
      },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Account unavailable." },
        { status: 403 },
      );
    }

    if (!user.profileCompleted || !user.marketingConsent) {
      return NextResponse.json(
        { error: "Profile completion and marketing consent are required." },
        { status: 403 },
      );
    }

    const results = [];

    // Intentionally sequential: message 2 starts only after message 1
    // has finished processing, and message 3 follows message 2.
    for (let index = 0; index < WELCOME_MESSAGES.length; index++) {
      const result = await sendWelcomeMessage(
        user.id,
        index + 1,
        WELCOME_MESSAGES[index],
      );

      results.push(result);
    }

    return NextResponse.json({
      success: true,
      results,
    });
  } catch (error) {
    console.error("Welcome notification error:", error);

    return NextResponse.json(
      { error: "Unable to process welcome notifications." },
      { status: 500 },
    );
  }
}
