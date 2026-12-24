
import {
  createHash,
  createHmac,
  timingSafeEqual,
} from "node:crypto";

import { NextResponse } from "next/server";
import { sendOrderConfirmationEmail } from "@/lib/order-email-notifications";
import { prisma } from "@/lib/prisma";
import { getCheckoutUser, getRazorpayClient } from "@/lib/checkout-server";

function safeCompareHex(expected: string, received: string): boolean {
  if (
    !/^[a-f0-9]{64}$/i.test(expected) ||
    !/^[a-f0-9]{64}$/i.test(received)
  ) {
    return false;
  }

  return timingSafeEqual(
    Buffer.from(expected, "hex"),
    Buffer.from(received, "hex"),
  );
}

export async function POST(request: Request) {
  try {
    const user = await getCheckoutUser();
    const body = await request.json();

    const razorpayOrderId = body?.razorpay_order_id;
    const razorpayPaymentId = body?.razorpay_payment_id;
    const razorpaySignature = body?.razorpay_signature;
    const guestAccessToken = body?.guestAccessToken;

    if (
      typeof razorpayOrderId !== "string" ||
      typeof razorpayPaymentId !== "string" ||
      typeof razorpaySignature !== "string"
    ) {
      return NextResponse.json(
        { error: "Payment verification details are incomplete." },
        { status: 400 },
      );
    }

    // Find the Razorpay order first, then independently authorize
    // either its registered customer or its guest access token.
    const order = await prisma.order.findFirst({
      where: {
        razorpayOrderId,
        paymentMethod: "RAZORPAY",
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found." },
        { status: 404 },
      );
    }

    if (order.userId !== null) {
      if (!user || user.id !== order.userId) {
        return NextResponse.json(
          { error: "You are not authorized to verify this order." },
          { status: 403 },
        );
      }
    } else {
      if (
        typeof guestAccessToken !== "string" ||
        guestAccessToken.length < 32 ||
        !order.guestAccessTokenHash
      ) {
        return NextResponse.json(
          { error: "Guest order authorization is invalid." },
          { status: 403 },
        );
      }

      const receivedTokenHash = createHash("sha256")
        .update(guestAccessToken)
        .digest("hex");

      if (!safeCompareHex(order.guestAccessTokenHash, receivedTokenHash)) {
        return NextResponse.json(
          { error: "Guest order authorization is invalid." },
          { status: 403 },
        );
      }
    }

    if (order.paymentStatus === "PAID") {
      await sendOrderConfirmationEmail(order.id);

      return NextResponse.json({
        success: true,
        orderNumber: order.orderNumber,
        paymentStatus: "PAID",
      });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      throw new Error("Razorpay secret is not configured.");
    }

    const expectedSignature = createHmac("sha256", secret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    if (!safeCompareHex(expectedSignature, razorpaySignature)) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 },
      );
    }

    const { client } = getRazorpayClient();
    const payment = await client.payments.fetch(razorpayPaymentId);

    if (
      payment.order_id !== razorpayOrderId ||
      payment.currency !== "INR" ||
      payment.amount !== Math.round(Number(order.totalAmount) * 100) ||
      !["authorized", "captured"].includes(payment.status)
    ) {
      return NextResponse.json(
        { error: "The payment details do not match this order." },
        { status: 400 },
      );
    }

    if (payment.status !== "captured") {
      return NextResponse.json(
        {
          error:
            "Payment is authorised but not yet captured. Please wait for confirmation.",
          paymentStatus: payment.status,
        },
        { status: 409 },
      );
    }

    await prisma.$transaction(async (tx) => {
      const latest = await tx.order.findUnique({
        where: { id: order.id },
        select: { paymentStatus: true, status: true },
      });

      if (!latest || latest.paymentStatus === "PAID") {
        return;
      }

      await tx.order.update({
        where: { id: order.id },
        data: {
          status: "CONFIRMED",
          paymentStatus: "PAID",
          razorpayPaymentId,
          payments: {
            updateMany: {
              where: {
                orderId: order.id,
                providerOrderId: razorpayOrderId,
              },
              data: {
                status: "PAID",
                providerPaymentId: razorpayPaymentId,
                providerSignature: razorpaySignature,
                metadata: {
                  method: payment.method,
                  captured: payment.captured,
                  amount: payment.amount,
                  currency: payment.currency,
                },
              },
            },
          },
          statusHistory: {
            create: {
              oldStatus: latest.status,
              newStatus: "CONFIRMED",
              note: "Razorpay payment successfully verified and captured.",
              changedBy: user?.email ?? order.email,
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

    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
      paymentStatus: "PAID",
    });
  } catch (error) {
    console.error("Razorpay verification error:", error);

    return NextResponse.json(
      {
        error:
          "Unable to verify payment. Please contact support if money was deducted.",
      },
      { status: 500 },
    );
  }
}
