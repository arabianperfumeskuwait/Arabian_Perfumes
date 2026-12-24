import "server-only";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { createOrderConfirmationEmail } from "@/lib/order-confirmation-email";
import { sendOrderConfirmationPush } from "@/lib/order-push-notifications";

const NOTIFICATION_TYPE = "ORDER_CONFIRMATION";

export async function sendOrderConfirmationEmail(orderId: string) {
  let pushPromise: Promise<void> | null = null;

  try {
    // Fetch the order and its purchased items.
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
      },
    });

    if (
      !order ||
      (
        order.paymentStatus !== "PAID" &&
        !(order.paymentMethod === "COD" && order.status === "CONFIRMED")
      )
    ) {
      return;
    }

    if (order.userId !== null) {
      pushPromise = sendOrderConfirmationPush({
        ...order,
        userId: order.userId,
      });
    }

    // Create or retrieve the notification record.
    const notification = await prisma.emailNotification.upsert({
      where: {
        orderId_type: {
          orderId: order.id,
          type: NOTIFICATION_TYPE,
        },
      },
      create: {
        orderId: order.id,
        type: NOTIFICATION_TYPE,
        recipient: order.email,
        status: "PENDING",
      },
      update: {
        recipient: order.email,
      },
    });

    // Claim only pending or failed notifications.
    // Never automatically reclaim an email already being processed.
    const claim = await prisma.emailNotification.updateMany({
      where: {
        id: notification.id,
        status: {
          in: ["PENDING", "FAILED"],
        },
      },
      data: {
        status: "SENDING",
        error: null,
        attempts: { increment: 1 },
      },
    });

    // Another request already sent or is processing this email.
    if (claim.count === 0) {
      return;
    }

    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://arabian-perfumes-olive.vercel.app"
    ).replace(/\/+$/, "");

    const getAbsoluteImageUrl = (imageUrl: string | null) => {
      if (!imageUrl) return null;

      try {
        const url = new URL(imageUrl, `${siteUrl}/`);

        if (url.protocol !== "https:") return null;

        return url.toString();
      } catch {
        return null;
      }
      };

    try {
      const emailContent = createOrderConfirmationEmail({
        orderNumber: order.orderNumber,
        createdAt: order.createdAt,
        currency: order.currency,
        subtotal: order.subtotal.toString(),
        discountAmount: order.discountAmount.toString(),
        discountCode: order.discountCode,
        shippingAmount: order.shippingAmount.toString(),
        totalAmount: order.totalAmount.toString(),
        shippingMethod: order.shippingMethod,

        shippingFullName: order.shippingFullName,
        shippingPhone: order.shippingPhone,
        shippingAddressLine1: order.shippingAddressLine1,
        shippingAddressLine2: order.shippingAddressLine2,
        shippingLandmark: order.shippingLandmark,
        shippingCity: order.shippingCity,
        shippingState: order.shippingState,
        shippingPostalCode: order.shippingPostalCode,
        shippingCountry: order.shippingCountry,

        items: order.items.map((item) => ({
          productName: item.productName,
          selectedSize: item.selectedSize,
          quantity: item.quantity,
          unitPrice: item.unitPrice.toString(),
          lineTotal: item.lineTotal.toString(),
          imageUrl: getAbsoluteImageUrl(item.productImage),
        })),
      });

      const result = await sendEmail({
        to: order.email,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
      });

      await prisma.emailNotification.update({
        where: { id: notification.id },
        data: {
          status: "SENT",
          messageId: result.messageId,
          sentAt: new Date(),
          error: null,
        },
      });

      console.info(
        `Order confirmation email sent for ${order.orderNumber}`,
      );
    } catch (emailError) {
      const errorMessage =
        emailError instanceof Error
          ? emailError.message
          : "Unknown email delivery error";

      await prisma.emailNotification.update({
        where: { id: notification.id },
        data: {
          status: "FAILED",
          error: errorMessage.slice(0, 5000),
        },
      });

      console.error(
        `Order confirmation email failed for ${order.orderNumber}:`,
        emailError,
      );
    }
  } catch (error) {
    // Email notification errors must not break payment processing.
    console.error("Order email notification service error:", error);
  } finally {
    if (pushPromise) {
      await pushPromise;
    }
  }
}
