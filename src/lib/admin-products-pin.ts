
import "server-only";

import {
  createHash,
  createHmac,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";

export const PRODUCTS_PIN_COOKIE = "admin-products-access";
export const PRODUCTS_PIN_DURATION = 15 * 60;

function getSigningSecret() {
  const secret = process.env.NEXTAUTH_SECRET;

  if (!secret) {
    throw new Error("NEXTAUTH_SECRET is not configured.");
  }

  return secret;
}

export function verifyProductsPin(pin: string): boolean {
  const key = "ADMIN_PRODUCTS_PIN";
  const configuredPin = process.env[key];

  if (
    !configuredPin ||
    !/^\d{4}$/.test(configuredPin) ||
    !/^\d{4}$/.test(pin)
  ) {
    return false;
  }

  const submittedHash = createHash("sha256")
    .update(pin)
    .digest();

  const configuredHash = createHash("sha256")
    .update(configuredPin)
    .digest();

  return timingSafeEqual(submittedHash, configuredHash);
}

export function createProductsPinToken(): string {
  const expiresAt = Date.now() + PRODUCTS_PIN_DURATION * 1000;

  const signature = createHmac("sha256", getSigningSecret())
    .update(`products-access:${expiresAt}`)
    .digest("hex");

  return `${expiresAt}.${signature}`;
}

export async function hasProductsPinAccess(): Promise<boolean> {
  const cookieStore = await cookies();

  const token = cookieStore.get(PRODUCTS_PIN_COOKIE)?.value;

  if (!token) return false;

  const [expiresAtText, signature, extra] = token.split(".");

  if (extra !== undefined || !expiresAtText || !signature) {
    return false;
  }

  const expiresAt = Number(expiresAtText);

  if (
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= Date.now() ||
    !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return false;
  }

  try {
    const expectedSignature = createHmac(
      "sha256",
      getSigningSecret(),
    )
      .update(`products-access:${expiresAt}`)
      .digest();

    const receivedSignature = Buffer.from(signature, "hex");

    return timingSafeEqual(
      receivedSignature,
      expectedSignature,
    );
  } catch {
    return false;
  }
}
