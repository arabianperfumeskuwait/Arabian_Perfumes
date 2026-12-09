
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import {
  getCheckoutUser,
  getRazorpayClient,
} from "@/lib/checkout-server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const user = await getCheckoutUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Please sign in to continue." },
        { status: 401 }
      );
    }

    const { orderId } = await params;

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: user.id,
      },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentStatus: true,
        paymentMethod: true,
        currency: true,
        totalAmount: true,
        razorpayOrderId: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Order not found." },
        { status: 404 }
      );
    }

    if (
      order.paymentMethod !== "RAZORPAY" ||
      order.status !== "PENDING" ||
      order.paymentStatus !== "PENDING"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "This order is not eligible for payment.",
        },
        { status: 409 }
      );
    }

    const amount = Math.round(Number(order.totalAmount) * 100);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return NextResponse.json(
        { success: false, error: "Invalid order amount." },
        { status: 400 }
      );
    }

    const { client, keyId } = getRazorpayClient();

    let razorpayOrderId = order.razorpayOrderId;

    // Reuse the original Razorpay order whenever it exists.
    // Otherwise, create and attach a Razorpay order to this order.
    if (!razorpayOrderId) {
      const razorpayOrder = await client.orders.create({
        amount,
        currency: order.currency,
        receipt: order.orderNumber,
        notes: {
          orderNumber: order.orderNumber,
          customerId: user.id,
          retryPayment: "true",
        },
      });

      razorpayOrderId = razorpayOrder.id;

      await prisma.$transaction([
        prisma.order.update({
          where: { id: order.id },
          data: { razorpayOrderId },
        }),
        prisma.payment.updateMany({
          where: {
            orderId: order.id,
            provider: "RAZORPAY",
            status: "PENDING",
          },
          data: { providerOrderId: razorpayOrderId },
        }),
      ]);
    }

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
      },
      razorpayOrderId,
      razorpayAmount: amount,
      razorpayCurrency: order.currency,
      razorpayKeyId: keyId,
    });
  } catch (error) {
    console.error("Retry payment initialization error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to initialize payment. Please try again.",
      },
      { status: 500 }
    );
  }
}
