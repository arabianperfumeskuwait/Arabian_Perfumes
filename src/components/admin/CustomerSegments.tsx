
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

type CustomerOrder = {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
};

type Customer = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  registeredAt: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt: string | null;
  orders: CustomerOrder[];
};

type SegmentResponse = {
  summary: {
    totalCustomers: number;
    lowerOrdersCustomers: number;
    higherOrdersCustomers: number;
    totalQualifyingOrders: number;
  };
  segments: {
    lowerOrders: {
      title: string;
      customers: Customer[];
    };
    higherOrders: {
      title: string;
      customers: Customer[];
    };
  };
};

type Props = {
  segment: "lowerOrders" | "higherOrders";
};

const currency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

const date = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

export default function CustomerSegments({ segment }: Props) {
  const [data, setData] = useState<SegmentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/admin/customers/segments",
        { cache: "no-store" },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ?? "Unable to load customers.",
        );
      }

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCustomers();
  }, [loadCustomers]);

  const customers = useMemo(
    () => data?.segments[segment].customers ?? [],
    [data, segment],
  );

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter((customer) =>
      [
        customer.name,
        customer.email ?? "",
        customer.phone ?? "",
        ...customer.orders.map((order) => order.orderNumber),
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [customers, search]);

  const isLower = segment === "lowerOrders";

  return (
    <main className="min-h-screen bg-[#f7f5f0] px-5 py-10 text-[#171614] md:px-12">
      <div className="mx-auto max-w-7xl">

        <div className="mb-10 flex flex-col justify-between gap-5 border-b border-[#d8d1c4] pb-8 sm:flex-row sm:items-end">
          <div>
            <Link
              href="/admin"
              className="mb-5 inline-block text-xs uppercase tracking-widest text-[#8a795f] hover:text-[#171614]"
            >
              ← Admin Dashboard
            </Link>

            <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#a58a5d]">
              Customer Relationships
            </p>

            <h1 className="font-serif text-4xl md:text-5xl">
              {isLower
                ? "Lower Orders Processed"
                : "Higher Orders Processed"}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#77736c]">
              Customers automatically grouped according to
              their number of qualifying paid orders.
            </p>
          </div>

          <button
            onClick={loadCustomers}
            disabled={loading}
            className="border border-[#171614] px-6 py-3 text-xs uppercase tracking-widest transition hover:bg-[#171614] hover:text-white disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="border border-[#ded8cd] bg-white p-6">
            <p className="text-[10px] uppercase tracking-widest text-[#8a795f]">
              Total Customers
            </p>
            <p className="mt-3 font-serif text-3xl">
              {data?.summary.totalCustomers ?? "—"}
            </p>
          </div>

          <div className="border border-[#ded8cd] bg-white p-6">
            <p className="text-[10px] uppercase tracking-widest text-[#8a795f]">
              Total Qualifying Orders
            </p>
            <p className="mt-3 font-serif text-3xl">
              {data?.summary.totalQualifyingOrders ?? "—"}
            </p>
          </div>

          <div className="border border-[#ded8cd] bg-white p-6">
            <p className="text-[10px] uppercase tracking-widest text-[#8a795f]">
              Customers in This Group
            </p>
            <p className="mt-3 font-serif text-3xl">
              {customers.length}
            </p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3">
          <Link
            href="/admin/customers/lower-orders"
            className={`border px-5 py-3 text-xs uppercase bg-white text-[#171614] tracking-widest ${
              isLower
                ? "border-[#171614] bg-[#171614] text-white"
                : "border-[#ded8cd] bg-white"
            }`}
          >
            Lower Orders ({data?.summary.lowerOrdersCustomers ?? 0})
          </Link>

          <Link
            href="/admin/customers/higher-orders"
            className={`border px-5 py-3 text-xs uppercase bg-white text-[#171614] tracking-widest ${
              !isLower
                ? "border-[#171614] bg-[#171614] text-white"
                : "border-[#ded8cd] bg-white"
            }`}
          >
            Higher Orders ({data?.summary.higherOrdersCustomers ?? 0})
          </Link>
        </div>

        <div className="mb-6">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search customer name, email, phone or order number..."
            className="w-full border border-[#ded8cd] bg-white px-5 py-4 text-sm outline-none focus:border-[#a58a5d]"
          />
        </div>

        {error && (
          <div className="mb-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="border border-[#ded8cd] bg-white p-12 text-center text-sm text-[#77736c]">
            Loading customer information...
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="border border-[#ded8cd] bg-white px-6 py-16 text-center">
            <h2 className="font-serif text-2xl">
              No Customers Found
            </h2>
            <p className="mt-3 text-sm text-[#77736c]">
              No customers match this group or search.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCustomers.map((customer) => {
              const isExpanded = expanded === customer.id;

              return (
                <article
                  key={customer.id}
                  className="border border-[#ded8cd] bg-white"
                >
                  <div className="p-5 md:p-7">
                    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                      <div className="min-w-0 flex-1">
                        <h2 className="font-serif text-2xl">
                          {customer.name}
                        </h2>

                        <div className="mt-3 space-y-2 text-sm text-[#77736c]">
                          <p>
                            Phone: {customer.phone || "Not provided"}
                          </p>
                          <p>
                            Email: {customer.email || "Not provided"}
                          </p>
                          <p>
                            Customer since: {date(customer.registeredAt)}
                          </p>
                          <p>
                            Last order: {date(customer.lastOrderAt)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:min-w-[300px]">
                        <div className="bg-[#f7f5f0] p-4">
                          <p className="text-[9px] uppercase tracking-widest text-[#8a795f]">
                            Paid Orders
                          </p>
                          <p className="mt-2 font-serif text-3xl">
                            {customer.totalOrders}
                          </p>
                        </div>

                        <div className="bg-[#f7f5f0] p-4">
                          <p className="text-[9px] uppercase tracking-widest text-[#8a795f]">
                            Total Spent
                          </p>
                          <p className="mt-2 text-lg font-medium">
                            {currency(customer.totalSpent)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        setExpanded(isExpanded ? null : customer.id)
                      }
                      className="mt-6 border border-[#ded8cd] px-5 py-3 text-[10px] uppercase tracking-widest transition hover:border-[#a58a5d]"
                    >
                      {isExpanded
                        ? "Hide Order History"
                        : `View Order History (${customer.totalOrders})`}
                    </button>

                    {isExpanded && (
                      <div className="mt-6 overflow-x-auto border-t border-[#ded8cd] pt-5">
                        <h3 className="mb-4 font-serif text-xl">
                          Order History
                        </h3>

                        <table className="w-full min-w-[600px] text-left text-sm">
                          <thead>
                            <tr className="border-b border-[#ded8cd] text-[10px] uppercase tracking-widest text-[#8a795f]">
                              <th className="py-3">Order Number</th>
                              <th className="py-3">Date</th>
                              <th className="py-3">Status</th>
                              <th className="py-3 text-right">Amount</th>
                            </tr>
                          </thead>

                          <tbody>
                            {customer.orders.map((order) => (
                              <tr
                                key={order.id}
                                className="border-b border-[#eee9e0]"
                              >
                                <td className="py-4 font-medium">
                                  {order.orderNumber}
                                </td>
                                <td className="py-4">
                                  {date(order.createdAt)}
                                </td>
                                <td className="py-4">
                                  {order.status.replaceAll("_", " ")}
                                </td>
                                <td className="py-4 text-right">
                                  {currency(order.totalAmount)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-8 border-t border-[#d8d1c4] pt-5 text-xs leading-6 text-[#999187]">
          Segments are calculated automatically using paid orders with
          qualifying processing statuses. The split is based on customer
          count, not total revenue.
        </div>
      </div>
    </main>
  );
}
