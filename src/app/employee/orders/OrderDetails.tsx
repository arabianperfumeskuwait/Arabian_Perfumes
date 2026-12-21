
"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type OrderDetailsData = {
  id: string;
  orderNumber: string;
  email: string;
  phone: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  currency: string;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  totalAmount: number;
  discountCode: string | null;
  shippingMethod: string;
  shippingFullName: string;
  shippingPhone: string;
  shippingAddressLine1: string;
  shippingAddressLine2: string | null;
  shippingLandmark: string | null;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  customerNotes: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string | null;
    firstName: string | null;
    lastName: string | null;
    email: string | null;
    phone: string | null;
    createdAt: string;
  };
  items: {
    id: string;
    productSlug: string;
    productName: string;
    productSubtitle: string | null;
    productImage: string | null;
    selectedSize: string;
    sku: string | null;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  payments: {
    id: string;
    provider: string;
    method: string;
    status: string;
    amount: number;
    currency: string;
    providerOrderId: string | null;
    providerPaymentId: string | null;
    failureReason: string | null;
    createdAt: string;
  }[];
  statusHistory: {
    id: string;
    oldStatus: string | null;
    newStatus: string;
    note: string | null;
    changedBy: string | null;
    createdAt: string;
  }[];
};

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));

function StatusBadge({ value }: { value: string }) {
  const styles: Record<string, string> = {
    PAID: "bg-green-50 text-green-700",
    CONFIRMED: "bg-green-50 text-green-700",
    PENDING: "bg-amber-50 text-amber-700",
    FAILED: "bg-red-50 text-red-700",
    PAYMENT_FAILED: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex px-3 py-1 text-[10px] uppercase tracking-wider ${
        styles[value] ?? "bg-gray-100 text-gray-700"
      }`}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border border-[#ded8cd] bg-white">
      <div className="border-b border-[#ded8cd] px-5 py-4">
        <h2 className="font-serif text-xl">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export default function OrderDetails({
  orderId,
}: {
  orderId: string;
}) {
  const [order, setOrder] = useState<OrderDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/employee/orders/${encodeURIComponent(orderId)}`,
        { cache: "no-store" },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load order.");
      }

      setOrder(result.order);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load order details.",
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOrder();
  }, [loadOrder]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f7f5f0] p-10">
        <p className="text-center text-sm text-[#77736c]">
          Loading order details...
        </p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-[#f7f5f0] p-10">
        <div className="mx-auto max-w-3xl border border-red-200 bg-white p-8">
          <p className="text-sm text-red-700">
            {error || "Order not found."}
          </p>
          <Link
            href="/taher/orders"
            className="mt-5 inline-block text-xs uppercase tracking-widest underline"
          >
            ← Back to Orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f5f0] px-5 py-10 text-[#171614] md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 border-b border-[#d8d1c4] pb-7">
          <Link
            href="/taher/orders"
            className="mb-5 inline-block text-xs uppercase tracking-widest text-[#77736c] hover:text-[#a58a5d]"
          >
            ← Back to Orders
          </Link>

          <p className="mb-2 text-xs uppercase tracking-[0.35em] text-[#a58a5d]">
            Arabian Perfumes Administration
          </p>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-serif text-3xl md:text-4xl">
                Order Details
              </h1>
              <p className="mt-2 text-sm text-[#77736c]">
                {order.orderNumber}
              </p>
            </div>

            <button
              onClick={() => void loadOrder()}
              className="border border-[#171614] px-5 py-3 text-xs uppercase tracking-widest transition hover:bg-[#171614] hover:text-white"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="border border-[#ded8cd] bg-white p-5">
            <p className="text-xs uppercase tracking-wider text-[#77736c]">
              Order Status
            </p>
            <div className="mt-3">
              <StatusBadge value={order.status} />
            </div>
          </div>

          <div className="border border-[#ded8cd] bg-white p-5">
            <p className="text-xs uppercase tracking-wider text-[#77736c]">
              Payment Status
            </p>
            <div className="mt-3">
              <StatusBadge value={order.paymentStatus} />
            </div>
          </div>

          <div className="border border-[#ded8cd] bg-white p-5">
            <p className="text-xs uppercase tracking-wider text-[#77736c]">
              Order Total
            </p>
            <p className="mt-2 font-serif text-2xl">
              {money(order.totalAmount, order.currency)}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <DetailSection title="Purchased Products">
              <div className="space-y-5">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 border-b border-[#eee9e0] pb-5 last:border-0 last:pb-0"
                  >
                    {item.productImage && (
                      <Image
                        width={800}
                      height={1000}
                      unoptimized

                        src={item.productImage}
                        alt={item.productName}
                        className="h-24 w-20 bg-[#f7f5f0] object-cover"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif text-lg">
                        {item.productName}
                      </h3>

                      {item.productSubtitle && (
                        <p className="mt-1 text-xs text-[#77736c]">
                          {item.productSubtitle}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-[#77736c]">
                        Size: {item.selectedSize}
                      </p>

                      <p className="mt-1 text-xs text-[#77736c]">
                        Quantity: {item.quantity}
                      </p>

                      <p className="mt-3 text-sm font-medium">
                        {money(item.lineTotal, order.currency)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-3 border-t border-[#ded8cd] pt-5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#77736c]">Subtotal</span>
                  <span>{money(order.subtotal, order.currency)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-[#77736c]">Discount</span>
                  <span>
                    -{money(order.discountAmount, order.currency)}
                  </span>
                </div>

                {order.discountCode && (
                  <p className="text-xs text-[#77736c]">
                    Coupon: {order.discountCode}
                  </p>
                )}

                <div className="flex justify-between">
                  <span className="text-[#77736c]">Shipping</span>
                  <span>
                    {money(order.shippingAmount, order.currency)}
                  </span>
                </div>

                <div className="flex justify-between border-t border-[#ded8cd] pt-4 font-medium">
                  <span>Grand Total</span>
                  <span className="font-serif text-xl">
                    {money(order.totalAmount, order.currency)}
                  </span>
                </div>
              </div>
            </DetailSection>

            <DetailSection title="Payment Information">
              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="whitespace-nowrap text-[#77736c]">Payment Method</span>
                    <span className="inline-flex items-center justify-end gap-2 w-full">
                      {order.paymentMethod === "RAZORPAY" && (
                        <Image
                          width={100}
                      height={20}

                          src="/images/razorpay-logo.png"
                          alt="Razorpay"
                          className="h-4 w-auto object-contain"
                        />
                      )}

                      <span
                        className={
                          order.paymentMethod === "RAZORPAY"
                            ? "text-[#2457a7]"
                            : order.paymentMethod === "COD"
                              ? "text-[#426b4d]"
                              : "text-gray-600"
                        }
                      >
                        {order.paymentMethod}
                      </span>
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-[#77736c]">Payment Status</span>
                  <StatusBadge value={order.paymentStatus} />
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-[#77736c]">Razorpay Order ID</span>
                  <span className="break-all text-right text-xs">
                    {order.razorpayOrderId || "â€”"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-[#77736c]">
                    Razorpay Payment ID
                  </span>
                  <span className="break-all text-right text-xs">
                    {order.razorpayPaymentId || "â€”"}
                  </span>
                </div>
              </div>

              {order.payments.length > 0 && (
                <div className="mt-6 border-t border-[#ded8cd] pt-5">
                  <h3 className="mb-4 text-xs uppercase tracking-widest text-[#a58a5d]">
                    Payment Transactions
                  </h3>

                  {order.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="mb-4 border-b border-[#eee9e0] pb-4 last:border-0"
                    >
                      <div className="flex flex-wrap justify-between gap-3">
                        <span className="text-sm">
                          {payment.provider} Â· {payment.method}
                        </span>
                        <StatusBadge value={payment.status} />
                      </div>

                      <p className="mt-2 text-sm">
                        {money(payment.amount, payment.currency)}
                      </p>

                      <p className="mt-2 break-all text-xs text-[#77736c]">
                        Transaction: {payment.providerPaymentId || "Pending"}
                      </p>

                      {payment.failureReason && (
                        <p className="mt-2 text-xs text-red-600">
                          {payment.failureReason}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-[#999187]">
                        {formatDate(payment.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </DetailSection>

            <DetailSection title="Order Status History">
              {order.statusHistory.length ? (
                <div className="space-y-5">
                  {order.statusHistory.map((history) => (
                    <div
                      key={history.id}
                      className="border-l-2 border-[#b59a69] pl-4"
                    >
                      <StatusBadge value={history.newStatus} />

                      <p className="mt-2 text-xs text-[#77736c]">
                        {history.oldStatus
                          ? `${history.oldStatus.replaceAll("_", " ")} â†’ `
                          : ""}
                        {history.newStatus.replaceAll("_", " ")}
                      </p>

                      {history.note && (
                        <p className="mt-2 text-sm">
                          {history.note}
                        </p>
                      )}

                      <p className="mt-2 text-xs text-[#999187]">
                        {formatDate(history.createdAt)}
                      </p>

                      {history.changedBy && (
                        <p className="mt-1 text-xs text-[#999187]">
                          Changed by: {history.changedBy}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#77736c]">
                  No status history available.
                </p>
              )}
            </DetailSection>
          </div>

          <div className="space-y-6">
            <DetailSection title="Customer Details">
              <p className="font-serif text-lg">
                {order.user.name || order.shippingFullName}
              </p>

              <p className="mt-3 break-all text-sm text-[#77736c]">
                {order.email}
              </p>

              <p className="mt-2 text-sm text-[#77736c]">
                {order.phone}
              </p>

              <div className="mt-5 border-t border-[#ded8cd] pt-4">
                <p className="text-xs uppercase tracking-wider text-[#a58a5d]">
                  Customer Account
                </p>

                <p className="mt-2 text-xs text-[#77736c]">
                  {order.user.email || "Email unavailable"}
                </p>

                <p className="mt-2 text-xs text-[#77736c]">
                  Customer since {formatDate(order.user.createdAt)}
                </p>
              </div>
            </DetailSection>

            <DetailSection title="Shipping Address">
              <p className="font-medium text-sm">
                {order.shippingFullName}
              </p>

              <p className="mt-2 text-sm leading-6 text-[#77736c]">
                {order.shippingAddressLine1}
                {order.shippingAddressLine2 && (
                  <>
                    <br />
                    {order.shippingAddressLine2}
                  </>
                )}
                {order.shippingLandmark && (
                  <>
                    <br />
                    {order.shippingLandmark}
                  </>
                )}
                <br />
                {order.shippingCity}, {order.shippingState}
                <br />
                {order.shippingPostalCode}
                <br />
                {order.shippingCountry}
              </p>

              <p className="mt-4 text-sm">
                Phone: {order.shippingPhone}
              </p>
            </DetailSection>

            <DetailSection title="Order Information">
              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs text-[#77736c]">Order Number</p>
                  <p className="mt-1 break-all">{order.orderNumber}</p>
                </div>

                <div>
                  <p className="text-xs text-[#77736c]">Placed On</p>
                  <p className="mt-1">{formatDate(order.createdAt)}</p>
                </div>

                <div>
                  <p className="text-xs text-[#77736c]">Shipping Method</p>
                  <p className="mt-1">{order.shippingMethod}</p>
                </div>

                <div>
                  <p className="text-xs text-[#77736c]">Last Updated</p>
                  <p className="mt-1">{formatDate(order.updatedAt)}</p>
                </div>

                {order.customerNotes && (
                  <div>
                    <p className="text-xs text-[#77736c]">
                      Customer Notes
                    </p>
                    <p className="mt-1">{order.customerNotes}</p>
                  </div>
                )}
              </div>
            </DetailSection>
          </div>
        </div>
      </div>
    </main>
  );
}

