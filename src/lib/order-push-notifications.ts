
import "server-only";

import { prisma } from "@/lib/prisma";
import { webpush } from "@/lib/web-push";

const NOTIFICATION_TYPE = "ORDER_CONFIRMATION_PUSH";

type OrderForPush = {
  id: string;
  userId: string;
  email: string;
  orderNumber: string;
  shippingMethod: string;
};

export async function sendOrderConfirmationPush(
  order: OrderForPush,
): Promise<void> {
  try {
    const notificationRecord = await prisma.emailNotification.upsert({
      where: {
        orderId_type: {
          orderId: order.id,
          type: NOTIFICATION_TYPE,
        },
      },
      create: {
        orderId: order.id,
        type: NOTIFICATION_TYPE,
        recipient: order.email ?? order.userId,
        status: "PENDING",
      },
      update: {},
    });

    const claim = await prisma.emailNotification.updateMany({
      where: {
        id: notificationRecord.id,
        status: { in: ["PENDING", "FAILED"] },
      },
      data: {
        status: "SENDING",
        error: null,
        attempts: { increment: 1 },
      },
    });

    if (claim.count === 0) return;

    const subscriptions = await prisma.pushSubscription.findMany({
      where: { userId: order.userId },
      select: {
        id: true,
        endpoint: true,
        p256dh: true,
        auth: true,
      },
    });

    if (subscriptions.length === 0) {
      await prisma.emailNotification.update({
        where: { id: notificationRecord.id },
        data: {
          status: "FAILED",
          error: "Customer has no registered push devices.",
        },
      });
      return;
    }

    const title = "Order Confirmed!";
    const message =
      `Your order #${order.orderNumber} has been confirmed successfully. ` +
      (order.shippingMethod === "SELF_PICKUP"
        ? "Please wait for pickup instructions."
        : "Thank you for shopping with Arabian Perfumes.");

    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.NEXTAUTH_URL ||
      "https://www.arabianperfumeskwt.com"
    ).replace(/\/+$/, "");

    const orderUrl =
      `/order-confirmation/${encodeURIComponent(order.orderNumber)}`;

    const existingNotification = await prisma.notification.findFirst({
      where: {
        userId: order.userId,
        type: "ORDER_CONFIRMATION",
        url: orderUrl,
      },
    });

    const userNotification = existingNotification
      ? await prisma.notification.update({
          where: { id: existingNotification.id },
          data: {
            title,
            message,
            pushStatus: "NOT_SENT",
            readAt: null,
          },
        })
      : await prisma.notification.create({
          data: {
            userId: order.userId,
            type: "ORDER_CONFIRMATION",
            title,
            message,
            url: orderUrl,
            pushStatus: "NOT_SENT",
          },
        });

    const payload = JSON.stringify({
      type: "order_confirmation",
      title,
      body: message,
      url: orderUrl,
      icon: "/images/Logo.png",
      badge: "/images/Logo.png",
      tag: `order-${order.id}`,
    });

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
          { TTL: 60 * 60 * 24 },
        ),
      ),
    );

    let sent = 0;
    const staleIds: string[] = [];

    results.forEach((result, index) => {
      if (result.status === "fulfilled") {
        sent++;
        return;
      }

      const statusCode = (
        result.reason as { statusCode?: number }
      )?.statusCode;

      if (statusCode === 404 || statusCode === 410) {
        staleIds.push(subscriptions[index].id);
      } else {
        console.error(
          "Order push delivery failed:",
          statusCode || result.reason,
        );
      }
    });

    if (staleIds.length > 0) {
      await prisma.pushSubscription.deleteMany({
        where: { id: { in: staleIds } },
      });
    }

    await prisma.notification.update({
      where: { id: userNotification.id },
      data: {
        pushStatus: sent > 0 ? "SENT" : "FAILED",
      },
    });

    await prisma.emailNotification.update({
      where: { id: notificationRecord.id },
      data: {
        status: sent > 0 ? "SENT" : "FAILED",
        sentAt: sent > 0 ? new Date() : null,
        error:
          sent > 0
            ? null
            : "Push notification could not be delivered to any device.",
      },
    });

    console.info(
      `Order push notification for ${order.orderNumber}: ${sent}/${subscriptions.length} devices accepted.`,
    );
  } catch (error) {
    console.error("Order push notification error:", error);
    
    // Do not let push failures interfere with email or payment processing.
    try {
      await prisma.emailNotification.updateMany({
        where: {
          orderId: order.id,
          type: NOTIFICATION_TYPE,
          status: "SENDING",
        },
        data: {
          status: "FAILED",
          error:
            error instanceof Error
              ? error.message.slice(0, 5000)
              : "Unknown push notification error.",
        },
      });
    } catch (recordError) {
      console.error("Unable to record push failure:", recordError);
    }
  }
}
