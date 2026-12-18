
import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

const MAX_ATTEMPTS = 5;

function hashOtp(otp: string) {
  const secret = process.env.OTP_HASH_SECRET;

  if (!secret) {
    throw new Error("OTP_HASH_SECRET is not configured.");
  }

  return createHmac("sha256", secret).update(otp).digest("hex");
}

function hashesMatch(first: string, second: string) {
  const firstBuffer = Buffer.from(first, "hex");
  const secondBuffer = Buffer.from(second, "hex");

  return (
    firstBuffer.length === secondBuffer.length &&
    timingSafeEqual(firstBuffer, secondBuffer)
  );
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Please sign in first." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const otp = String(body.otp ?? "").trim();

    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: "Enter your six-digit email verification code." },
        { status: 400 }
      );
    }

    const email = session.user.email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        isActive: true,
        emailVerified: true,
      },
    });

    if (!user || !user.isActive || !user.email) {
      return NextResponse.json(
        { error: "Account not found or inactive." },
        { status: 403 }
      );
    }

    if (user.emailVerified) {
      return NextResponse.json({
        success: true,
        verified: true,
        message: "Email address is already verified.",
      });
    }

    const now = new Date();

    const verification = await prisma.emailVerification.findFirst({
      where: {
        userId: user.id,
        email: user.email,
        verifiedAt: null,
        expiresAt: { gt: now },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!verification) {
      return NextResponse.json(
        { error: "No active email verification found. Request a new code." },
        { status: 404 }
      );
    }

    if (verification.attempts >= MAX_ATTEMPTS) {
      return NextResponse.json(
        { error: "Too many incorrect attempts. Request a new code." },
        { status: 429 }
      );
    }

    const attemptUpdate = await prisma.emailVerification.updateMany({
      where: {
        id: verification.id,
        userId: user.id,
        verifiedAt: null,
        expiresAt: { gt: now },
        attempts: { lt: MAX_ATTEMPTS },
      },
      data: {
        attempts: { increment: 1 },
      },
    });

    if (attemptUpdate.count !== 1) {
      return NextResponse.json(
        { error: "Verification limit reached. Request a new code." },
        { status: 429 }
      );
    }

    const submittedHash = hashOtp(otp);

    if (!hashesMatch(verification.codeHash, submittedHash)) {
      return NextResponse.json(
        {
          error: "Incorrect verification code.",
          remainingAttempts: Math.max(
            0,
            MAX_ATTEMPTS - verification.attempts - 1
          ),
        },
        { status: 400 }
      );
    }

    const verifiedAt = new Date();

    const confirmed = await prisma.emailVerification.updateMany({
      where: {
        id: verification.id,
        userId: user.id,
        verifiedAt: null,
        expiresAt: { gt: verifiedAt },
        attempts: { lte: MAX_ATTEMPTS },
      },
      data: {
        verifiedAt,
      },
    });

    if (confirmed.count !== 1) {
      return NextResponse.json(
        { error: "Verification expired. Request a new code." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      verified: true,
      message: "Email address verified successfully.",
    });
  } catch (error) {
    console.error("Email OTP verification error:", error);

    return NextResponse.json(
      { error: "Unable to verify the email code. Please try again." },
      { status: 500 }
    );
  }
}
