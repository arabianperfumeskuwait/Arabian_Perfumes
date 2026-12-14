"use client";

import { useEffect } from "react";
import {
  trackEcommerceEvent,
  trackMetaEvent,
  type AnalyticsItem,
} from "@/lib/analytics";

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
      paymentStatus === "PAID" ||
      (paymentMethod === "COD" && paymentStatus === "PENDING");

    if (!completed || !orderNumber || !items.length) return;

    const purchaseId = `purchase-${orderNumber}`;
    const gaKey = `oude-ga4-${purchaseId}`;
    const metaKey = `oude-meta-${purchaseId}`;

    const trackPurchase = () => {
      const consentCookie = document.cookie
        .split(";")
        .map((part) => part.trim())
        .find((part) => part.startsWith("oude-cookie-consent="));

      let consent: {
        version?: number;
        analytics?: boolean;
        marketing?: boolean;
      } | null = null;

      try {
        consent = consentCookie
          ? JSON.parse(
              decodeURIComponent(
                consentCookie.slice("oude-cookie-consent=".length),
              ),
            )
          : null;
      } catch {
        consent = null;
      }

      if (consent?.version !== 1) return;

      const eventItems = items.map((item) => ({ ...item }));

      const eventParameters = {
        transaction_id: orderNumber,
        value,
        currency,
        shipping,
        discount,
        items: eventItems,
      };

      try {
        if (
          consent.analytics === true &&
          localStorage.getItem(gaKey) !== "sent"
        ) {
          trackEcommerceEvent("purchase", eventParameters);
          localStorage.setItem(gaKey, "sent");
        }

        if (
          consent.marketing === true &&
          localStorage.getItem(metaKey) !== "sent" &&
          typeof window.fbq === "function"
        ) {
          trackMetaEvent(
            "Purchase",
            {
              value,
              currency,
              content_type: "product",
              content_ids: eventItems.map((item) => item.item_id),
              contents: eventItems.map((item) => ({
                id: item.item_id,
                quantity: item.quantity,
                item_price: item.price,
              })),
            },
            purchaseId,
          );
          
          localStorage.setItem(metaKey, "sent");
        }
      } catch (error) {
        console.error("Purchase analytics error:", error);
      }
    };

    trackPurchase();

    window.addEventListener("oude:consent-updated", trackPurchase);
    window.addEventListener("oude:meta-pixel-ready", trackPurchase);

    return () => {
      window.removeEventListener("oude:consent-updated", trackPurchase);
      window.removeEventListener("oude:meta-pixel-ready", trackPurchase);
    };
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
