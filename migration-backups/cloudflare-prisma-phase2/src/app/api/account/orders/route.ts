
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCheckoutUser } from "@/lib/checkout-server";

export async function GET() {
  await connection();
  
  try {
    const user = await getCheckoutUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please sign in to view your orders." },
        { status: 401 },
      );
    }

    const orders = await prisma.order.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentStatus: true,
        paymentMethod: true,
        currency: true,
        subtotal: true,
        discountAmount: true,
        shippingAmount: true,
        totalAmount: true,
        createdAt: true,
        items: {
          select: {
            id: true,
            productSlug: true,
            productName: true,
            productSubtitle: true,
            productImage: true,
            selectedSize: true,
            quantity: true,
            unitPrice: true,
            lineTotal: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      orders: orders.map((order) => ({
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
      })),
    });
  } catch (error) {
    console.error("Customer order history error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load your orders." },
      { status: 500 },
    );
  }
}
