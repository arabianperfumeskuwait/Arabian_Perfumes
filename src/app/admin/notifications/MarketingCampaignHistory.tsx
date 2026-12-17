
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Campaign = {
  id: string;
  title: string;
  message: string;
  url: string;
  status: string;
  audienceCount: number;
  acceptedCount: number;
  failedCount: number;
  expiredRemoved: number;
  error: string | null;
  createdAt: string;
  completedAt: string | null;
};

type Recipient = {
  id: string;
  userId: string | null;
  pushSubscriptionId: string;
  notificationId: string | null;
  status: string;
  providerStatusCode: number | null;
  error: string | null;
  acceptedAt: string | null;
  createdAt: string;
  user: {
    name: string | null;
    email: string | null;
  } | null;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatDate(value: string | null) {
  if (!value) return "—";

  return dateFormatter.format(new Date(value));
}

function statusClass(status: string) {
  switch (status) {
    case "COMPLETED":
    case "ACCEPTED":
      return "border-green-200 bg-green-50 text-green-800";

    case "PROCESSING":
    case "PENDING":
      return "border-amber-200 bg-amber-50 text-amber-800";

    case "COMPLETED_WITH_ERRORS":
    case "FAILED":
      return "border-red-200 bg-red-50 text-red-800";

    case "EXPIRED":
      return "border-orange-200 bg-orange-50 text-orange-800";

    default:
      return "border-gray-200 bg-gray-50 text-gray-700";
  }
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex border px-2.5 py-1 text-[9px] font-medium uppercase tracking-wider ${statusClass(status)}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

export default function MarketingCampaignHistory() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCampaign, setSelectedCampaign] =
    useState<Campaign | null>(null);

  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [recipientPagination, setRecipientPagination] =
    useState<Pagination | null>(null);

  const [recipientPage, setRecipientPage] = useState(1);
  const [recipientFilter, setRecipientFilter] = useState("ALL");

  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (filter !== "ALL") {
        params.set("status", filter);
      }

      const response = await fetch(
        `/api/admin/marketing-campaigns?${params.toString()}`,
        { cache: "no-store" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load campaigns.");
      }

      setCampaigns(data.campaigns);
      setPagination(data.pagination);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load campaign history.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  const detailRequestId = useRef(0);

  const loadRecipients = useCallback(async () => {
    if (!selectedCampaign) return;

    const requestId = ++detailRequestId.current;

    setLoadingDetails(true);
    setDetailsError("");

    try {
      const params = new URLSearchParams({
        page: String(recipientPage),
        limit: "20",
      });

      if (recipientFilter !== "ALL") {
        params.set("status", recipientFilter);
      }

      const response = await fetch(
        `/api/admin/marketing-campaigns/${encodeURIComponent(selectedCampaign.id)}?${params.toString()}`,
        { cache: "no-store" },
      );

      const data = await response.json();

      if (requestId !== detailRequestId.current) return;

      if (!response.ok) {
        throw new Error(data.error || "Unable to load recipients.");
      }

      setSelectedCampaign(data.campaign);
      setRecipients(data.recipients);
      setRecipientPagination(data.pagination);
    } catch (err) {
      if (requestId !== detailRequestId.current) return;

      setDetailsError(
        err instanceof Error
          ? err.message
          : "Unable to load recipient details.",
      );
    } finally {
      if (requestId === detailRequestId.current) {
        setLoadingDetails(false);
      }
    }
  }, [selectedCampaign?.id, recipientPage, recipientFilter]);

  useEffect(() => {
    void loadCampaigns();
  }, [loadCampaigns]);

  useEffect(() => {
    void loadRecipients();
  }, [loadRecipients]);

  function openCampaign(campaign: Campaign) {
    detailRequestId.current++;
    setSelectedCampaign(campaign);
    setRecipientPage(1);
    setRecipientFilter("ALL");
    setRecipients([]);
    setRecipientPagination(null);
    setDetailsError("");
  }

  function closeCampaign() {
    detailRequestId.current++;
    setSelectedCampaign(null);
    setRecipients([]);
    setRecipientPagination(null);
  }

  return (
    <section className="border border-[#ded8cd] bg-white p-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#a58a5d]">
            Marketing
          </p>

          <h2 className="mt-2 font-serif text-2xl">
            Campaign History
          </h2>

          <p className="mt-2 text-xs text-[#77736c]">
            Review campaign activity and individual device delivery results.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadCampaigns()}
          disabled={loading}
          className="border border-[#ded8cd] px-4 py-2 text-[10px] uppercase tracking-widest transition hover:border-[#a58a5d] disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh History"}
        </button>
      </div>

      <div className="mt-7 flex flex-wrap gap-2">
        {[
          "ALL",
          "PROCESSING",
          "COMPLETED",
          "COMPLETED_WITH_ERRORS",
          "FAILED",
        ].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => {
              setPage(1);
              setFilter(status);
            }}
            className={`border px-3 py-2 text-[9px] uppercase tracking-wider transition ${
              filter === status
                ? "border-[#171614] bg-[#171614] text-white"
                : "border-[#ded8cd] text-[#77736c] hover:border-[#a58a5d]"
            }`}
          >
            {status === "ALL" ? "All Campaigns" : status.replaceAll("_", " ")}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-12 text-center text-sm text-[#77736c]">
          Loading campaign history...
        </p>
      ) : campaigns.length === 0 ? (
        <div className="border-t border-[#e8e2d8] py-12 text-center">
          <p className="font-serif text-xl">No campaigns found</p>
          <p className="mt-2 text-xs text-[#77736c]">
            Completed and processing campaigns will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {campaigns.map((campaign) => (
            <article
              key={campaign.id}
              className="border border-[#e8e2d8] p-4 md:p-5"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-serif text-lg">
                      {campaign.title}
                    </h3>

                    <StatusBadge status={campaign.status} />
                  </div>

                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-[#77736c]">
                    {campaign.message}
                  </p>

                  <p className="mt-3 text-[10px] text-[#999187]">
                    {formatDate(campaign.createdAt)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openCampaign(campaign)}
                  className="shrink-0 border border-[#ded8cd] px-4 py-2 text-[10px] uppercase tracking-widest transition hover:border-[#a58a5d]"
                >
                  View Details
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#e8e2d8] pt-4 sm:grid-cols-4">
                <div>
                  <p className="font-serif text-2xl">
                    {campaign.audienceCount.toLocaleString()}
                  </p>
                  <p className="text-[9px] uppercase tracking-wider text-[#77736c]">
                    Audience
                  </p>
                </div>

                <div>
                  <p className="font-serif text-2xl">
                    {campaign.acceptedCount.toLocaleString()}
                  </p>
                  <p className="text-[9px] uppercase tracking-wider text-[#77736c]">
                    Accepted
                  </p>
                </div>

                <div>
                  <p className="font-serif text-2xl">
                    {campaign.failedCount.toLocaleString()}
                  </p>
                  <p className="text-[9px] uppercase tracking-wider text-[#77736c]">
                    Failed
                  </p>
                </div>

                <div>
                  <p className="font-serif text-2xl">
                    {campaign.expiredRemoved.toLocaleString()}
                  </p>
                  <p className="text-[9px] uppercase tracking-wider text-[#77736c]">
                    Expired Removed
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between border-t border-[#e8e2d8] pt-5">
          <p className="text-xs text-[#77736c]">
            Page {pagination.page} of {pagination.totalPages}
            {" · "}
            {pagination.total} campaigns
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="border border-[#ded8cd] px-3 py-2 text-xs disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={page >= pagination.totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="border border-[#ded8cd] px-3 py-2 text-xs disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {selectedCampaign && (
        <div className="mt-8 border-t border-[#ded8cd] pt-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#a58a5d]">
                Campaign Details
              </p>

              <h3 className="mt-2 font-serif text-xl">
                {selectedCampaign.title}
              </h3>

              <p className="mt-2 text-xs text-[#77736c]">
                Created: {formatDate(selectedCampaign.createdAt)}
              </p>

              <p className="mt-1 text-xs text-[#77736c]">
                Completed: {formatDate(selectedCampaign.completedAt)}
              </p>
            </div>

            <button
              type="button"
              onClick={closeCampaign}
              className="border border-[#ded8cd] px-4 py-2 text-[10px] uppercase tracking-widest hover:border-[#a58a5d]"
            >
              Close Details
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="bg-[#f7f5f0] p-4">
              <p className="font-serif text-2xl">
                {selectedCampaign.audienceCount}
              </p>
              <p className="text-[9px] uppercase tracking-wider text-[#77736c]">
                Audience
              </p>
            </div>

            <div className="bg-[#f7f5f0] p-4">
              <p className="font-serif text-2xl">
                {selectedCampaign.acceptedCount}
              </p>
              <p className="text-[9px] uppercase tracking-wider text-[#77736c]">
                Accepted
              </p>
            </div>

            <div className="bg-[#f7f5f0] p-4">
              <p className="font-serif text-2xl">
                {selectedCampaign.failedCount}
              </p>
              <p className="text-[9px] uppercase tracking-wider text-[#77736c]">
                Failed
              </p>
            </div>

            <div className="bg-[#f7f5f0] p-4">
              <p className="font-serif text-2xl">
                {selectedCampaign.expiredRemoved}
              </p>
              <p className="text-[9px] uppercase tracking-wider text-[#77736c]">
                Expired
              </p>
            </div>
          </div>

          {selectedCampaign.error && (
            <div className="mt-5 border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {selectedCampaign.error}
            </div>
          )}

          <div className="mt-7">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h4 className="font-serif text-lg">
                Recipient Delivery Records
              </h4>

              <select
                aria-label="Filter recipients by delivery status"
                value={recipientFilter}
                onChange={(event) => {
                  setRecipientPage(1);
                  setRecipientFilter(event.target.value);
                }}
                className="border border-[#ded8cd] bg-white px-3 py-2 text-xs"
              >
                <option value="ALL">All recipients</option>
                <option value="PENDING">Pending</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="FAILED">Failed</option>
                <option value="EXPIRED">Expired</option>
              </select>
            </div>

            {detailsError && (
              <div
                role="alert"
                className="mt-4 border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              >
                {detailsError}
              </div>
            )}

            {loadingDetails ? (
              <p className="py-8 text-center text-sm text-[#77736c]">
                Loading recipient records...
              </p>
            ) : recipients.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#77736c]">
                No recipient records found.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto border border-[#e8e2d8]">
                <table className="w-full min-w-[720px] text-left">
                  <thead className="bg-[#f7f5f0]">
                    <tr className="text-[9px] uppercase tracking-wider text-[#77736c]">
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Device ID</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Provider Code</th>
                      <th className="px-4 py-3">Accepted At</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#e8e2d8]">
                    {recipients.map((recipient) => (
                      <tr key={recipient.id}>
                        <td className="px-4 py-4">
                          <p className="text-xs">
                            {recipient.user?.name || "Guest / Unknown"}
                          </p>
                          <p className="mt-1 text-[10px] text-[#999187]">
                            {recipient.user?.email || "No email available"}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <span
                            title={recipient.pushSubscriptionId}
                            className="font-mono text-[10px]"
                          >
                            {recipient.pushSubscriptionId.slice(0, 12)}...
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <StatusBadge status={recipient.status} />
                        </td>

                        <td className="px-4 py-4 text-xs">
                          {recipient.providerStatusCode ?? "—"}
                        </td>

                        <td className="px-4 py-4 text-[10px] text-[#77736c]">
                          {formatDate(recipient.acceptedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {recipients.some((recipient) => recipient.error) && (
                  <div className="border-t border-[#e8e2d8] p-4">
                    <p className="mb-3 text-[9px] uppercase tracking-wider text-[#77736c]">
                      Delivery Errors
                    </p>

                    {recipients
                      .filter((recipient) => recipient.error)
                      .map((recipient) => (
                        <div
                          key={recipient.id}
                          className="mb-2 text-xs text-red-700"
                        >
                          <span className="font-mono">
                            {recipient.pushSubscriptionId.slice(0, 12)}:
                          </span>{" "}
                          {recipient.error}
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {recipientPagination &&
              recipientPagination.totalPages > 1 && (
                <div className="mt-5 flex items-center justify-between">
                  <p className="text-xs text-[#77736c]">
                    Page {recipientPagination.page} of{" "}
                    {recipientPagination.totalPages}
                    {" · "}
                    {recipientPagination.total} recipients
                  </p>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={recipientPage <= 1 || loadingDetails}
                      onClick={() =>
                        setRecipientPage((current) => current - 1)
                      }
                      className="border border-[#ded8cd] px-3 py-2 text-xs disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <button
                      type="button"
                      disabled={
                        recipientPage >= recipientPagination.totalPages ||
                        loadingDetails
                      }
                      onClick={() =>
                        setRecipientPage((current) => current + 1)
                      }
                      className="border border-[#ded8cd] px-3 py-2 text-xs disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
          </div>
        </div>
      )}
    </section>
  );
}
