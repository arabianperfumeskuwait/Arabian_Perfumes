
"use client";

import { useCallback, useEffect, useState } from "react";

type Customer = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  registeredDevices: number;
  isActive: boolean;
};

type ApiResponse = {
  customers: Customer[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export default function MarketingConsentTable() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCustomers = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
          search: search.trim(),
        });

        const response = await fetch(
          `/api/admin/marketing-consent?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to load marketing consent customers."
          );
        }

        setCustomers(data.customers);
        setTotal(data.pagination.total);
        setTotalPages(data.pagination.totalPages);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [page, search]
  );

  useEffect(() => {
    const controller = new AbortController();

    loadCustomers(controller.signal);

    return () => controller.abort();
  }, [loadCustomers]);

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  return (
    <section className="overflow-hidden border border-[#e8e4dc] bg-white">
      <div className="flex flex-col gap-4 border-b border-[#e8e4dc] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#a47a48]">
            Marketing Preferences
          </p>

          <h2 className="mt-2 text-xl font-semibold text-[#171717]">
            Marketing Consent Customers
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Customers who agreed to receive marketing communications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadCustomers()}
          disabled={loading}
          className="border border-[#e8e4dc] px-5 py-3 text-xs uppercase tracking-widest transition hover:bg-[#f8f6f2] disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="flex flex-col gap-3 border-b border-[#e8e4dc] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-500">
            Total customers who agreed
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {total}
          </p>
        </div>

        <input
          type="search"
          value={search}
          onChange={(event) => handleSearch(event.target.value)}
          placeholder="Search name, email or phone..."
          className="w-full border border-[#e8e4dc] px-4 py-3 text-sm outline-none transition focus:border-[#b59a69] sm:max-w-xs"
        />
      </div>

      {error && (
        <div className="m-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-[#f8f6f2] text-[10px] uppercase tracking-wider text-gray-500">
            <tr>
              <th className="px-5 py-4 font-medium">Customer</th>
              <th className="px-5 py-4 font-medium">Email</th>
              <th className="px-5 py-4 font-medium">Phone</th>
              <th className="px-5 py-4 font-medium">Marketing-enabled Devices</th>
              <th className="px-5 py-4 font-medium">Account</th>
              <th className="px-5 py-4 font-medium">Consent</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#eeeae3]">
            {loading && customers.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-12 text-center text-gray-500"
                >
                  Loading customers...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-12 text-center text-gray-500"
                >
                  {search
                    ? "No matching customers found."
                    : "No customers have agreed to marketing consent yet."}
                </td>
              </tr>
            ) : (
              customers.map((customer) => (
                <tr
                  key={customer.id}
                  className="transition hover:bg-[#faf9f6]"
                >
                  <td className="px-5 py-4 font-medium text-gray-900">
                    {customer.name}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {customer.email || "—"}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {customer.phone || "—"}
                  </td>

                  <td className="px-5 py-4 tabular-nums text-gray-700">
                    {customer.registeredDevices}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={
                        customer.isActive
                          ? "text-green-700"
                          : "text-gray-500"
                      }
                    >
                      {customer.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-2 text-green-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
                      Agreed
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#e8e4dc] p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-gray-500">
          Showing {customers.length} of {total} consenting customers
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
            className="border border-[#e8e4dc] px-4 py-2 text-xs disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-xs tabular-nums text-gray-600">
            {page} / {Math.max(totalPages, 1)}
          </span>

          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
            className="border border-[#e8e4dc] px-4 py-2 text-xs disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
