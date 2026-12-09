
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
