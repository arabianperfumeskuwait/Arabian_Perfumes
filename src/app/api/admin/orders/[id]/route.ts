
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
          createdAt: order.user?.createdAt?.toISOString() ?? null,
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

const PICKUP_STATUS_FLOW = [
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_PICKUP",
  "PICKED_UP",
] as const;

const TERMINAL_STATUSES = ["DELIVERED", "PICKED_UP", "CANCELLED"] as const;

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
    const newStatus = body?.status;

    if (typeof newStatus !== "string") {
      return NextResponse.json(
        { error: "Invalid order status." },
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
          fulfilmentMethod: true,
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
          error: "Failed-payment orders cannot be updated.",
          status: 400,
        };
      }

      const isPickup = order.fulfilmentMethod === "SELF_PICKUP";

      const statusFlow = isPickup
        ? PICKUP_STATUS_FLOW
        : DELIVERY_STATUS_FLOW;

      const allowedStatuses: readonly string[] = [
        ...statusFlow,
        "CANCELLED",
      ];

      if (!allowedStatuses.includes(newStatus)) {
        return {
          error: isPickup
            ? "Invalid self-pickup status."
            : "Invalid delivery status.",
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

      if (
        (TERMINAL_STATUSES as readonly string[]).includes(order.status)
      ) {
        return {
          error: "This order has already reached a final status.",
          status: 400,
        };
      }

      if (
        newStatus === "CANCELLED" &&
        order.fulfilmentMethod === "DELIVERY" &&
        ["SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"].includes(order.status)
      ) {
        return {
          error: "Orders cannot be cancelled after shipment.",
          status: 400,
        };
      }

      // Cancellation is allowed from any non-terminal status.
      if (newStatus !== "CANCELLED") {
        const currentIndex = (
          statusFlow as readonly string[]
        ).indexOf(order.status);

        const newIndex = (
          statusFlow as readonly string[]
        ).indexOf(newStatus);

        if (currentIndex === -1) {
          return {
            error: "This order cannot enter the selected workflow from its current status.",
            status: 400,
          };
        }

        if (newIndex !== currentIndex + 1) {
          return {
            error:
              newIndex < currentIndex
                ? "Order status cannot move backwards."
                : "Please update the next order status in sequence.",
            status: 400,
          };
        }
      }

      // Conditional update prevents concurrent status changes.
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
        throw new Error(
          "Order status changed concurrently. Please refresh.",
        );
      }

      const formattedStatus = newStatus.replaceAll("_", " ");

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          oldStatus: order.status,
          newStatus,
          note: isPickup
            ? `Self-pickup status updated to ${formattedStatus}.`
            : `Delivery status updated to ${formattedStatus}.`,
          changedBy: actorEmail,
        },
      });

      return {
        success: true,
        message: isPickup
          ? "Self-pickup status updated successfully."
          : "Delivery status updated successfully.",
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
    console.error("Order status update failed:", error);

    return NextResponse.json(
      { error: "Unable to update order status." },
      { status: 500 },
    );
  }
}
