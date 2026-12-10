
import { loadEnvConfig } from "@next/env";

// Load Next.js environment variables before importing Prisma.
loadEnvConfig(process.cwd());

const ORDER_ID = "cmxgplkyl000008jt3k8g8eqz";

async function main() {
  // Import only after environment variables have loaded.
  const { prisma } = await import("./src/lib/prisma");
  const { sendOrderConfirmationEmail } = await import(
    "./src/lib/order-email-notifications"
  );

  try {
    const order = await prisma.order.findUnique({
      where: { id: ORDER_ID },
      select: {
        id: true,
        orderNumber: true,
        paymentStatus: true,
        email: true,
      },
    });

    if (!order || order.paymentStatus !== "PAID") {
      throw new Error("Order not found or payment is not PAID.");
    }

    const notification = await prisma.emailNotification.findUnique({
      where: {
        orderId_type: {
          orderId: order.id,
          type: "ORDER_CONFIRMATION",
        },
      },
    });

    if (!notification || notification.status !== "SENT") {
      throw new Error(
        `Expected an existing SENT notification. Current status: ${notification?.status ?? "NOT FOUND"}`,
      );
    }

    console.log("Verified order:", order.orderNumber);
    console.log("Recipient:", order.email);
    console.log("Previous notification:", notification.status);
    console.log("Preparing manual resend...");

    const reopened = await prisma.emailNotification.updateMany({
      where: {
        id: notification.id,
        status: "SENT",
      },
      data: {
        status: "FAILED",
        messageId: null,
        sentAt: null,
        error: "Manual resend requested after email template update.",
      },
    });

    if (reopened.count !== 1) {
      throw new Error(
        "Could not safely reopen the notification. It may have changed already.",
      );
    }

    await sendOrderConfirmationEmail(order.id);

    const updatedNotification = await prisma.emailNotification.findUnique({
      where: { id: notification.id },
    });

    console.log("New notification status:", updatedNotification?.status);
    console.log("Total attempts:", updatedNotification?.attempts);
    console.log("New message ID:", updatedNotification?.messageId);

    if (updatedNotification?.status !== "SENT") {
      throw new Error("Resend was not confirmed as SENT. Check Neon.");
    }

    console.log("SUCCESS: Updated order confirmation email sent.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("RESEND FAILED:", error);
  process.exitCode = 1;
});
