
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  CheckCircle2,
  Package,
  MapPin,
  CreditCard,
  ArrowRight,
} from "lucide-react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getCheckoutUser } from "@/lib/checkout-server";
import { prisma } from "@/lib/prisma";
import PurchaseAnalytics from "@/components/PurchaseAnalytics";

export const instant = false;

type PageProps = {
  params: Promise<{
    orderNumber: string;
  }>;
};

function formatPrice(value: { toString(): string }, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value.toString()));
}

export default async function OrderConfirmationPage({
  params,
}: PageProps) {
  const user = await getCheckoutUser();

  if (!user) {
    redirect("/");
  }

  const { orderNumber } = await params;

  const order = await prisma.order.findFirst({
    where: {
      orderNumber,
      userId: user.id,
    },
    include: {
      items: {
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const isPaid = order.paymentStatus === "PAID";
  const isCOD = order.paymentMethod === "COD";

  const paymentLabel = isCOD
    ? "Cash on Delivery"
    : "Razorpay Online Payment";

  const statusLabel = isPaid
    ? "Payment Successful"
    : isCOD
      ? "Order Confirmed"
      : order.paymentStatus === "FAILED"
        ? "Payment Failed"
        : "Payment Pending";

  const analyticsItems = order.items.map((item) => ({
    item_id: item.productSlug,
    item_name: item.productName,
    item_brand: "ARABIAN PERFUMES",
    item_category: item.productSubtitle || "Fragrance",
    item_variant: item.selectedSize,
    price: Number(item.unitPrice),
    quantity: item.quantity,
  }));

  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#171614]">
      <PurchaseAnalytics
        orderNumber={order.orderNumber}
        paymentStatus={order.paymentStatus}
        paymentMethod={order.paymentMethod}
        currency={order.currency}
        value={Number(order.totalAmount)}
        shipping={Number(order.shippingAmount)}
        discount={Number(order.discountAmount)}
        items={analyticsItems}
      />
      <Header />

      <section className="border-b border-[#ded9d0]">
        <div className="container-luxury px-5 py-10 md:py-14">
          <p className="mb-3 text-[9px] uppercase tracking-[0.3em] text-[#9a8259]">
            ARABIAN PERFUMES
          </p>

          <h1 className="heading-serif text-4xl md:text-5xl">
            Order Confirmation
          </h1>

          <p className="mt-3 text-xs tracking-wide text-[#77736b]">
            Thank you for choosing ARABIAN PERFUMES.
          </p>
        </div>
      </section>

      <section className="container-luxury px-5 py-12 md:py-16">
        <div className="mx-auto max-w-3xl">
          <div className="border border-[#ded9d0] bg-[#f3f0e9] px-6 py-10 text-center sm:px-10">
            <CheckCircle2
              size={48}
              strokeWidth={1.2}
              className="mx-auto mb-5 text-[#9a8259]"
            />

            <p className="mb-3 text-[9px] uppercase tracking-[0.25em] text-[#9a8259]">
              {isPaid || isCOD ? "Thank You" : "Order Received"}
            </p>

            <h2 className="heading-serif text-3xl md:text-4xl">
              {isPaid
                ? "Your payment is successful"
                : isCOD
                  ? "Your order is confirmed"
                  : "Your order has been received"}
            </h2>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#77736b]">
              {isPaid
                ? "Your fragrance order is confirmed. We look forward to delivering your selection."
                : isCOD
                  ? "Your order has been placed successfully. Please keep the payment ready when your order is delivered."
                  : order.paymentStatus === "FAILED"
                    ? "Your order is recorded, but payment has not been completed. Please contact support before attempting another payment."
                    : "Your order has been recorded. Payment confirmation is still pending. Please do not make another payment until its status is checked."}
            </p>

            <div className="mt-8 border-t border-[#ded9d0] pt-6">
              <p className="text-[9px] uppercase tracking-[0.2em] text-[#77736b]">
                Order Number
              </p>

              <p className="mt-2 text-lg font-medium tracking-wider">
                {order.orderNumber}
              </p>

              <p className="mt-4 text-xs text-[#77736b]">
                Placed on{" "}
                {new Intl.DateTimeFormat("en-IN", {
                  dateStyle: "long",
                  timeStyle: "short",
                  timeZone: "Asia/Kolkata",
                }).format(order.createdAt)}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="border border-[#ded9d0] p-6">
              <div className="mb-4 flex items-center gap-3">
                <Package size={18} className="text-[#9a8259]" />
                <h3 className="heading-serif text-xl">
                  Order Status
                </h3>
              </div>

              <p className="text-sm font-medium">
                {order.status.replaceAll("_", " ")}
              </p>

              <p className="mt-2 text-xs text-[#77736b]">
                {statusLabel}
              </p>
            </div>

            <div className="border border-[#ded9d0] p-6">
              <div className="mb-4 flex items-center gap-3">
                <CreditCard size={18} className="text-[#9a8259]" />
                <h3 className="heading-serif text-xl">
                  Payment Details
                </h3>
              </div>

              <p className="text-sm font-medium">
                {paymentLabel}
              </p>

              <p className="mt-2 text-xs text-[#77736b]">
                Payment status: {order.paymentStatus}
              </p>
            </div>
          </div>

          <div className="mt-8 border border-[#ded9d0] p-6 sm:p-8">
            <h3 className="heading-serif mb-6 text-2xl">
              Your Fragrance Selection
            </h3>

            <div className="divide-y divide-[#ded9d0]">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 py-5 first:pt-0 last:pb-0"
                >
                  <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#e9e5dc]">
                    {item.productImage ? (
                      <Image
                        width={800}
                      height={1000}
                      unoptimized

                        src={item.productImage}
                        alt={item.productName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Package
                          size={24}
                          className="text-[#9a8259]"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-center">
                    <p className="text-[9px] uppercase tracking-widest text-[#9a8259]">
                      {item.productSubtitle || "ARABIAN PERFUMES"}
                    </p>

                    <h4 className="heading-serif mt-1 text-lg">
                      {item.productName}
                    </h4>

                    <p className="mt-2 text-xs text-[#77736b]">
                      Size: {item.selectedSize}
                    </p>

                    <p className="mt-1 text-xs text-[#77736b]">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <div className="flex items-center text-sm">
                    {formatPrice(item.lineTotal, order.currency)}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 space-y-4 border-t border-[#ded9d0] pt-6">
              <div className="flex justify-between text-sm">
                <span className="text-[#77736b]">Subtotal</span>
                <span>
                  {formatPrice(order.subtotal, order.currency)}
                </span>
              </div>

              {Number(order.discountAmount) > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-[#77736b]">Discount</span>
                  <span>
                    -{formatPrice(order.discountAmount, order.currency)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-sm">
                <span className="text-[#77736b]">Shipping</span>
                <span>
                  {formatPrice(order.shippingAmount, order.currency)}
                </span>
              </div>

              <div className="flex justify-between border-t border-[#ded9d0] pt-5">
                <span className="text-xs font-medium uppercase tracking-widest">
                  Total
                </span>
                <span className="text-xl text-[#9a8259]">
                  {formatPrice(order.totalAmount, order.currency)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 border border-[#ded9d0] p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <MapPin size={18} className="text-[#9a8259]" />
              <h3 className="heading-serif text-2xl">
                Delivery Address
              </h3>
            </div>

            <p className="text-sm font-medium">
              {order.shippingFullName}
            </p>

            <p className="mt-2 text-sm leading-7 text-[#77736b]">
              {order.shippingAddressLine1}
              {order.shippingAddressLine2 &&
                `, ${order.shippingAddressLine2}`}
              {order.shippingLandmark &&
                `, ${order.shippingLandmark}`}
              <br />
              {order.shippingCity}, {order.shippingState} -{" "}
              {order.shippingPostalCode}
              <br />
              {order.shippingCountry}
              <br />
              Phone: {order.shippingPhone}
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/#collections"
              className="flex flex-1 items-center justify-center gap-3 bg-[#b59a69] px-7 py-5 text-[10px] uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#6a5229]"
            >
              Continue Shopping
              <ArrowRight size={14} />
            </Link>

            <Link
              href="/"
              className="flex flex-1 items-center justify-center border border-[#ded9d0] px-7 py-5 text-[10px] uppercase tracking-[0.16em] transition-colors hover:border-[#9a8259]"
            >
              Return Home
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
