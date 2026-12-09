
import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendOrderConfirmationEmail } from "@/lib/order-email-notifications";

function verifyWebhookSignature(
  rawBody: string,
  receivedSignature: string,
  secret: string,
): boolean {
  if (!/^[a-f0-9]+$/i.test(receivedSignature)) return false;

  const expected = createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  if (expected.length !== receivedSignature.length) return false;

  return timingSafeEqual(
    Buffer.from(expected, "hex"),
    Buffer.from(receivedSignature, "hex"),
  );
}

export async function POST(request: Request) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = request.headers.get("x-razorpay-signature");

    if (!secret || !signature) {
      return NextResponse.json(
        { error: "Webhook configuration is missing." },
        { status: 400 },
      );
    }

    const rawBody = await request.text();

    if (!verifyWebhookSignature(rawBody, signature, secret)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 400 },
      );
    }

    const event = JSON.parse(rawBody);
    const payment = event?.payload?.payment?.entity;

    if (!payment?.order_id || !payment?.id) {
      return NextResponse.json({ received: true });
    }

    if (event?.event === "payment.failed") {
      const failedOrder = await prisma.order.findFirst({
        where: {
          razorpayOrderId: payment.order_id,
          paymentMethod: "RAZORPAY",
        },
      });

      if (!failedOrder) {
        return NextResponse.json({ received: true });
      }

      await prisma.$transaction(async (tx) => {
        const latestOrder = await tx.order.findUnique({
          where: { id: failedOrder.id },
          select: { paymentStatus: true, status: true },
        });

        if (!latestOrder || latestOrder.paymentStatus === "PAID") {
          return;
        }



        await tx.order.update({
          where: { id: failedOrder.id },
          data: {
            status: latestOrder.status,
            paymentStatus: "PENDING",
            payments: {
              updateMany: {
                where: {
                  orderId: failedOrder.id,
                  providerOrderId: payment.order_id,
                },
                data: {
                  status: "FAILED",
                  failureReason:
                    payment.error_description ??
                    payment.error_reason ??
                    "Payment failed.",
                  metadata: {
                    source: "razorpay_webhook",
                    paymentId: payment.id,
                    errorCode: payment.error_code ?? null,
                    errorDescription: payment.error_description ?? null,
                  },
                },
              },
            },
            statusHistory: {
              create: {
                oldStatus: latestOrder.status,
                newStatus: latestOrder.status,
                note: "Razorpay reported payment failure.",
                changedBy: "RAZORPAY_WEBHOOK",
              },
            },
          },
        });
      });

      return NextResponse.json({ received: true });
    }

    if (!["payment.captured", "order.paid"].includes(event?.event)) {
      return NextResponse.json({ received: true });
    }

    if (payment.currency !== "INR" || payment.status !== "captured") {
      return NextResponse.json({ received: true });
    }

    const order = await prisma.order.findFirst({
      where: {
        razorpayOrderId: payment.order_id,
        paymentMethod: "RAZORPAY",
      },
    });

    if (!order) {
      console.error("Razorpay webhook: matching order not found.");
      return NextResponse.json({ received: true });
    }

    if (payment.amount !== Math.round(Number(order.totalAmount) * 100)) {
      console.error("Razorpay webhook: payment amount mismatch.");
      return NextResponse.json({ received: true });
    }

    await prisma.$transaction(async (tx) => {
      const latest = await tx.order.findUnique({
        where: { id: order.id },
        select: { paymentStatus: true, status: true },
      });

      if (!latest || latest.paymentStatus === "PAID") return;

      await tx.order.update({
        where: { id: order.id },
        data: {
          status: "CONFIRMED",
          paymentStatus: "PAID",
          razorpayPaymentId: payment.id,
          payments: {
            updateMany: {
              where: {
                orderId: order.id,
                providerOrderId: payment.order_id,
              },
              data: {
                status: "PAID",
                providerPaymentId: payment.id,
                metadata: {
                  method: payment.method ?? null,
                  amount: payment.amount,
                  currency: payment.currency,
                  captured: payment.captured ?? true,
                  source: "razorpay_webhook",
                },
              },
            },
          },
          statusHistory: {
            create: {
              oldStatus: latest.status,
              newStatus: "CONFIRMED",
              note: "Payment confirmed by Razorpay webhook.",
              changedBy: "RAZORPAY_WEBHOOK",
            },
          },
        },
      });

      await tx.couponRedemption.updateMany({
        where: {
          orderId: order.id,
          status: "RESERVED",
        },
        data: {
          status: "REDEEMED",
          redeemedAt: new Date(),
        },
      });
    });

    await sendOrderConfirmationEmail(order.id);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);

    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 },
    );
  }
}
