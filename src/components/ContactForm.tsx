
"use client";

import { useEffect, useState } from "react";

type CustomerOrder = {
  orderNumber: string;
  status: string;
  createdAt: string;
};

const initialForm = {
  name: "",
  email: "",
  orderNumber: "",
  subject: "General Enquiry",
  message: "",
  website: "",
};

export default function ContactForm() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const updateField = (
    field: keyof typeof initialForm,
    value: string
  ) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setStatus("idle");
    setErrorMessage("");
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status === "loading") return;

    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to send your enquiry.");
      }

      setStatus("success");
      setForm(initialForm);
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      try {
        const response = await fetch("/api/account/orders", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (response.status === 401) {
          if (!cancelled) setIsLoggedIn(false);
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load your orders.");
        }

        const result = await response.json();

        if (!cancelled) {
          setOrders(result.orders ?? []);
          setIsLoggedIn(true);
        }
      } catch (error) {
        if (!cancelled) {
          setOrdersError(
            error instanceof Error
              ? error.message
              : "Unable to load your orders."
          );
        }
      } finally {
        if (!cancelled) setOrdersLoading(false);
      }
    }

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, []);

  const inputClass =
    "mt-2 h-[50px] w-full border border-[#e9e2d8] bg-[#faf9f6] px-4 text-sm text-[#302a23] outline-none transition-colors placeholder:text-[#aaa093] focus:border-[#a17d50]";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#625b51]">
            Full name *
          </label>
          <input
            id="contact-name"
            required
            maxLength={100}
            autoComplete="name"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="Your name"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="contact-email" className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#625b51]">
            Email address *
          </label>
          <input
            id="contact-email"
            required
            type="email"
            maxLength={254}
            autoComplete="email"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#625b51]">
          Subject *
        </label>
        <select
          id="contact-subject"
          value={form.subject}
          onChange={(e) => updateField("subject", e.target.value)}
          className={inputClass}
        >
          <option>General Enquiry</option>
          <option>Order Enquiry</option>
          <option>Payment Issue</option>
          <option>Shipping & Delivery</option>
          <option>Return or Exchange</option>
          <option>Product Information</option>
          <option>Account Assistance</option>
          <option>Other</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="contact-order"
          className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#625b51]"
        >
          Select an order{" "}
          <span className="font-normal normal-case tracking-normal text-[#a49b8f]">
            (Optional)
          </span>
        </label>

        <div className="relative">
          <select
            id="contact-order"
            value={form.orderNumber}
            onChange={(e) => updateField("orderNumber", e.target.value)}
            disabled={!isLoggedIn || ordersLoading || orders.length === 0}
            className={`${inputClass} appearance-none pr-11 disabled:cursor-not-allowed disabled:opacity-60`}
          >
            <option value="">
              {ordersLoading
                ? "Loading your orders..."
                : !isLoggedIn
                  ? "Sign in to view your orders"
                  : orders.length === 0
                    ? "No orders found"
                    : "General enquiry — No order"}
            </option>

            {orders.map((order) => (
              <option key={order.orderNumber} value={order.orderNumber}>
                {order.orderNumber} —{" "}
                {new Date(order.createdAt).toLocaleDateString("en-IN")} —{" "}
                {order.status.replace(/_/g, " ")}
              </option>
            ))}
          </select>

          <svg
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#a17d50]"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>

        {ordersError && (
          <p className="mt-2 text-xs text-red-600">{ordersError}</p>
        )}

        {!isLoggedIn && !ordersLoading && !ordersError && (
          <p className="mt-2 text-[11px] leading-5 text-[#92897e]">
            Sign in to your account to select an existing order.
            You can still submit a general enquiry.
          </p>
        )}

        {isLoggedIn && orders.length > 0 && (
          <p className="mt-2 text-[11px] leading-5 text-[#92897e]">
            Select the order related to your enquiry.
          </p>
        )}

        {isLoggedIn && orders.length === 0 && !ordersLoading && (
          <p className="mt-2 text-[11px] leading-5 text-[#92897e]">
            No previous orders were found in your account.
          </p>
        )}
      </div>

      <div>
        <label htmlFor="contact-message" className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#625b51]">
          Your message *
        </label>
        <textarea
          id="contact-message"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          value={form.message}
          onChange={(e) => updateField("message", e.target.value)}
          placeholder="How can we assist you?"
          className="mt-2 w-full resize-y border border-[#e9e2d8] bg-[#faf9f6] px-4 py-4 text-sm leading-7 text-[#302a23] outline-none transition-colors placeholder:text-[#aaa093] focus:border-[#a17d50]"
        />
        <p className="mt-2 text-right text-[10px] text-[#a49b8f]">
          {form.message.length}/5000
        </p>
      </div>

      {/* Honeypot field */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => updateField("website", e.target.value)}
        />
      </div>

      {status === "success" && (
        <p role="status" className="border border-[#c8d9c5] bg-[#f1f7ef] p-4 text-sm text-[#42613d]">
          Your enquiry has been sent successfully. Thank you for contacting Arabian Perfumes.
        </p>
      )}

      {status === "error" && (
        <p role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="flex min-h-[54px] w-full items-center justify-center gap-4 bg-[#9b7950] px-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#302a23] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "loading" ? "Sending..." : "Send Enquiry"}
        {status !== "loading" && <span>→</span>}
      </button>

      <p className="text-center text-[10px] leading-5 text-[#a49b8f]">
        Please do not include passwords, card numbers or other sensitive payment information.
      </p>
    </form>
  );
}
