
"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Order = {
  id: string;
  orderNumber: string;
  email: string;
  phone: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  subtotal: number;
  discountAmount: number;
  discountCode: string | null;
  shippingAmount: number;
  totalAmount: number;
  currency: string;
  createdAt: string;
  fulfilmentMethod: "DELIVERY" | "SELF_PICKUP";
  user: {
    name: string | null;
    email: string | null;
    phone: string | null;
  };
  items: {
    productName: string;
    productImage: string | null;
    selectedSize: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
};

type OrdersResponse = {
  orders: Order[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  summary: {
    ordersByStatus: Record<string, number>;
    ordersByPaymentStatus: Record<string, number>;
  };
};

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);

const date = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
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

export default function OrdersDashboard() {
  const [data, setData] = useState<OrdersResponse | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [sendingReminderOrderId, setSendingReminderOrderId] =
    useState<string | null>(null);

  const [reminderSentOrderIds, setReminderSentOrderIds] =
    useState<string[]>([]);

  const [reminderFeedback, setReminderFeedback] = useState<{
    orderId: string;
    message: string;
    success: boolean;
  } | null>(null);

  const updateDeliveryStatus = async (
    orderId: string,
    newStatus: string,
  ) => {
    setUpdatingOrderId(orderId);
    setStatusMessage("");
    setError("");

    try {
      const response = await fetch(`/api/employee/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Unable to update delivery status.");
      }

      setStatusMessage("Delivery status updated successfully.");

      await loadOrders();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update delivery status.",
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const sendPaymentReminder = async (orderId: string) => {
    setSendingReminderOrderId(orderId);
    setReminderFeedback(null);
    setError("");

    try {
      const response = await fetch(
        `/api/order-management/orders/${encodeURIComponent(orderId)}/payment-reminder`,
        {
          method: "POST",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Unable to send payment reminder.",
        );
      }

      setReminderSentOrderIds((current) =>
        current.includes(orderId) ? current : [...current, orderId],
      );

      setReminderFeedback({
        orderId,
        message: "Payment reminder email sent successfully.",
        success: true,
      });
    } catch (err) {
      setReminderFeedback({
        orderId,
        message:
          err instanceof Error
            ? err.message
            : "Unable to send payment reminder.",
        success: false,
      });
    } finally {
      setSendingReminderOrderId(null);
    }
  };

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        search,
        status,
        paymentStatus,
        page: String(page),
        pageSize: "20",
      });

      const response = await fetch(
        `/api/employee/orders?${params.toString()}`,
        { cache: "no-store" },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load orders.");
      }

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load orders.",
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadOrders();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [loadOrders]);

  const totalOrders = Object.values(
    data?.summary.ordersByStatus ?? {},
  ).reduce((sum, count) => sum + count, 0);

  const pendingOrders =
    data?.summary.ordersByStatus.PENDING ?? 0;

  const confirmedOrders =
    data?.summary.ordersByStatus.CONFIRMED ?? 0;

  const failedOrders =
    data?.summary.ordersByStatus.PAYMENT_FAILED ?? 0;

  const cards = [
    { label: "Total Orders", value: totalOrders },
    { label: "Pending", value: pendingOrders },
    { label: "Confirmed", value: confirmedOrders },
    { label: "Payment Failed", value: failedOrders },
  ];

  return (
    <main className="min-h-screen bg-[#f7f5f0] px-5 py-10 text-[#171614] md:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-5 border-b border-[#d8d1c4] pb-7 sm:flex-row sm:items-end">
          <div>
            <Link
              href="/employee"
              className="mb-5 inline-block text-xs uppercase tracking-widest text-[#77736c] hover:text-[#a58a5d]"
            >
              â† Admin Dashboard
            </Link>

            <p className="mb-2 text-xs uppercase tracking-[0.35em] text-[#a58a5d]">
              Arabian Perfumes Administration
            </p>

            <h1 className="font-serif text-4xl md:text-5xl">
              Orders & Purchases
            </h1>

            <p className="mt-3 text-sm text-[#77736c]">
              Manage customer orders, payments and purchases.
            </p>
          </div>

          <button
            onClick={() => void loadOrders()}
            disabled={loading}
            className="border border-[#171614] px-5 py-3 text-xs uppercase tracking-widest transition hover:bg-[#171614] hover:text-white disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh Orders"}
          </button>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {cards.map((card) => (
            <div
              key={card.label}
              className="border border-[#ded8cd] bg-white p-5"
            >
              <p className="text-xs uppercase tracking-wider text-[#77736c]">
                {card.label}
              </p>

              <p className="mt-3 font-serif text-3xl">
                {card.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-6 border border-[#ded8cd] bg-white p-5">
          <div className="grid gap-4 md:grid-cols-3">
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search order, customer, email or phone..."
              className="w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm outline-none focus:border-[#a58a5d] md:col-span-1"
            />

            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm outline-none focus:border-[#a58a5d]"
            >
              <option value="all">All Order Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PAYMENT_FAILED">Payment Failed</option>
            </select>

            <select
              value={paymentStatus}
              onChange={(event) => {
                setPaymentStatus(event.target.value);
                setPage(1);
              }}
              className="border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm outline-none focus:border-[#a58a5d]"
            >
              <option value="all">All Payment Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="mb-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {statusMessage && (
          <div className="mb-6 border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {statusMessage}
          </div>
        )}

        <div className="border border-[#ded8cd] bg-white">
          <div className="border-b border-[#ded8cd] p-5">
            <h2 className="font-serif text-2xl">All Orders</h2>
            <p className="mt-1 text-xs text-[#77736c]">
              {data?.pagination.total ?? 0} orders found
            </p>
          </div>

          {loading && !data ? (
            <p className="p-8 text-center text-sm text-[#77736c]">
              Loading orders...
            </p>
          ) : data?.orders.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#f7f5f0] text-[10px] uppercase tracking-wider text-[#77736c]">
                  <tr>
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Products</th>
                    <th className="px-5 py-4">Fulfilment</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Order Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {data.orders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-t border-[#eee9e0] align-top"
                    >
                      <td className="px-5 py-5">
                        <p className="font-medium text-sm">
                          {order.orderNumber}
                        </p>
                        <p className="mt-2 text-xs text-[#77736c]">
                          {date(order.createdAt)}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <p className="text-sm">
                          {order.user?.name || "Customer"}
                        </p>
                        <p className="mt-1 text-xs text-[#77736c]">
                          {order.email}
                        </p>
                        <p className="mt-1 text-xs text-[#77736c]">
                          {order.phone}
                        </p>
                      </td>

                      <td className="px-5 py-5">
                        <div className="space-y-3">
                          {order.items.map((item, index) => (
                            <div
                              key={`${order.id}-${index}`}
                              className="flex items-center gap-3"
                            >
                              {item.productImage && (
                                <Image
                                  width={800}
                      height={1000}
                      unoptimized

                                  src={item.productImage}
                                  alt={item.productName}
                                  className="h-12 w-12 object-cover"
                                />
                              )}
                              <div>
                                <p className="text-sm">
                                  {item.productName}
                                </p>
                                <p className="mt-1 text-xs text-[#77736c]">
                                  {item.selectedSize} Ã— {item.quantity}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>

                      <td className="px-5 py-5">
                        {order.fulfilmentMethod === "SELF_PICKUP" ? (
                          <span className="inline-flex whitespace-nowrap rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                            SELF PICKUP
                          </span>
                        ) : (
                          <span className="inline-flex whitespace-nowrap rounded-md bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
                            HOME DELIVERY
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-5">
                        <p className="text-sm font-medium">
                          {money(order.totalAmount, order.currency)}
                        </p>

                        {order.discountAmount > 0 && (
                          <div className="mt-2 space-y-1">
                            {order.discountCode && (
                              <p className="text-[10px] font-medium uppercase tracking-wider text-[#a58a5d]">
                                Coupon: {order.discountCode}
                              </p>
                            )}

                            <p className="text-xs text-green-700">
                              Saved {money(order.discountAmount, order.currency)}
                            </p>
                          </div>
                        )}
                      </td>

                      <td className="px-1 py-5">
                        <div className="space-y-2">
                          <StatusBadge value={order.paymentStatus} />
                      
                          {order.paymentStatus === "PENDING" &&
                            order.paymentMethod !== "COD" && (
                              <div>
                                <button
                                  type="button"
                                  onClick={() => void sendPaymentReminder(order.id)}
                                  disabled={
                                    sendingReminderOrderId === order.id ||
                                    reminderSentOrderIds.includes(order.id)
                                  }
                                  className="whitespace-nowrap border border-[#a58a5d] px-1.5 py-0.5 text-[6px] leading-tight uppercase tracking-normal text-[#8b7047] transition hover:bg-[#a58a5d] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {sendingReminderOrderId === order.id
                                    ? "Sending..."
                                    : reminderSentOrderIds.includes(order.id)
                                      ? "Sent"
                                      : "Send Reminder"}
                                </button>

                                {reminderFeedback?.orderId === order.id && (
                                  <p
                                    className={`mt-1 max-w-28 text-[8px] leading-tight ${
                                      reminderFeedback.success
                                        ? "text-green-700"
                                        : "text-red-600"
                                    }`}
                                  >
                                    {reminderFeedback.message}
                                  </p>
                                )}
                              </div>
                            )}
                        </div>
                      </td>

                      <td className="px-5 py-5">
                        <div className="space-y-3">
                          <StatusBadge value={order.status} />

                          <select
                            value={order.status}
                            disabled={
                              updatingOrderId === order.id ||
                              (order.paymentStatus !== "PAID" &&
                                order.paymentMethod !== "COD") ||
                              order.status === "PAYMENT_FAILED"
                            }
                            onChange={(event) =>
                              void updateDeliveryStatus(order.id, event.target.value)
                            }
                            className="w-44 border border-[#ded8cd] bg-[#fdfcf9] px-3 py-2 text-xs outline-none focus:border-[#a58a5d] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {order.fulfilmentMethod === "SELF_PICKUP" ? (
                              <>
                                <option value="CONFIRMED">Confirmed</option>
                                <option value="PROCESSING">Processing</option>
                                <option value="READY_FOR_PICKUP">Ready for Pickup</option>
                                <option value="PICKED_UP">Picked Up</option>
                                <option value="CANCELLED">Cancelled</option>
                              </>
                            ) : (
                              <>
                                <option value="CONFIRMED">Confirmed</option>
                                <option value="PROCESSING">Processing</option>
                                <option value="PACKED">Packed</option>
                                <option value="SHIPPED">Shipped</option>
                                <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                                <option value="DELIVERED">Delivered</option>
                                <option
                                  value="CANCELLED"
                                  disabled={[
                                    "SHIPPED",
                                    "OUT_FOR_DELIVERY",
                                    "DELIVERED",
                                  ].includes(order.status)}
                                >
                                  Cancelled
                                </option>
                              </>
                            )}
                          </select>

                          {updatingOrderId === order.id && (
                            <p className="text-xs text-blue-600">Updating status...</p>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-5">
                        <Link
                          href={`/employee/orders/${order.id}`}
                          className="whitespace-nowrap border border-[#171614] px-4 py-2 text-[10px] uppercase tracking-wider transition hover:bg-[#171614] hover:text-white"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-10 text-center text-sm text-[#77736c]">
              No orders found.
            </p>
          )}

          <div className="flex items-center justify-between border-t border-[#ded8cd] p-5">
            <p className="text-xs text-[#77736c]">
              Page {data?.pagination.page ?? 1} of{" "}
              {data?.pagination.totalPages ?? 1}
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                className="border border-[#ded8cd] px-4 py-2 text-xs disabled:opacity-40"
              >
                Previous
              </button>

              <button
                disabled={
                  !data ||
                  page >= data.pagination.totalPages ||
                  loading
                }
                onClick={() => setPage((current) => current + 1)}
                className="border border-[#ded8cd] px-4 py-2 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

