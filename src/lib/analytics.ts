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
    fbq?: (...args: unknown[]) => void;
  }
}

type ConsentRecord = {
  analytics?: boolean;
  marketing?: boolean;
  version?: number;
};

type MetaEventParameters = Record<string, unknown>;

type PendingMetaEvent = {
  eventName: string;
  parameters: MetaEventParameters;
  eventId?: string;
};

const pendingMetaEvents: PendingMetaEvent[] = [];

function readConsent(): ConsentRecord | null {
  if (typeof window === "undefined") return null;

  const entry = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("oude-cookie-consent="));

  if (!entry) return null;

  try {
    return JSON.parse(
      decodeURIComponent(entry.slice("oude-cookie-consent=".length)),
    ) as ConsentRecord;
  } catch {
    return null;
  }
}

function hasAnalyticsConsent(): boolean {
  const consent = readConsent();
  return consent?.version === 1 && consent.analytics === true;
}

function hasMarketingConsent(): boolean {
  const consent = readConsent();
  return consent?.version === 1 && consent.marketing === true;
}

export function trackEcommerceEvent(
  eventName: string,
  parameters: Record<string, unknown>,
): void {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(["event", eventName, parameters]);
}

function flushPendingMetaEvents(): void {
  if (typeof window === "undefined") return;

  if (!hasMarketingConsent()) {
    pendingMetaEvents.length = 0;
    return;
  }

  if (typeof window.fbq !== "function") return;

  while (pendingMetaEvents.length > 0) {
    const event = pendingMetaEvents.shift();
    if (!event) continue;

    if (event.eventId) {
      window.fbq("track", event.eventName, event.parameters, {
        eventID: event.eventId,
      });
    } else {
      window.fbq("track", event.eventName, event.parameters);
    }
  }
}

// Retry queued events when the Pixel becomes ready or consent is updated.
if (typeof window !== "undefined") {
  window.addEventListener("oude:meta-pixel-ready", flushPendingMetaEvents);

  window.addEventListener("oude:consent-updated", () => {
    if (hasMarketingConsent()) {
      flushPendingMetaEvents();
    } else {
      pendingMetaEvents.length = 0;
    }
  });
}

export function trackMetaEvent(
  eventName: string,
  parameters: MetaEventParameters = {},
  eventId?: string,
): boolean {
  if (typeof window === "undefined" || !hasMarketingConsent()) {
    return false;
  }

  // Ensure older queued events are sent before the new event.
  flushPendingMetaEvents();

  if (typeof window.fbq !== "function") {
    pendingMetaEvents.push({
      eventName,
      parameters,
      eventId,
    });

    return true;
  }

  if (eventId) {
    window.fbq("track", eventName, parameters, {
      eventID: eventId,
    });
  } else {
    window.fbq("track", eventName, parameters);
  }

  return true;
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