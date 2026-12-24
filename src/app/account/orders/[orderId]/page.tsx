
"use client";

import Image from "next/image";
import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle2,
  Clock,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface OrderItem {
  id: string;
  productSlug: string;
  productName: string;
  productSubtitle: string | null;
  productImage: string | null;
  selectedSize: string | null;
  sku: string | null;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
}

interface StatusHistory {
  id: string;
  oldStatus: string | null;
  newStatus: string;
  note: string | null;
  createdAt: string;
}

interface Payment {
  id: string;
  provider: string;
  method: string | null;
  status: string;
  amount: string;
  currency: string;
  providerPaymentId: string | null;
  createdAt: string;
}

interface Order {
  id: string;
  orderNumber: string;
  email: string;
  phone: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  currency: string;
  subtotal: string;
  discountAmount: string;
  shippingAmount: string;
  totalAmount: string;
  discountCode: string | null;
  shippingMethod: string | null;
  shippingFullName: string;
  shippingPhone: string;
  shippingAddressLine1: string;
  shippingAddressLine2: string | null;
  shippingLandmark: string | null;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  customerNotes: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  statusHistory: StatusHistory[];
  payments: Payment[];
}

const DELIVERY_STATUS_ORDER: Record<string, number> = {
  PENDING: 0,
  CONFIRMED: 1,
  PROCESSING: 2,
  PACKED: 3,
  SHIPPED: 4,
  OUT_FOR_DELIVERY: 5,
  DELIVERED: 6,
  PAYMENT_FAILED: -1,
};

function getVisibleStatusHistory(history: StatusHistory[]) {
  const sortedHistory = history
    .map((event, index) => ({ event, index }))
    .sort(
      (a, b) =>
        new Date(a.event.createdAt).getTime() -
          new Date(b.event.createdAt).getTime() ||
        a.index - b.index,
    );

  const visibleHistory: StatusHistory[] = [];
  let lastStatus = "";
  let lastStatusOrder = -1;

  for (const { event } of sortedHistory) {
    const currentStatusOrder = DELIVERY_STATUS_ORDER[event.newStatus];

    // Ignore consecutive duplicate statuses.
    if (event.newStatus === lastStatus) continue;

    // Ignore statuses that move the order backwards.
    if (
      currentStatusOrder !== undefined &&
      currentStatusOrder < lastStatusOrder
    ) {
      continue;
    }

    visibleHistory.push(event);
    lastStatus = event.newStatus;

    if (currentStatusOrder !== undefined) {
      lastStatusOrder = currentStatusOrder;
    }
  }

  return visibleHistory;
}

const formatLabel = (value: string) =>
  value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatPrice = (amount: string, currency: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount));

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

function OrderDetailsContent() {
  const params = useParams<{ orderId: string }>();
  const orderId = params.orderId;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [cancelMessage, setCancelMessage] = useState("");
  const [scriptReady, setScriptReady] = useState(
    typeof window !== "undefined" && !!window.Razorpay
  );
  const paymentInProgress = useRef(false);

  useEffect(() => {
    if (window.Razorpay) {
      // Razorpay is already available; the initial state handles readiness.
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    const script = existing || document.createElement("script");

    const handleLoad = () => setScriptReady(true);

    const handleError = () => {
      setScriptReady(false);
      setPaymentMessage("Unable to load Razorpay. Please refresh and try again.");
    };

    script.addEventListener("load", handleLoad);
    script.addEventListener("error", handleError);

    if (!existing) {
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }

    return () => {
      script.removeEventListener("load", handleLoad);
      script.removeEventListener("error", handleError);
    };
  }, []);

  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/account/orders/${encodeURIComponent(orderId)}`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load order.");
        }

        setOrder(data.order);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load order details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  async function handlePayNow() {
    if (paymentInProgress.current || paying) return;

    if (!order || !scriptReady || !window.Razorpay) {
      setPaymentMessage(
        "Payment gateway is not ready. Please try again."
      );
      return;
    }

    paymentInProgress.current = true;
    setPaying(true);
    setPaymentMessage("");

    try {
      const response = await fetch(
        `/api/account/orders/${encodeURIComponent(order.id)}/pay`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to initialize payment."
        );
      }

      const razorpay = new window.Razorpay({
        key: data.razorpayKeyId,
        amount: data.razorpayAmount,
        currency: data.razorpayCurrency || "INR",
        name: "ARABIAN PERFUMES",
        description: `Order ${data.order.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: order.shippingFullName || "",
          email: order.email || "",
          contact: order.shippingPhone || order.phone || "",
        },
        theme: { color: "#9a8259" },

        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await fetch(
              "/api/checkout/verify",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(paymentResponse),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(
                verifyData.error ||
                  "Payment verification is pending. Please contact support before retrying."
              );
            }

            setPaymentMessage("Payment successful! Refreshing order details...");

            window.location.reload();
          } catch (err) {
            setPaymentMessage(
              err instanceof Error
                ? err.message
                : "Unable to verify payment. Please contact support."
            );

            setPaying(false);
            paymentInProgress.current = false;
          }
        },

        modal: {
          ondismiss: () => {
            setPaying(false);
            paymentInProgress.current = false;
            setPaymentMessage(
              "Payment was not completed. You can try again."
            );
          },
        },
      });

      razorpay.open();
    } catch (err) {
      setPaymentMessage(
        err instanceof Error
          ? err.message
          : "Unable to start payment. Please try again."
      );

      setPaying(false);
      paymentInProgress.current = false;
    }
  }

  async function handleCancelOrder() {
    if (!order || cancelling) return;

    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${order.orderNumber}?`
    );

    if (!confirmed) return;

    try {
      setCancelling(true);
      setCancelMessage("");

      const response = await fetch(
        `/api/account/orders/${encodeURIComponent(order.id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action: "CANCEL" }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to cancel order.");
      }

      setCancelMessage(data.message);
      window.location.reload();
    } catch (error) {
      setCancelMessage(
        error instanceof Error
          ? error.message
          : "Unable to cancel order. Please try again."
      );
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-[#b59a69]" size={32} />
          <p className="mt-4 text-sm text-[#77736b]">
            Loading order details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-[#faf9f6] px-5 py-20 text-center">
        <AlertCircle className="mx-auto text-red-500" size={32} />
        <h1 className="mt-5 font-serif text-2xl">
          Unable to load order
        </h1>
        <p className="mt-2 text-sm text-[#77736b]">
          {error || "Order not found."}
        </p>
        <Link
          href="/account/orders"
          className="mt-7 inline-flex items-center gap-2 text-sm underline"
        >
          <ArrowLeft size={15} />
          Back to Orders
        </Link>
      </main>
    );
  }

  const address = [
    order.shippingAddressLine1,
    order.shippingAddressLine2,
    order.shippingLandmark,
    order.shippingCity,
    order.shippingState,
    order.shippingPostalCode,
    order.shippingCountry,
  ].filter(Boolean);

  const visibleStatusHistory = getVisibleStatusHistory(
    order.statusHistory,
  );

  const canCancelOrder =
    order.status !== "CANCELLED" &&
    order.status !== "DELIVERED" &&
    order.status !== "PICKED_UP" &&
    (
      order.shippingMethod === "SELF_PICKUP" ||
      !["SHIPPED", "OUT_FOR_DELIVERY"].includes(order.status)
    );

  return (
    <main className="min-h-screen bg-[#faf9f6] px-5 py-10 text-[#171614] sm:px-10 lg:px-20">
      <div className="mx-auto max-w-5xl">

        <Link
          href="/account/orders"
          className="inline-flex items-center gap-2 text-xs text-[#77736b] hover:text-black"
        >
          <ArrowLeft size={15} />
          Back to All Orders
        </Link>

        <header className="mb-10 mt-10 border-b border-[#ded9d0] pb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-[#b59a69]">
            Your Purchase
          </p>

          <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl font-light sm:text-4xl">
                Order Details
              </h1>
              <p className="mt-3 text-sm text-[#77736b]">
                Order #{order.orderNumber}
              </p>
            </div>

            <span className="border border-[#ded9d0] px-4 py-2 text-xs uppercase tracking-wider">
              {formatLabel(order.status)}
            </span>
          </div>

          <p className="mt-3 text-xs text-[#77736b]">
            Placed on {formatDate(order.createdAt)}
          </p>
        </header>

        {canCancelOrder && (
          <section className="mb-8 border border-[#ded9d0] bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl">Cancel Order</h2>

                <p className="mt-2 text-sm text-[#77736b]">
                  {order.shippingMethod === "SELF_PICKUP"
                    ? "You can cancel this order before it is picked up."
                    : "You can cancel this order before it is shipped."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={cancelling}
                className="inline-flex items-center justify-center gap-2 border border-red-300 px-6 py-3 text-sm text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {cancelling ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  "Cancel Order"
                )}
              </button>
            </div>

            {cancelMessage && (
              <p className="mt-4 text-sm text-red-700" role="status">
                {cancelMessage}
              </p>
            )}
          </section>
        )}

        {order.status === "CANCELLED" && (
          <section className="mb-8 border border-[#ded9d0] bg-white p-5 sm:p-7">
            <h2 className="font-serif text-xl">Order Cancelled</h2>
            <p className="mt-2 text-sm text-[#77736b]">
              This order has been cancelled.
            </p>
          </section>
        )}

        {order.status === "PENDING" &&
          order.paymentStatus === "PENDING" &&
          order.paymentMethod === "RAZORPAY" && (
            <section className="mb-8 border border-[#ded9d0] bg-white p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-5">
                <div>
                  <h2 className="font-serif text-xl">
                    Complete Your Payment
                  </h2>

                  <p className="mt-2 text-sm text-[#77736b]">
                    Your order is awaiting payment confirmation.
                  </p>

                  <p className="mt-2 text-lg font-medium">
                    {formatPrice(order.totalAmount, order.currency)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handlePayNow}
                  disabled={paying || !scriptReady}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#b59a69] px-8 py-3 text-sm text-white transition hover:bg-[#92794f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {paying ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Pay Now"
                  )}
                </button>
              </div>

              {paymentMessage && (
                <p className="mt-4 text-sm text-[#77736b]" role="status">
                  {paymentMessage}
                </p>
              )}
            </section>
          )}

        {/* ORDER ITEMS */}

        <section className="mb-8 border border-[#ded9d0] bg-white p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <Package size={19} className="text-[#b59a69]" />
            <h2 className="font-serif text-xl">Items Ordered</h2>
          </div>

          <div className="divide-y divide-[#eee9e1]">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 py-5 first:pt-0 last:pb-0"
              >
                <div className="h-28 w-24 shrink-0 overflow-hidden bg-[#f5f2ed]">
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
                      <Package size={25} className="text-[#b59a69]" />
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
                    <p className="mt-2 text-xs text-[#77736b]">
                      Size: {item.selectedSize}
                    </p>
                  )}

                  {item.sku && (
                    <p className="mt-1 text-xs text-[#999184]">
                      SKU: {item.sku}
                    </p>
                  )}

                  <p className="mt-2 text-xs text-[#77736b]">
                    Quantity: {item.quantity}
                  </p>

                  <p className="mt-2 text-sm font-medium">
                    {formatPrice(item.unitPrice, order.currency)} each
                  </p>
                </div>

                <p className="shrink-0 text-sm font-medium">
                  {formatPrice(item.lineTotal, order.currency)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ORDER TRACKING */}

        <section className="mb-8 border border-[#ded9d0] bg-white p-5 sm:p-7">
          <div className="mb-7 flex items-center gap-3">
            <Truck size={19} className="text-[#b59a69]" />
            <h2 className="font-serif text-xl">Order Tracking</h2>
          </div>

          {visibleStatusHistory.length > 0 ? (
            <div className="relative ml-2 space-y-7 border-l border-[#ded9d0] pl-7">
              {visibleStatusHistory.map((event, index) => (
                <div key={event.id} className="relative">
                  <div className="absolute -left-[34px] top-0 flex h-4 w-4 items-center justify-center rounded-full border border-[#b59a69] bg-white">
                    {index === visibleStatusHistory.length - 1 ? (
                      <CheckCircle2 size={11} className="text-[#b59a69]" />
                    ) : (
                      <div className="h-1.5 w-1.5 rounded-full bg-[#b59a69]" />
                    )}
                  </div>

                  <p className="text-sm font-medium">
                    {formatLabel(event.newStatus)}
                  </p>

                  <p className="mt-1 text-xs text-[#999184]">
                    {formatDate(event.createdAt)}
                  </p>

                  {event.note && (
                    <p className="mt-2 text-sm text-[#77736b]">
                      {event.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex gap-3 text-sm text-[#77736b]">
              <Clock size={18} className="shrink-0 text-[#b59a69]" />
              <p>
                Your order is currently {formatLabel(order.status)}.
                Tracking updates will appear here when available.
              </p>
            </div>
          )}

          <p className="mt-7 border-t border-[#eee9e1] pt-5 text-xs text-[#999184]">
            This timeline displays order updates recorded by the store.
            Live courier tracking is not available unless a shipping
            provider integration is connected.
          </p>
        </section>

        {/* SHIPPING ADDRESS / SELF PICKUP */}

        <section className="mb-8 border border-[#ded9d0] bg-white p-5 sm:p-7">
          <div className="mb-5 flex items-center gap-3">
            <MapPin size={19} className="text-[#b59a69]" />
            <h2 className="font-serif text-xl">
              {order.shippingMethod === "SELF_PICKUP"
                ? "Self Pickup"
                : "Delivery Address"}
            </h2>
          </div>

          {order.shippingMethod === "SELF_PICKUP" ? (
            <>
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#a58a5d]">
                  Customer Details
                </p>

                <p className="text-sm font-medium">
                  {order.shippingFullName}
                </p>

                <p className="mt-2 text-sm text-[#77736b]">
                  Phone: {order.shippingPhone || order.phone}
                </p>

                <p className="mt-1 text-sm text-[#77736b]">
                  Email: {order.email}
                </p>
              </div>

              <div className="mt-6 border-t border-[#eee9e1] pt-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#a58a5d]">
                  Pickup Location
                </p>

                <p className="text-sm leading-6 text-[#77736b]">
                  B-801, 38 Park Majestic, Undri, Pune,
                  Maharashtra, India, 411060
                </p>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm font-medium">
                {order.shippingFullName}
              </p>

              <div className="mt-2 space-y-1 text-sm text-[#77736b]">
                {address.map((line, index) => (
                  <p key={`${index}-${line}`}>{line}</p>
                ))}
              </div>

              <p className="mt-4 text-sm text-[#77736b]">
                Phone: {order.shippingPhone || order.phone}
              </p>

              <p className="mt-1 text-sm text-[#77736b]">
                Email: {order.email}
              </p>
            </>
          )}
        </section>

        {/* PAYMENT DETAILS */}

        <section className="mb-8 border border-[#ded9d0] bg-white p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <CreditCard size={19} className="text-[#b59a69]" />
            <h2 className="font-serif text-xl">Payment Details</h2>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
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
                    {formatLabel(order.paymentMethod)}
                  </span>
                </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-[#77736b]">Payment Status</span>
              <span>{formatLabel(order.paymentStatus)}</span>
            </div>

            {order.payments.map((payment) => (
              <div
                key={payment.id}
                className="border-t border-[#eee9e1] pt-3"
              >
                <div className="flex justify-between gap-3">
                  <span className="text-[#77736b]">
                    {formatLabel(payment.provider)} Payment
                  </span>
                  <span>{formatLabel(payment.status)}</span>
                </div>

                <div className="mt-2 flex justify-between gap-3">
                  <span className="text-[#77736b]">Amount</span>
                  <span>
                    {formatPrice(payment.amount, payment.currency)}
                  </span>
                </div>

                {payment.providerPaymentId && (
                  <p className="mt-2 break-all text-xs text-[#999184]">
                    Transaction ID: {payment.providerPaymentId}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* PRICE SUMMARY */}

        <section className="mb-8 border border-[#ded9d0] bg-white p-5 sm:p-7">
          <h2 className="mb-6 font-serif text-xl">Order Summary</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-[#77736b]">Subtotal</span>
              <span>
                {formatPrice(order.subtotal, order.currency)}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-[#77736b]">Discount</span>
              <span>
                -{formatPrice(order.discountAmount, order.currency)}
              </span>
            </div>

            {order.discountCode && (
              <p className="text-xs text-[#999184]">
                Discount Code: {order.discountCode}
              </p>
            )}

            <div className="flex justify-between gap-3">
              <span className="text-[#77736b]">Shipping</span>
              <span>
                {formatPrice(order.shippingAmount, order.currency)}
              </span>
            </div>

            <div className="flex justify-between border-t border-[#ded9d0] pt-4 text-base font-medium">
              <span>Total</span>
              <span>
                {formatPrice(order.totalAmount, order.currency)}
              </span>
            </div>
          </div>
        </section>

        {order.customerNotes && (
          <section className="mb-8 border border-[#ded9d0] bg-white p-5 sm:p-7">
            <h2 className="font-serif text-xl">Order Notes</h2>
            <p className="mt-3 text-sm text-[#77736b]">
              {order.customerNotes}
            </p>
          </section>
        )}

        <div className="pb-10 text-center">
          <Link
            href="/account/orders"
            className="inline-flex items-center gap-2 rounded-full bg-[#b59a69] px-8 py-3 text-sm text-white transition hover:bg-[#39362f]"
          >
            <ArrowLeft size={15} />
            Back to All Orders
          </Link>
        </div>

      </div>
    </main>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
          <Loader2 className="animate-spin text-[#b59a69]" size={32} />
        </main>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}
