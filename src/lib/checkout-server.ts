
import "server-only";

import { getServerSession } from "next-auth";
import Razorpay from "razorpay";

import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getCheckoutUser() {

  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return null;
  }

  return prisma.user.findUnique({
    where: { email: session.user.email },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      isActive: true,
      marketingConsent: true,
    },
  }).then((user) => (user?.isActive ? user : null));
}

export function getShippingFeePaise(): number {
  const configured = Number(process.env.STORE_SHIPPING_FEE ?? "0");

  if (!Number.isFinite(configured) || configured < 0 || configured > 100000) {
    throw new Error("STORE_SHIPPING_FEE must be a valid INR amount.");
  }

  return Math.round(configured * 100);
}

export async function getShippingFeeForAddress(address: {
  addressLine1: string;
  addressLine2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    throw new Error("Google Maps Routes API key is not configured.");
  }

  if (address.country.trim().toLowerCase() !== "india") {
    throw new Error("Delivery distance calculation is currently available only for Indian addresses.");
  }

  const destination = [
    address.addressLine1,
    address.addressLine2,
    address.landmark,
    address.city,
    address.state,
    address.postalCode,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");

  const response = await fetch(
    "https://routes.googleapis.com/directions/v2:computeRoutes",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "routes.distanceMeters",
      },
      body: JSON.stringify({
        origin: {
          address: "Undri Chowk, Pune, Maharashtra, India",
        },
        destination: {
          address: destination,
        },
        travelMode: "DRIVE",
        routingPreference: "TRAFFIC_UNAWARE",
        units: "METRIC",
      }),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const details = await response.text();
    console.error("Google Routes API error:", details);
    throw new Error("Unable to calculate delivery distance. Please try again.");
  }

  const data = await response.json();
  const distanceMeters = data.routes?.[0]?.distanceMeters;

  if (
    typeof distanceMeters !== "number" ||
    !Number.isFinite(distanceMeters)
  ) {
    throw new Error("No driving route was found for this delivery address.");
  }

  return {
    distanceMeters,
    shippingFeePaise: distanceMeters <= 16000 ? 9900 : 18000,
  };
}

export function paiseToRupees(paise: number): string {
  return (paise / 100).toFixed(2);
}

export async function generateOrderNumber(): Promise<string> {
  const result = await prisma.$queryRaw<Array<{ value: bigint }>>`
    SELECT nextval('"arabian_perfumes_order_number_seq"') AS value
  `;

  if (!result.length) {
    throw new Error("Unable to generate order number.");
  }

  const sequenceNumber = result[0].value.toString();

  const dateParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kuwait",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const parts = Object.fromEntries(
    dateParts.map(({ type, value }) => [type, value]),
  );

  const date =
    `${parts.year}${parts.month}${parts.day}`;

  return `APK-${date}-${sequenceNumber}`;
}

export function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are not configured.");
  }

  return {
    keyId,
    client: new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    }),
  };
}

export function isValidIdempotencyKey(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length >= 16 &&
    value.length <= 100 &&
    /^[a-zA-Z0-9_-]+$/.test(value)
  );
}

export function getFreeDeliveryLaunchAt(): Date {
  const value = process.env.FREE_DELIVERY_LAUNCH_AT;

  if (!value) {
    throw new Error("FREE_DELIVERY_LAUNCH_AT is not configured.");
  }

  const launchAt = new Date(value);

  if (Number.isNaN(launchAt.getTime())) {
    throw new Error("FREE_DELIVERY_LAUNCH_AT is invalid.");
  }

  return launchAt;
}