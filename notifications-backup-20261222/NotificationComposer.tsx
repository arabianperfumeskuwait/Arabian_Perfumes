"use client";

import { useEffect, useRef, useState } from "react";

type CampaignResult = {
  audienceCount: number;
  sent: number;
  failed: number;
  removedExpired: number;
  message: string;
};

export default function NotificationComposer() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [url, setUrl] = useState("/");
  const [audienceCount, setAudienceCount] = useState<number | null>(null);
  const [loadingAudience, setLoadingAudience] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CampaignResult | null>(null);
  const submissionLock = useRef(false);

  async function loadAudience() {
    setLoadingAudience(true);
    setError("");

    try {
      const response = await fetch("/api/admin/notifications", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load audience.");
      }

      setAudienceCount(data.audienceCount);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load audience."
      );
    } finally {
      setLoadingAudience(false);
    }
  }

  useEffect(() => {
    void loadAudience();
  }, []);

  const idempotencyKeyRef = useRef<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submissionLock.current) return;

    submissionLock.current = true;

    try {
      setError("");
      setResult(null);

      if (!title.trim() || !message.trim()) {
        setError("Enter both a notification title and message.");
        return;
      }

      if (audienceCount === null || audienceCount === 0) {
        setError("There are currently no opted-in devices.");
        return;
      }

      const confirmed = window.confirm(
        `Send this notification to ${audienceCount} opted-in devices?`,
      );

      if (!confirmed) return;

      setSending(true);

      // Retain the same key for a retry after a network failure.
      idempotencyKeyRef.current ??= crypto.randomUUID();

      const response = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          message,
          url,
          idempotencyKey: idempotencyKeyRef.current,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to send notifications.");
      }

      setResult({
        audienceCount: data.audienceCount,
        sent: data.sent ?? data.campaign?.acceptedCount ?? 0,
        failed: data.failed ?? data.campaign?.failedCount ?? 0,
        removedExpired:
          data.removedExpired ?? data.campaign?.expiredRemoved ?? 0,
        message: data.message,
      });

      // A completed campaign is a new submission.
      if (
        data.campaign?.status === "COMPLETED" ||
        data.campaign?.status === "COMPLETED_WITH_ERRORS"
      ) {
        idempotencyKeyRef.current = null;
        setTitle("");
        setMessage("");
        setUrl("/");
      }

      await loadAudience();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send notifications.",
      );
    } finally {
      submissionLock.current = false;
      setSending(false);
    }
  }

  return (
    <div className="space-y-7">
      <section className="border border-[#ded8cd] bg-white p-6 md:p-8">
        <div className="mb-7">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#a58a5d]">
            Campaign Audience
          </p>

          <div className="mt-3 flex items-end justify-between gap-4">
            <div>
              <p className="font-serif text-4xl">
                {loadingAudience
                  ? "..."
                  : audienceCount?.toLocaleString() ?? "—"}
              </p>

              <p className="mt-2 text-xs text-[#77736c]">
                Devices subscribed to marketing notifications
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadAudience()}
              disabled={loadingAudience || sending}
              className="border border-[#ded8cd] px-4 py-2 text-[10px] uppercase tracking-widest transition hover:border-[#a58a5d] disabled:opacity-50"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="border-t border-[#e8e2d8] pt-6">
          <p className="mb-2 text-xs leading-5 text-[#77736c]">
            Only devices with explicit marketing notification consent are
            included. Email marketing preferences are not used for this
            audience.
          </p>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="border border-[#ded8cd] bg-white p-6 md:p-8"
      >
        <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-[#a58a5d]">
          New Campaign
        </p>

        <h2 className="mb-7 font-serif text-2xl">
          Compose Notification
        </h2>

        <div className="space-y-6">
          <div>
            <label
              htmlFor="notification-title"
              className="mb-2 block text-xs uppercase tracking-widest"
            >
              Notification Title
            </label>

            <input
              id="notification-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={80}
              required
              placeholder="Example: Discover Our New Fragrance"
              className="w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm outline-none focus:border-[#a58a5d]"
            />

            <p className="mt-1 text-right text-[10px] text-[#999187]">
              {title.length}/80
            </p>
          </div>

          <div>
            <label
              htmlFor="notification-message"
              className="mb-2 block text-xs uppercase tracking-widest"
            >
              Notification Message
            </label>

            <textarea
              id="notification-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={240}
              required
              rows={4}
              placeholder="Write your announcement or promotional message..."
              className="w-full resize-y border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm leading-6 outline-none focus:border-[#a58a5d]"
            />

            <p className="mt-1 text-right text-[10px] text-[#999187]">
              {message.length}/240
            </p>
          </div>

          <div>
            <label
              htmlFor="notification-url"
              className="mb-2 block text-xs uppercase tracking-widest"
            >
              Destination Page
            </label>

            <input
              id="notification-url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              maxLength={500}
              required
              placeholder="/collections"
              className="w-full border border-[#ded8cd] bg-[#fdfcf9] px-4 py-3 text-sm outline-none focus:border-[#a58a5d]"
            />

            <p className="mt-2 text-xs text-[#999187]">
              Enter an internal website path, for example /products or
              /collections.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {result && (
          <div
            role="status"
            className="mt-6 border border-[#ded8cd] bg-[#f7f5f0] p-5"
          >
            <h3 className="font-serif text-xl">
              Campaign Processing Complete
            </h3>

            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-2xl font-semibold">{result.audienceCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#77736c]">
                  Audience
                </p>
              </div>

              <div>
                <p className="text-2xl font-semibold">{result.sent}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#77736c]">
                  Accepted
                </p>
              </div>

              <div>
                <p className="text-2xl font-semibold">{result.failed}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#77736c]">
                  Failed
                </p>
              </div>

              <div>
                <p className="text-2xl font-semibold">
                  {result.removedExpired}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-[#77736c]">
                  Expired Removed
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-[#77736c]">
              Accepted means the push provider accepted the message, not that
              the device displayed or the customer opened it.
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={
            sending ||
            loadingAudience ||
            audienceCount === null ||
            audienceCount === 0
          }
          className="mt-8 w-full border border-[#171614] bg-[#171614] px-6 py-4 text-xs uppercase tracking-[0.25em] text-white transition hover:bg-[#a58a5d] hover:border-[#a58a5d] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {sending ? "Sending Notifications..." : "Send Marketing Notification"}
        </button>
      </form>
    </div>
  );
}