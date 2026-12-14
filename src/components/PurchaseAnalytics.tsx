"use client";

import { useEffect } from "react";
import { trackEcommerceEvent, type AnalyticsItem } from "@/lib/analytics";

type PurchaseAnalyticsProps = {
  orderNumber: string;
  paymentStatus: string;
  paymentMethod: string;
  currency: string;
  value: number;
  shipping: number;
  discount: number;
  items: AnalyticsItem[];
};

export default function PurchaseAnalytics({
  orderNumber,
  paymentStatus,
  paymentMethod,
  currency,
  value,
  shipping,
  discount,
  items,
}: PurchaseAnalyticsProps) {
  useEffect(() => {
    const completed =
      paymentStatus === "PAID" || paymentMethod === "COD";
    if (!completed || !orderNumber || !items.length) return;

    const storageKey = `oude-ga4-purchase-${orderNumber}`;
    try {
      if (sessionStorage.getItem(storageKey) === "sent") return;
      trackEcommerceEvent("purchase", {
        transaction_id: orderNumber,
        value,
        currency,
        shipping,
        discount,
        items,
      });
      // Only mark after dispatching while analytics consent is active.
      const consentCookie = document.cookie
        .split(";")
        .map((part) => part.trim())
        .find((part) => part.startsWith("oude-cookie-consent="));
      const consent = consentCookie
        ? JSON.parse(decodeURIComponent(consentCookie.slice("oude-cookie-consent=".length)))
        : null;
      if (consent?.version === 1 && consent?.analytics === true) {
        sessionStorage.setItem(storageKey, "sent");
      }
    } catch {
      // Analytics must never interfere with order confirmation.
    }
  }, [
    orderNumber,
    paymentStatus,
    paymentMethod,
    currency,
    value,
    shipping,
    discount,
    items,
  ]);

  return null;
}
