
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCheckoutUser } from "@/lib/checkout-server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const user = await getCheckoutUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please sign in to view this order." },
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
        email: true,
        phone: true,
        status: true,
        paymentMethod: true,
        paymentStatus: true,
        currency: true,
        subtotal: true,
        discountAmount: true,
        shippingAmount: true,
        totalAmount: true,
        discountCode: true,
        shippingMethod: true,
        shippingFullName: true,
        shippingPhone: true,
        shippingAddressLine1: true,
        shippingAddressLine2: true,
        shippingLandmark: true,
        shippingCity: true,
        shippingState: true,
        shippingPostalCode: true,
        shippingCountry: true,
        customerNotes: true,
        createdAt: true,
        updatedAt: true,

        items: {
          select: {
            id: true,
            productSlug: true,
            productName: true,
            productSubtitle: true,
            productImage: true,
            selectedSize: true,
            sku: true,
            quantity: true,
            unitPrice: true,
            lineTotal: true,
          },
        },

        statusHistory: {
          orderBy: {
            createdAt: "asc",
          },
          select: {
            id: true,
            oldStatus: true,
            newStatus: true,
            note: true,
            createdAt: true,
          },
        },

        payments: {
          orderBy: {
            createdAt: "desc",
          },
          select: {
            id: true,
            provider: true,
            method: true,
            status: true,
            amount: true,
            currency: true,
            providerPaymentId: true,
            createdAt: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        ...order,
        subtotal: order.subtotal.toString(),
        discountAmount: order.discountAmount.toString(),
        shippingAmount: order.shippingAmount.toString(),
        totalAmount: order.totalAmount.toString(),

        items: order.items.map((item) => ({
          ...item,
          unitPrice: item.unitPrice.toString(),
          lineTotal: item.lineTotal.toString(),
        })),

        payments: order.payments.map((payment) => ({
          ...payment,
          amount: payment.amount.toString(),
        })),
      },
    });
  } catch (error) {
    console.error("Order details API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load order details." },
      { status: 500 }
    );
  }
}


export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const user = await getCheckoutUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please sign in to cancel this order." },
        { status: 401 }
      );
    }

    const { orderId } = await params;
    const body = await request.json().catch(() => ({}));

    if (body.action !== "CANCEL") {
      return NextResponse.json(
        { success: false, message: "Invalid order action." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: user.id,
      },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        shippingMethod: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    if (
      ["CANCELLED", "DELIVERED", "PICKED_UP"].includes(order.status)
    ) {
      return NextResponse.json(
        { success: false, message: "This order can no longer be cancelled." },
        { status: 400 }
      );
    }

    // Home delivery cannot be cancelled after shipment.
    if (
      order.shippingMethod !== "SELF_PICKUP" &&
      ["SHIPPED", "OUT_FOR_DELIVERY"].includes(order.status)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Home delivery orders cannot be cancelled after shipment.",
        },
        { status: 400 }
      );
    }

    const previousStatus = order.status;

    await prisma.$transaction(async (tx) => {
      const result = await tx.order.updateMany({
        where: {
          id: order.id,
          userId: user.id,
          status: previousStatus,
        },
        data: {
          status: "CANCELLED",
        },
      });

      if (result.count !== 1) {
        throw new Error("ORDER_STATUS_CHANGED");
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          oldStatus: previousStatus,
          newStatus: "CANCELLED",
          note: "Order cancelled by customer.",
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Your order has been cancelled successfully.",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "ORDER_STATUS_CHANGED"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "The order status has changed. Please refresh and try again.",
        },
        { status: 409 }
      );
    }

    console.error("Customer order cancellation error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to cancel this order." },
      { status: 500 }
    );
  }
}

