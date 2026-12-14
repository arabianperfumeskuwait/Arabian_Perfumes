"use client";

export type AnalyticsItem = {
  item_id: string;
  item_name: string;
  item_brand?: string;
  item_category?: string;
  item_variant?: string;
  price: number;
  quantity: number;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

type ConsentRecord = {
  analytics?: boolean;
  version?: number;
};

function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;

  const entry = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("oude-cookie-consent="));

  if (!entry) return false;

  try {
    const value = JSON.parse(
      decodeURIComponent(entry.slice("oude-cookie-consent=".length)),
    ) as ConsentRecord;
    return value.version === 1 && value.analytics === true;
  } catch {
    return false;
  }
}

export function trackEcommerceEvent(
  eventName: string,
  parameters: Record<string, unknown>,
): void {
  if (!hasAnalyticsConsent()) return;

  window.dataLayer = window.dataLayer || [];
  // gtag commands are queued in dataLayer until gtag.js is ready.
  window.dataLayer.push(["event", eventName, parameters]);
}

export function toAnalyticsItem(
  product: {
    slug: string;
    name: string;
    subtitle?: string;
    price: number;
    collection?: string;
  },
  selectedSize: string,
  quantity: number,
): AnalyticsItem {
  return {
    item_id: product.slug,
    item_name: product.name,
    item_brand: "ARABIAN PERFUMES",
    item_category: product.collection ?? product.subtitle ?? "Fragrance",
    item_variant: selectedSize,
    price: Number(product.price) || 0,
    quantity,
  };
}
