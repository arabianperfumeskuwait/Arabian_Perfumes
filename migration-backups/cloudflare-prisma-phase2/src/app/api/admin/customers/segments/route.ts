
import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const instant = false;

const QUALIFYING_ORDER_STATUSES = [
  "CONFIRMED",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;

export async function GET() {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  if (access.status === "forbidden") {
    return NextResponse.json(
      { error: "You are not authorized to access customer segments." },
      { status: 403 },
    );
  }

  try {
    const customers = await prisma.user.findMany({
      where: {
        orders: {
          some: {
            paymentStatus: "PAID",
            status: {
              in: [...QUALIFYING_ORDER_STATUSES],
            },
          },
        },
      },
      select: {
        id: true,
        name: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        createdAt: true,
        orders: {
          where: {
            paymentStatus: "PAID",
            status: {
              in: [...QUALIFYING_ORDER_STATUSES],
            },
          },
          select: {
            id: true,
            orderNumber: true,
            status: true,
            totalAmount: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    const rankedCustomers = customers
      .map((customer) => {
        const totalOrders = customer.orders.length;

        const totalSpent = customer.orders.reduce(
          (total, order) => total + order.totalAmount.toNumber(),
          0,
        );

        const fullName =
          [customer.firstName, customer.lastName]
            .filter(Boolean)
            .join(" ") ||
          customer.name ||
          "Unnamed Customer";

        return {
          id: customer.id,
          name: fullName,
          email: customer.email,
          phone: customer.phone,
          registeredAt: customer.createdAt.toISOString(),
          totalOrders,
          totalSpent,
          lastOrderAt:
            customer.orders[0]?.createdAt.toISOString() ?? null,
          orders: customer.orders.map((order) => ({
            id: order.id,
            orderNumber: order.orderNumber,
            status: order.status,
            totalAmount: order.totalAmount.toNumber(),
            createdAt: order.createdAt.toISOString(),
          })),
        };
      })
      .sort((a, b) => {
        // Lowest order count first.
        if (a.totalOrders !== b.totalOrders) {
          return a.totalOrders - b.totalOrders;
        }

        // Stable ordering when customers have the same count.
        const nameComparison = a.name.localeCompare(b.name);
        return nameComparison || a.id.localeCompare(b.id);
      });

    const splitIndex = Math.floor(rankedCustomers.length / 2);

    const lowerOrders = rankedCustomers.slice(0, splitIndex);
    const higherOrders = rankedCustomers.slice(splitIndex);

    return NextResponse.json({
      summary: {
        totalCustomers: rankedCustomers.length,
        lowerOrdersCustomers: lowerOrders.length,
        higherOrdersCustomers: higherOrders.length,
        totalQualifyingOrders: rankedCustomers.reduce(
          (total, customer) => total + customer.totalOrders,
          0,
        ),
        splitMethod: "50/50 customer count, ranked by qualifying order count",
        qualifyingPaymentStatus: "PAID",
        qualifyingOrderStatuses: QUALIFYING_ORDER_STATUSES,
      },
      segments: {
        lowerOrders: {
          title: "Lower Orders Processed",
          customers: lowerOrders,
        },
        higherOrders: {
          title: "Higher Orders Processed",
          customers: higherOrders,
        },
      },
    });
  } catch (error) {
    console.error("Customer segmentation failed:", error);

    return NextResponse.json(
      { error: "Unable to calculate customer segments." },
      { status: 500 },
    );
  }
}
