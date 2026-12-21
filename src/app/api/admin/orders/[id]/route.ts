
import { NextResponse } from "next/server";
import { getOrderManagementAccess } from "@/lib/order-access";
import { prisma } from "@/lib/prisma";

export const instant = false;

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: Request,
  { params }: RouteContext,
) {
  const access = await getOrderManagementAccess();

  if (access.status === "unauthenticated") {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  if (access.status === "forbidden") {
    return NextResponse.json(
      { error: "You are not authorized to access orders." },
      { status: 403 },
    );
  }

  try {
    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            createdAt: true,
          },
        },
        items: {
          orderBy: { createdAt: "asc" },
        },
        payments: {
          select: {
            id: true,
            provider: true,
            method: true,
            status: true,
            amount: true,
            currency: true,
            providerOrderId: true,
            providerPaymentId: true,
            failureReason: true,
            createdAt: true,
            updatedAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
        statusHistory: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      order: {
        ...order,

        subtotal: order.subtotal.toNumber(),
        discountAmount: order.discountAmount.toNumber(),
        shippingAmount: order.shippingAmount.toNumber(),
        totalAmount: order.totalAmount.toNumber(),

        items: order.items.map((item) => ({
          ...item,
          unitPrice: item.unitPrice.toNumber(),
          lineTotal: item.lineTotal.toNumber(),
        })),

        payments: order.payments.map((payment) => ({
          ...payment,
          amount: payment.amount.toNumber(),
          createdAt: payment.createdAt.toISOString(),
          updatedAt: payment.updatedAt.toISOString(),
        })),

        statusHistory: order.statusHistory.map((history) => ({
          ...history,
          createdAt: history.createdAt.toISOString(),
        })),

        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),

        user: {
          ...order.user,
          createdAt: order.user.createdAt.toISOString(),
        },
      },
    });
  } catch (error) {
    console.error("Admin order details failed:", error);

    return NextResponse.json(
      { error: "Unable to load order details." },
      { status: 500 },
    );
  }
}

const DELIVERY_STATUS_FLOW = [
  "CONFIRMED",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await getOrderManagementAccess();

  if (access.status === "unauthenticated") {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  if (access.status === "forbidden") {
    return NextResponse.json(
      { error: "You are not authorized to update orders." },
      { status: 403 },
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const newStatus = body.status;

    if (
      typeof newStatus !== "string" ||
      !DELIVERY_STATUS_FLOW.includes(
        newStatus as (typeof DELIVERY_STATUS_FLOW)[number],
      )
    ) {
      return NextResponse.json(
        { error: "Invalid delivery status." },
        { status: 400 },
      );
    }

    const actorEmail = access.session?.user?.email ?? "Unknown";

    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id },
        select: {
          id: true,
          status: true,
          paymentStatus: true,
          paymentMethod: true,
        },
      });

      if (!order) {
        return {
          error: "Order not found.",
          status: 404,
        };
      }

      if (
        order.paymentStatus !== "PAID" &&
        order.paymentMethod !== "COD"
      ) {
        return {
          error: "Only paid or Cash on Delivery orders can be processed.",
          status: 400,
        };
      }

      if (order.status === "PAYMENT_FAILED") {
        return {
          error: "Failed-payment orders cannot be updated for delivery.",
          status: 400,
        };
      }

      if (order.status === newStatus) {
        return {
          success: true,
          message: "Order already has this status.",
          order: {
            id: order.id,
            status: order.status,
          },
        };
      }

      const currentIndex = DELIVERY_STATUS_FLOW.indexOf(
        order.status as (typeof DELIVERY_STATUS_FLOW)[number],
      );

      const newIndex = DELIVERY_STATUS_FLOW.indexOf(
        newStatus as (typeof DELIVERY_STATUS_FLOW)[number],
      );

      if (currentIndex === -1) {
        return {
          error: "This order cannot enter the delivery workflow from its current status.",
          status: 400,
        };
      }

      if (newIndex < currentIndex) {
        return {
          error: "Delivery status cannot move backwards.",
          status: 400,
        };
      }

      if (newIndex !== currentIndex + 1) {
        return {
          error: "Please update the next delivery status in sequence.",
          status: 400,
        };
      }

      // Conditional update prevents concurrent status changes
      // from overwriting one another.
      const updateResult = await tx.order.updateMany({
        where: {
          id,
          status: order.status,
        },
        data: {
          status: newStatus,
        },
      });

      if (updateResult.count !== 1) {
        throw new Error("Order status changed concurrently. Please refresh.");
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          oldStatus: order.status,
          newStatus,
          note: `Delivery status updated to ${newStatus.replaceAll("_", " ")}.`,
          changedBy: actorEmail,
        },
      });

      return {
        success: true,
        message: "Delivery status updated successfully.",
        order: {
          id,
          status: newStatus,
        },
      };
    });

    if ("error" in result) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status },
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Admin order status update failed:", error);

    return NextResponse.json(
      { error: "Unable to update delivery status." },
      { status: 500 },
    );
  }
}
