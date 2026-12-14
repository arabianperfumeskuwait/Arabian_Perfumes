
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  interest: string | null;
  temperature: string;
  status: string;
  notes: string | null;
  nextFollowUp: string | null;
  createdAt: string;
};

type Props = {
  temperature: "HOT" | "COLD";
};

const statuses = [
  "NEW",
  "CONTACTED",
  "FOLLOW_UP",
  "CONVERTED",
  "LOST",
];

export default function LeadsManager({ temperature }: Props) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    interest: "",
    notes: "",
    temperature,
  });

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/leads?temperature=${temperature}`,
        { cache: "no-store" },
      );

      if (!response.ok) {
        throw new Error("Unable to load leads.");
      }

      const result = await response.json();
      setLeads(result.leads);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, [temperature]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadLeads();
  }, [loadLeads]);

  const filteredLeads = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return leads;

    return leads.filter((lead) =>
      [
        lead.name,
        lead.phone,
        lead.email ?? "",
        lead.interest ?? "",
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [leads, search]);

  async function createLead(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "Unable to create lead.");
      }

      setForm({
        name: "",
        phone: "",
        email: "",
        interest: "",
        notes: "",
        temperature,
      });
      setShowForm(false);
      await loadLeads();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateLead(id: string, updates: Record<string, string | null>) {
    setError("");

    try {
      const response = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "Unable to update lead.");
      }

      await loadLeads();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    }
  }

  async function deleteLead(id: string) {
    if (!window.confirm("Are you sure you want to delete this lead?")) {
      return;
    }

    setError("");

    try {
      const response = await fetch(`/api/admin/leads/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "Unable to delete lead.");
      }

      await loadLeads();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    }
  }

  const isHot = temperature === "HOT";

  return (
    <main className="min-h-screen bg-[#f7f5f0] px-5 py-10 text-[#171614] md:px-12">
      <div className="mx-auto max-w-6xl">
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
              {isHot ? "Hot Leads" : "Cold Leads"}
            </h1>

            <p className="mt-3 text-sm text-[#77736c]">
              {isHot
                ? "Prioritise customers with strong purchase interest."
                : "Nurture potential customers and build lasting relationships."}
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-[#171614] px-6 py-3 text-xs uppercase tracking-[0.18em] text-white transition hover:bg-[#a58a5d]"
          >
            {showForm ? "Close Form" : "+ Add Lead"}
          </button>
        </div>

        {/* Lead category navigation */}
        <div className="mb-8 flex flex-wrap gap-3">
          <Link
            href="/admin/leads/hot"
            className={`border px-5 py-3 text-xs uppercase bg-white text-[#171614] tracking-widest ${
              isHot
                ? "border-[#171614] bg-[#171614] text-white"
                : "border-[#ded8cd] bg-white"
            }`}
          >
            🔥 Hot Leads
          </Link>

          <Link
            href="/admin/leads/cold"
            className={`border px-5 py-3 text-xs uppercase bg-white text-[#171614] tracking-widest ${
              !isHot
                ? "border-[#171614] bg-[#171614] text-white"
                : "border-[#ded8cd] bg-white"
            }`}
          >
            ❄ Cold Leads
          </Link>
        </div>

        {/* Add lead form */}
        {showForm && (
          <form
            onSubmit={createLead}
            className="mb-8 border border-[#ded8cd] bg-white p-6 md:p-8"
          >
            <h2 className="mb-6 font-serif text-2xl">Add New Lead</h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Customer Name <span className="text-red-500">*</span>
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm text-[#171614] outline-none focus:border-[#a58a5d]"
                  placeholder="Full name"
                />
              </label>

              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Phone Number <span className="text-red-500">*</span>
                <input
                  required
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm text-[#171614] outline-none focus:border-[#a58a5d]"
                  placeholder="Phone number"
                />
              </label>

              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Email
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm text-[#171614] outline-none focus:border-[#a58a5d]"
                  placeholder="customer@example.com"
                />
              </label>

              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Product Interest
                <input
                  value={form.interest}
                  onChange={(e) =>
                    setForm({ ...form, interest: e.target.value })
                  }
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm text-[#171614] outline-none focus:border-[#a58a5d]"
                  placeholder="Perfume or collection"
                />
              </label>

              <label className="text-xs uppercase tracking-wider text-[#77736c]">
                Lead Type
                <select
                  value={form.temperature}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      temperature: e.target.value === "HOT" ? "HOT" : "COLD",
                    })
                  }
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm text-[#171614] outline-none focus:border-[#a58a5d]"
                >
                  <option value="HOT">Hot Lead</option>
                  <option value="COLD">Cold Lead</option>
                </select>
              </label>

              <label className="text-xs uppercase tracking-wider text-[#77736c] sm:col-span-2">
                Notes
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) =>
                    setForm({ ...form, notes: e.target.value })
                  }
                  className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm text-[#171614] outline-none focus:border-[#a58a5d]"
                  placeholder="Customer requirements, enquiry details..."
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-6 bg-[#171614] px-7 py-3 text-xs uppercase tracking-widest text-white hover:bg-[#a58a5d] disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Lead"}
            </button>
          </form>
        )}

        {/* Search and count */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, email or interest..."
            className="w-full border border-[#ded8cd] bg-white px-5 py-3 text-sm outline-none focus:border-[#a58a5d] sm:max-w-md"
          />

          <p className="text-xs uppercase tracking-widest text-[#8a795f]">
            {filteredLeads.length} Leads
          </p>
        </div>

        {error && (
          <p role="alert" className="mb-5 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* Lead list */}
        {loading ? (
          <div className="border border-[#ded8cd] bg-white p-10 text-center text-sm text-[#77736c]">
            Loading leads...
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="border border-[#ded8cd] bg-white px-6 py-16 text-center">
            <p className="font-serif text-2xl">No Leads Found</p>
            <p className="mt-3 text-sm text-[#77736c]">
              Add a customer lead to start managing your enquiries.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredLeads.map((lead) => (
              <article
                key={lead.id}
                className="border border-[#ded8cd] bg-white p-5 md:p-7"
              >
                <div className="flex flex-col justify-between gap-5 lg:flex-row">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-serif text-2xl">
                        {lead.name}
                      </h3>

                      <span
                        className={`border px-3 py-1 text-[9px] uppercase tracking-widest ${
                          isHot
                            ? "border-orange-200 bg-orange-50 text-orange-700"
                            : "border-sky-200 bg-sky-50 text-sky-700"
                        }`}
                      >
                        {lead.temperature} LEAD
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-sm text-[#77736c]">
                      <p>Phone: {lead.phone}</p>
                      {lead.email && <p>Email: {lead.email}</p>}
                      {lead.interest && <p>Interest: {lead.interest}</p>}
                      {lead.notes && <p>Notes: {lead.notes}</p>}
                    </div>

                    <p className="mt-4 text-[10px] uppercase tracking-wider text-[#a58a5d]">
                      Added {new Date(lead.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex w-full flex-col gap-3 lg:max-w-[240px]">
                    <label className="text-[10px] uppercase tracking-widest text-[#77736c]">
                      Lead Status
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          updateLead(lead.id, { status: e.target.value })
                        }
                        className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-3 py-3 text-xs"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status.replaceAll("_", " ")}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="text-[10px] uppercase tracking-widest text-[#77736c]">
                      Next Follow-up
                      <input
                        type="date"
                        value={
                          lead.nextFollowUp
                            ? new Date(lead.nextFollowUp)
                                .toISOString()
                                .slice(0, 10)
                            : ""
                        }
                        onChange={(e) =>
                          updateLead(lead.id, {
                            nextFollowUp: e.target.value
                              ? new Date(
                                  `${e.target.value}T12:00:00`,
                                ).toISOString()
                              : null,
                          })
                        }
                        className="mt-2 w-full border border-[#ded8cd] bg-[#fdfcf9] px-3 py-3 text-xs"
                      />
                    </label>

                    <button
                      onClick={() =>
                        updateLead(lead.id, {
                          temperature: isHot ? "COLD" : "HOT",
                        })
                      }
                      className="border border-[#ded8cd] px-3 py-3 text-[10px] uppercase tracking-widest transition hover:border-[#a58a5d]"
                    >
                      Move to {isHot ? "Cold" : "Hot"} Leads
                    </button>

                    <button
                      onClick={() => deleteLead(lead.id)}
                      className="px-3 py-2 text-[10px] uppercase tracking-widest text-red-600 hover:bg-red-50"
                    >
                      Delete Lead
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
