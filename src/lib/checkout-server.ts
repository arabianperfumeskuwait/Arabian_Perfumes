
import "server-only";

import { randomUUID } from "node:crypto";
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

export function paiseToRupees(paise: number): string {
  return (paise / 100).toFixed(2);
}

export function generateOrderNumber(): string {
  return `OUD-${Date.now().toString(36).toUpperCase()}-${randomUUID()
    .replace(/-/g, "")
    .slice(0, 6)
    .toUpperCase()}`;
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
