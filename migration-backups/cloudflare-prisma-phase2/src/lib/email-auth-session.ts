
import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SESSION_MAX_AGE = 30 * 24 * 60 * 60;

export async function createEmailAuthSession(userId: string) {
  const sessionToken = randomBytes(32).toString("hex");

  const expires = new Date(
    Date.now() + SESSION_MAX_AGE * 1000
  );

  await prisma.session.create({
    data: {
      sessionToken,
      userId,
      expires,
    },
  });

  const response = NextResponse.json({
    success: true,
  });

  const secure = process.env.NODE_ENV === "production";

  response.cookies.set({
    name: secure
      ? "__Secure-next-auth.session-token"
      : "next-auth.session-token",
    value: sessionToken,
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    expires,
  });

  return response;
}
