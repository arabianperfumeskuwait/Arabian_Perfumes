
import { NextResponse } from "next/server";
import { getOrderManagementAccess } from "@/lib/order-access";
import { prisma } from "@/lib/prisma";

export const instant = false;

export async function GET(request: Request) {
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
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim();
    const status = searchParams.get("status");
    const paymentStatus = searchParams.get("paymentStatus");

    const page = Math.max(
      1,
      Number.parseInt(searchParams.get("page") ?? "1", 10) || 1,
    );

    const pageSize = Math.min(
      50,
      Math.max(
        1,
        Number.parseInt(searchParams.get("pageSize") ?? "20", 10) || 20,
      ),
    );

    const allowedStatuses = [
      "PENDING",
      "CONFIRMED",
      "PAYMENT_FAILED",
      "PROCESSING",
      "PACKED",
      "SHIPPED",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
    ];

    const allowedPaymentStatuses = [
      "PENDING",
      "PAID",
      "FAILED",
    ];

    if (status && status !== "all" && !allowedStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid order status filter." },
        { status: 400 },
      );
    }

    if (
      paymentStatus &&
      paymentStatus !== "all" &&
      !allowedPaymentStatuses.includes(paymentStatus)
    ) {
      return NextResponse.json(
        { error: "Invalid payment status filter." },
        { status: 400 },
      );
    }

    const where = {
      ...(status && status !== "all" ? { status } : {}),
      ...(paymentStatus && paymentStatus !== "all"
        ? { paymentStatus }
        : {}),
      ...(search
        ? {
            OR: [
              {
                orderNumber: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
              {
                email: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
              {
                phone: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
              {
                shippingFullName: {
                  contains: search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
    };

    const [orders, total, statusCounts, paymentCounts] =
      await Promise.all([
        prisma.order.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
            items: {
              orderBy: {
                createdAt: "asc",
              },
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
              orderBy: {
                createdAt: "desc",
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),

        prisma.order.count({ where }),

        prisma.order.groupBy({
          by: ["status"],
          _count: {
            _all: true,
          },
        }),

        prisma.order.groupBy({
          by: ["paymentStatus"],
          _count: {
            _all: true,
          },
        }),
      ]);

    return NextResponse.json({
      orders: orders.map((order) => ({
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

        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
      })),

      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },

      summary: {
        ordersByStatus: Object.fromEntries(
          statusCounts.map((item) => [
            item.status,
            item._count._all,
          ]),
        ),

        ordersByPaymentStatus: Object.fromEntries(
          paymentCounts.map((item) => [
            item.paymentStatus,
            item._count._all,
          ]),
        ),
      },
    });
  } catch (error) {
    console.error("Admin order listing failed:", error);

    return NextResponse.json(
      { error: "Unable to load orders." },
      { status: 500 },
    );
  }
}
