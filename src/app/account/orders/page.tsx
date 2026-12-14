
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Package, Loader2, RefreshCw, ArrowLeft } from "lucide-react";

interface OrderItem {
  id: string;
  productName: string;
  productSubtitle: string | null;
  productImage: string | null;
  selectedSize: string | null;
  quantity: number;
  lineTotal: string;
}

interface CustomerOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  currency: string;
  totalAmount: string;
  createdAt: string;
  items: OrderItem[];
}

export default function OrdersPage() {
  const { status: sessionStatus } = useSession();

  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/account/orders", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load orders.");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchOrders();
    } else if (sessionStatus === "unauthenticated") {
      setLoading(false);
    }
  }, [sessionStatus]);

  const formatPrice = (amount: string, currency: string) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount));

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const formatStatus = (value: string) =>
    value
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <main className="min-h-screen bg-[#faf9f6] px-5 py-10 text-[#171614] sm:px-10 lg:px-20">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-[#77736b] hover:text-black"
        >
          <ArrowLeft size={15} />
          Continue Shopping
        </Link>

        <header className="mb-10 mt-10 border-b border-[#ded9d0] pb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-[#b59a69]">
            Your Purchases
          </p>

          <h1 className="mt-3 font-serif text-3xl font-light sm:text-4xl">
            All Orders
          </h1>

          <p className="mt-3 text-sm text-[#77736b]">
            View and manage your fragrance purchases.
          </p>
        </header>

        {sessionStatus === "loading" || loading ? (
          <div className="py-20 text-center">
            <Loader2 className="mx-auto animate-spin text-[#b59a69]" size={28} />
            <p className="mt-4 text-sm text-[#77736b]">
              Loading your orders...
            </p>
          </div>
        ) : sessionStatus === "unauthenticated" ? (
          <div className="border border-[#ded9d0] bg-white px-5 py-14 text-center">
            <Package className="mx-auto text-[#b59a69]" size={32} />
            <h2 className="mt-4 font-serif text-2xl">
              Sign in to view your orders
            </h2>
            <p className="mt-2 text-sm text-[#77736b]">
              Please sign in to access your purchase history.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-full bg-[#171614] px-8 py-3 text-sm text-white"
            >
              Return to Home
            </Link>
          </div>
        ) : error ? (
          <div className="border border-[#ded9d0] bg-white px-5 py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={fetchOrders}
              className="mt-5 text-sm underline"
            >
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="border border-[#ded9d0] bg-white px-5 py-14 text-center">
            <Package className="mx-auto text-[#b59a69]" size={32} />
            <h2 className="mt-4 font-serif text-2xl">
              No orders yet
            </h2>
            <p className="mt-2 text-sm text-[#77736b]">
              Your purchases will appear here once you place an order.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-full bg-[#171614] px-8 py-3 text-sm text-white"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-[#77736b]">
                {orders.length} {orders.length === 1 ? "Order" : "Orders"}
              </p>

              <button
                onClick={fetchOrders}
                disabled={loading}
                className="flex items-center gap-2 text-xs text-[#77736b] hover:text-black"
              >
                <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>

            <div className="space-y-6">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/account/orders/${encodeURIComponent(order.id)}`}
                  className="block border border-[#ded9d0] bg-white p-5 transition hover:border-[#b59a69] sm:p-7"
                >
                  <div className="flex flex-wrap justify-between gap-4 border-b border-[#eee9e1] pb-5">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#999184]">
                        Order Number
                      </p>
                      <h2 className="mt-2 text-sm font-medium">
                        {order.orderNumber}
                      </h2>
                      <p className="mt-2 text-xs text-[#77736b]">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="text-right">
                      <span
                        className={`inline-block border px-3 py-1 text-[10px] uppercase tracking-wider ${
                          order.status === "CONFIRMED"
                            ? "border-[#cbdccf] bg-[#f2f7f3] text-[#426b4d]"
                            : order.status === "PROCESSING"
                              ? "border-[#cbd8e5] bg-[#f1f5f9] text-[#45627f]"
                              : order.status === "PACKED"
                                ? "border-[#d9d2e5] bg-[#f5f2f8] text-[#69577e]"
                                : order.status === "SHIPPED"
                                  ? "border-[#cbd5e1] bg-[#f1f4f8] text-[#475569]"
                                  : order.status === "OUT_FOR_DELIVERY"
                                    ? "border-[#e5d8c5] bg-[#faf6ef] text-[#8a6b3f]"
                                    : order.status === "DELIVERED"
                                      ? "border-[#c9dcd5] bg-[#f0f6f3] text-[#3f6b5b]"
                                      : order.status === "PAYMENT_FAILED"
                                        ? "border-[#e5cece] bg-[#faf3f3] text-[#945454]"
                                        : "border-[#e5dcc8] bg-[#faf7ef] text-[#8a754c]"
                        }`}
                      >
                        {formatStatus(order.status)}
                      </span>

                      <p
                        className={`mt-2 text-xs ${
                          order.paymentStatus === "PAID"
                            ? "text-green-600"
                            : order.paymentStatus === "PENDING"
                              ? "text-yellow-600"
                              : "text-red-600"
                        }`}
                      >
                        Payment: {formatStatus(order.paymentStatus)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5 py-6">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4">
                        <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#f5f2ed]">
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
                              <Package size={24} className="text-[#b59a69]" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-medium">
                            {item.productName}
                          </h3>

                          {item.productSubtitle && (
                            <p className="mt-1 text-xs text-[#77736b]">
                              {item.productSubtitle}
                            </p>
                          )}

                          {item.selectedSize && (
                            <p className="mt-1 text-xs text-[#77736b]">
                              Size: {item.selectedSize}
                            </p>
                          )}

                          <p className="mt-1 text-xs text-[#77736b]">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm">
                          {formatPrice(item.lineTotal, order.currency)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-[#eee9e1] pt-5">
                    <div className="flex justify-between gap-3">
                      <span className="text-sm text-[#77736b]">
                        Total Amount
                      </span>
                      <span className="text-base font-medium">
                        {formatPrice(order.totalAmount, order.currency)}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-blue-600">
                      <span className="inline-flex items-center gap-2">
                        <span className="text-[#2457a7]">Payment Method:</span>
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
                          {formatStatus(order.paymentMethod)}
                        </span>
                      </span>
                      <span
                        className={`mt-2 text-xs ${
                          order.paymentStatus === "PAID"
                            ? "text-green-600"
                            : order.paymentStatus === "PENDING"
                              ? "text-yellow-600"
                              : "text-red-600"
                          }`}
                      >
                        Payment Status: {formatStatus(order.paymentStatus)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}