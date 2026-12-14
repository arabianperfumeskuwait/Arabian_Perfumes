
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Redemption = {
  id: string;
  status: string;
  createdAt: string;
  redeemedAt: string | null;
  user: {
    name: string | null;
    email: string | null;
  };
  order: {
    orderNumber: string;
  };
};

type Coupon = {
  id: string;
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minimumOrderAmount: number;
  maximumDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  startsAt: string | null;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  _count: {
    redemptions: number;
  };
  redemptions: Redemption[];
};

const emptyForm = {
  code: "",
  discountType: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
  discountValue: "",
  minimumOrderAmount: "0",
  maximumDiscount: "",
  usageLimit: "",
  startsAt: "",
  expiresAt: "",
  isActive: true,
};

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

const dateTime = (value: string | null) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "No date limit";

const dateInput = (value: string | null) =>
  value ? new Date(value).toISOString().slice(0, 16) : "";

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/coupons", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "Unable to load coupons.");
      }

      setCoupons(result.coupons);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load coupons.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCoupons();
  }, [loadCoupons]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function editCoupon(coupon: Coupon) {
    setEditingId(coupon.id);
    setForm({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: String(coupon.discountValue),
      minimumOrderAmount: String(coupon.minimumOrderAmount),
      maximumDiscount:
        coupon.maximumDiscount === null
          ? ""
          : String(coupon.maximumDiscount),
      usageLimit:
        coupon.usageLimit === null ? "" : String(coupon.usageLimit),
      startsAt: dateInput(coupon.startsAt),
      expiresAt: dateInput(coupon.expiresAt),
      isActive: coupon.isActive,
    });
    setShowForm(true);
    setSuccess("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveCoupon(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      code: form.code.trim().toUpperCase(),
      discountValue: Number(form.discountValue),
      minimumOrderAmount: Number(form.minimumOrderAmount),
      maximumDiscount: form.maximumDiscount
        ? Number(form.maximumDiscount)
        : null,
      usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      startsAt: form.startsAt
        ? new Date(form.startsAt).toISOString()
        : null,
      expiresAt: form.expiresAt
        ? new Date(form.expiresAt).toISOString()
        : null,
    };

    try {
      const response = await fetch(
        editingId
          ? `/api/admin/coupons/${editingId}`
          : "/api/admin/coupons",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "Unable to save coupon.");
      }

      setSuccess(
        editingId
          ? "Coupon updated successfully."
          : "Coupon created successfully.",
      );

      resetForm();
      await loadCoupons();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save coupon.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleCoupon(coupon: Coupon) {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "Unable to update coupon.");
      }

      setSuccess(
        `Coupon ${coupon.isActive ? "deactivated" : "activated"} successfully.`,
      );

      await loadCoupons();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update coupon.",
      );
    }
  }

  async function deleteCoupon(coupon: Coupon) {
    if (!window.confirm(`Delete coupon ${coupon.code}?`)) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "Unable to delete coupon.");
      }

      setSuccess("Coupon deleted successfully.");
      await loadCoupons();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete coupon.",
      );
    }
  }

  const filteredCoupons = coupons.filter((coupon) =>
    coupon.code.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const activeCount = coupons.filter((coupon) => coupon.isActive).length;
  const totalRedemptions = coupons.reduce(
    (total, coupon) => total + coupon._count.redemptions,
    0,
  );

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
              Sales & Promotions
            </p>

            <h1 className="font-serif text-4xl md:text-5xl">
              Coupon Management
            </h1>

            <p className="mt-3 text-sm text-[#77736c]">
              Create promotional codes and manage discounts for your customers.
            </p>
          </div>

          <button
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setForm(emptyForm);
                setEditingId(null);
                setShowForm(true);
              }
            }}
            className="bg-[#171614] px-6 py-3 text-xs uppercase tracking-widest text-white transition hover:bg-[#a58a5d]"
          >
            {showForm ? "Close Form" : "+ Create Coupon"}
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="border border-[#ded8cd] bg-white p-6">
            <p className="text-[10px] uppercase tracking-widest text-[#8a795f]">
              Total Coupons
            </p>
            <p className="mt-3 font-serif text-3xl">{coupons.length}</p>
          </div>

          <div className="border border-[#ded8cd] bg-white p-6">
            <p className="text-[10px] uppercase tracking-widest text-[#8a795f]">
              Active Coupons
            </p>
            <p className="mt-3 font-serif text-3xl">{activeCount}</p>
          </div>

          <div className="border border-[#ded8cd] bg-white p-6">
            <p className="text-[10px] uppercase tracking-widest text-[#8a795f]">
              Redemption Records
            </p>
            <p className="mt-3 font-serif text-3xl">{totalRedemptions}</p>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div role="status" className="mb-5 border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {success}
          </div>
        )}

        {showForm && (
          <form
            onSubmit={saveCoupon}
            className="mb-10 border border-[#ded8cd] bg-white p-6 md:p-8"
          >
            <h2 className="mb-7 font-serif text-2xl">
              {editingId ? "Edit Coupon" : "Create New Coupon"}
            </h2>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Coupon Code <span className="text-red-500">*</span>
                <input
                  required
                  minLength={3}
                  maxLength={40}
                  value={form.code}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      code: event.target.value.toUpperCase(),
                    })
                  }
                  placeholder="e.g. WELCOME10"
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm outline-none focus:border-[#a58a5d]"
                />
              </label>

              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Discount Type <span className="text-red-500">*</span>
                <select
                  value={form.discountType}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      discountType: event.target.value as
                        | "PERCENTAGE"
                        | "FIXED",
                    })
                  }
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm"
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Fixed Amount (₹)</option>
                </select>
              </label>

              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Discount Value <span className="text-red-500">*</span>
                <input
                  required
                  type="number"
                  min="0.01"
                  max={form.discountType === "PERCENTAGE" ? 100 : undefined}
                  step="0.01"
                  value={form.discountValue}
                  onChange={(event) =>
                    setForm({ ...form, discountValue: event.target.value })
                  }
                  placeholder={
                    form.discountType === "PERCENTAGE" ? "10" : "500"
                  }
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm"
                />
              </label>

              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Minimum Order Amount (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.minimumOrderAmount}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      minimumOrderAmount: event.target.value,
                    })
                  }
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm"
                />
              </label>

              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Maximum Discount (₹)
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.maximumDiscount}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      maximumDiscount: event.target.value,
                    })
                  }
                  placeholder="No maximum"
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm"
                />
              </label>

              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Total Usage Limit
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.usageLimit}
                  onChange={(event) =>
                    setForm({ ...form, usageLimit: event.target.value })
                  }
                  placeholder="Unlimited"
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm"
                />
              </label>

              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Start Date
                <input
                  type="datetime-local"
                  value={form.startsAt}
                  onChange={(event) =>
                    setForm({ ...form, startsAt: event.target.value })
                  }
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-3 py-3 text-sm"
                />
              </label>

              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Expiry Date
                <input
                  type="datetime-local"
                  value={form.expiresAt}
                  onChange={(event) =>
                    setForm({ ...form, expiresAt: event.target.value })
                  }
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-3 py-3 text-sm"
                />
              </label>

              <label className="flex items-center gap-3 self-end border border-[#ded8cd] bg-[#fdfcf9] px-4 py-4 text-xs uppercase tracking-wider text-[#77736c]">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    setForm({ ...form, isActive: event.target.checked })
                  }
                  className="h-4 w-4 accent-[#171614]"
                />
                Active immediately
              </label>
            </div>

            <p className="mt-5 text-xs leading-6 text-[#8a795f]">
              Leave maximum discount and usage limit empty for no limit.
              Dates are optional. Percentage discounts are capped at 100%.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-[#171614] px-7 py-3 text-xs uppercase tracking-widest text-white transition hover:bg-[#a58a5d] disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Coupon"
                    : "Create Coupon"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="border border-[#ded8cd] px-7 py-3 text-xs uppercase tracking-widest hover:border-[#a58a5d]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search coupon code..."
            className="w-full border border-[#ded8cd] bg-white px-5 py-3 text-sm outline-none focus:border-[#a58a5d] sm:max-w-md"
          />

          <button
            onClick={loadCoupons}
            disabled={loading}
            className="border border-[#ded8cd] bg-white px-5 py-3 text-xs uppercase tracking-widest hover:border-[#a58a5d]"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="border border-[#ded8cd] bg-white p-12 text-center text-sm text-[#77736c]">
            Loading coupons from Neon...
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="border border-[#ded8cd] bg-white px-6 py-16 text-center">
            <h2 className="font-serif text-2xl">No Coupons Found</h2>
            <p className="mt-3 text-sm text-[#77736c]">
              Create your first promotional coupon.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredCoupons.map((coupon) => {
              const expired =
                coupon.expiresAt !== null &&
                new Date(coupon.expiresAt) <= new Date();

              const notStarted =
                coupon.startsAt !== null &&
                new Date(coupon.startsAt) > new Date();

              const limitReached =
                coupon.usageLimit !== null &&
                coupon.usedCount >= coupon.usageLimit;

              const available =
                coupon.isActive &&
                !expired &&
                !notStarted &&
                !limitReached;

              return (
                <article
                  key={coupon.id}
                  className="border border-[#ded8cd] bg-white p-5 md:p-7"
                >
                  <div className="flex flex-col justify-between gap-5 xl:flex-row">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-serif text-2xl">
                          {coupon.code}
                        </h2>

                        <span
                          className={`border px-3 py-1 text-[9px] uppercase tracking-widest ${
                            available
                              ? "border-green-200 bg-green-50 text-green-700"
                              : "border-red-200 bg-red-50 text-red-700"
                          }`}
                        >
                          {available ? "Available" : "Unavailable"}
                        </span>
                      </div>

                      <p className="mt-3 text-lg font-medium">
                        {coupon.discountType === "PERCENTAGE"
                          ? `${coupon.discountValue}% OFF`
                          : `${money(coupon.discountValue)} OFF`}
                      </p>

                      <div className="mt-4 grid gap-3 text-sm text-[#77736c] sm:grid-cols-2">
                        <p>
                          Minimum order:{" "}
                          {money(coupon.minimumOrderAmount)}
                        </p>
                        <p>
                          Maximum discount:{" "}
                          {coupon.maximumDiscount === null
                            ? "No maximum"
                            : money(coupon.maximumDiscount)}
                        </p>
                        <p>
                          Usage: {coupon.usedCount} /{" "}
                          {coupon.usageLimit ?? "Unlimited"}
                        </p>
                        <p>
                          Redemption records: {coupon._count.redemptions}
                        </p>
                        <p>Starts: {dateTime(coupon.startsAt)}</p>
                        <p>Expires: {dateTime(coupon.expiresAt)}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-start gap-2 xl:max-w-[270px]">
                      <button
                        onClick={() => editCoupon(coupon)}
                        className="border border-[#ded8cd] px-4 py-3 text-[10px] uppercase tracking-widest hover:border-[#a58a5d]"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => toggleCoupon(coupon)}
                        className="border border-[#ded8cd] px-4 py-3 text-[10px] uppercase tracking-widest hover:border-[#a58a5d]"
                      >
                        {coupon.isActive ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        onClick={() => deleteCoupon(coupon)}
                        className="px-4 py-3 text-[10px] uppercase tracking-widest text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#eee9e0] pt-5">
                    <button
                      onClick={() =>
                        setExpandedId(
                          expandedId === coupon.id ? null : coupon.id,
                        )
                      }
                      className="text-xs uppercase tracking-widest text-[#8a795f] hover:text-[#171614]"
                    >
                      {expandedId === coupon.id
                        ? "Hide Recent Redemptions"
                        : "View Recent Redemptions"}
                    </button>

                    {expandedId === coupon.id && (
                      <div className="mt-5 overflow-x-auto">
                        {coupon.redemptions.length === 0 ? (
                          <p className="text-sm text-[#77736c]">
                            No redemption records available.
                          </p>
                        ) : (
                          <table className="w-full min-w-[600px] text-left text-sm">
                            <thead>
                              <tr className="border-b border-[#ded8cd] text-[10px] uppercase tracking-widest text-[#8a795f]">
                                <th className="py-3">Customer</th>
                                <th className="py-3">Order</th>
                                <th className="py-3">Status</th>
                                <th className="py-3">Date</th>
                              </tr>
                            </thead>
                            <tbody>
                              {coupon.redemptions.map((redemption) => (
                                <tr
                                  key={redemption.id}
                                  className="border-b border-[#eee9e0]"
                                >
                                  <td className="py-4">
                                    {redemption.user.name ||
                                      redemption.user.email ||
                                      "Customer"}
                                    {redemption.user.email && (
                                      <p className="mt-1 text-xs text-[#999187]">
                                        {redemption.user.email}
                                      </p>
                                    )}
                                  </td>
                                  <td className="py-4">
                                    {redemption.order.orderNumber}
                                  </td>
                                  <td className="py-4">
                                    {redemption.status}
                                  </td>
                                  <td className="py-4">
                                    {dateTime(redemption.redeemedAt)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-10 border-t border-[#d8d1c4] pt-5 text-xs leading-6 text-[#999187]">
          Coupon records are stored in your Neon PostgreSQL database.
          Checkout continues to validate coupon dates, minimum order value,
          discount limits and usage limits.
        </div>
      </div>
    </main>
  );
}
