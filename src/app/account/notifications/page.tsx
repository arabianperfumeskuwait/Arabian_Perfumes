
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Bell, CheckCheck, ChevronLeft, ChevronRight } from "lucide-react";

type CustomerNotification = {
  id: string;
  type: string;
  title: string;
  message: string;
  url: string | null;
  readAt: string | null;
  createdAt: string;
};

type NotificationsResponse = {
  notifications: CustomerNotification[];
  total: number;
  unreadCount: number;
  page: number;
  totalPages: number;
};

const PAGE_SIZE = 12;

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<CustomerNotification[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async (pageNumber: number) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/account/notifications?page=${pageNumber}&limit=${PAGE_SIZE}`,
        { cache: "no-store" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to load notifications.",
        );
      }

      const result = data as NotificationsResponse;

      setNotifications(result.notifications ?? []);
      setTotal(result.total ?? 0);
      setUnreadCount(result.unreadCount ?? 0);
      setTotalPages(Math.max(1, result.totalPages ?? 1));
      setPage(result.page ?? pageNumber);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications(page);
  }, [page, loadNotifications]);

  async function markNotificationAsRead(notificationId: string) {
    const notification = notifications.find(
      (item) => item.id === notificationId,
    );

    if (!notification || notification.readAt) return;

    try {
      const response = await fetch("/api/account/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ notificationId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to update notification.",
        );
      }

      if (data.updatedCount > 0) {
        setNotifications((current) =>
          current.map((item) =>
            item.id === notificationId
              ? { ...item, readAt: new Date().toISOString() }
              : item,
          ),
        );

        setUnreadCount((current) => Math.max(0, current - 1));
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update notification.",
      );
    }
  }

  async function markAllAsRead() {
    if (unreadCount === 0) return;

    try {
      const response = await fetch("/api/account/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ markAllRead: true }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to update notifications.",
        );
      }

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          readAt: item.readAt || new Date().toISOString(),
        })),
      );

      setUnreadCount((current) =>
        Math.max(0, current - (data.updatedCount ?? 0)),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update notifications.",
      );
    }
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#29251f]">
      <Header />

      <section className="mx-auto min-h-[65vh] max-w-5xl px-5 py-10 md:px-8 md:py-16">
        <Link
          href="/"
          className="text-[10px] uppercase tracking-[0.16em] text-[#8a795f] transition-colors hover:text-black"
        >
          ← Continue shopping
        </Link>

        <div className="mt-8 flex flex-col justify-between gap-5 border-b border-[#ded9d0] pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[9px] uppercase tracking-[0.3em] text-[#a58a5d]">
              ARABIAN PERFUMES
            </p>

            <h1 className="heading-serif text-4xl md:text-5xl">
              Notifications
            </h1>

            <p className="mt-3 text-xs text-[#77736b]">
              {total} total notifications · {unreadCount} unread
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Bell size={23} strokeWidth={1.2} />

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="flex items-center gap-2 border border-[#cfc5b5] px-4 py-3 text-[9px] uppercase tracking-[0.12em] transition-colors hover:border-[#9a8259] hover:bg-[#eee9df]"
              >
                <CheckCheck size={14} />
                Mark all as read
              </button>
            )}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-sm text-[#77736b]">
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-20 text-center">
            <Bell
              size={36}
              strokeWidth={1.2}
              className="mx-auto mb-5 text-[#9a8259]"
            />

            <h2 className="heading-serif text-2xl">
              No notifications yet
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#77736b]">
              Updates about your orders and ARABIAN PERFUMES
              experience will appear here.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-6 divide-y divide-[#ded9d0] border-y border-[#ded9d0]">
              {notifications.map((notification) => (
                <article
                  key={notification.id}
                  className={`relative flex gap-4 px-3 py-6 transition-colors ${
                    !notification.readAt
                      ? "bg-[#f0ede6]"
                      : "bg-transparent"
                  }`}
                >
                  <div className="mt-1 shrink-0">
                    <span
                      className={`block h-2.5 w-2.5 rounded-full ${
                        notification.readAt
                          ? "bg-[#d5cec2]"
                          : "bg-[#9a8259]"
                      }`}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="heading-serif text-xl">
                      {notification.title}
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-[#77736b]">
                      {notification.message}
                    </p>

                    <p className="mt-3 text-[9px] uppercase tracking-wide text-[#aaa297]">
                      {formatDate(notification.createdAt)}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-5">
                      {notification.url && (
                        <button
                          type="button"
                          onClick={() => {
                            void markNotificationAsRead(notification.id);
                            window.location.href = notification.url!;
                          }}
                          className="text-[10px] uppercase tracking-[0.12em] text-[#9a8259] underline underline-offset-4 hover:text-black"
                        >
                          View details
                        </button>
                      )}

                      {!notification.readAt && (
                        <button
                          type="button"
                          onClick={() =>
                            void markNotificationAsRead(notification.id)
                          }
                          className="text-[10px] uppercase tracking-[0.12em] text-[#77736b] underline underline-offset-4 hover:text-black"
                        >
                          Mark as read
                        </button>
                      )}

                      {notification.readAt && (
                        <span className="text-[9px] uppercase tracking-[0.12em] text-[#aaa297]">
                          Read
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-7 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="text-[10px] text-[#77736b]">
                Showing {(page - 1) * PAGE_SIZE + 1}
                {"–"}
                {Math.min(page * PAGE_SIZE, total)} of {total}
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((current) => current - 1)}
                  className="flex items-center gap-2 border border-[#d8d0c4] px-4 py-3 text-[9px] uppercase tracking-[0.12em] transition-colors hover:bg-[#eee9df] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                  Previous
                </button>

                <span className="text-xs text-[#77736b]">
                  {page} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages || loading}
                  onClick={() => setPage((current) => current + 1)}
                  className="flex items-center gap-2 border border-[#d8d0c4] px-4 py-3 text-[9px] uppercase tracking-[0.12em] transition-colors hover:bg-[#eee9df] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <Footer />
    </main>
  );
}
