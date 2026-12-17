
import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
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
    const countryCode = String(body.countryCode ?? "");
    const phone = String(body.phone ?? "").replace(/\D/g, "");
    const otp = String(body.otp ?? "").trim();

    if (
      !/^\+\d{1,3}$/.test(countryCode) ||
      !/^\d{6,15}$/.test(phone) ||
      !/^\d{6}$/.test(otp)
    ) {
      return NextResponse.json(
        { error: "Enter a valid phone number and six-digit code." },
        { status: 400 }
      );
    }

    const phoneE164 = `${countryCode}${phone}`;

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, isActive: true },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Account not found or inactive." },
        { status: 403 }
      );
    }

    const now = new Date();

    const verification = await prisma.phoneVerification.findFirst({
      where: {
        userId: user.id,
        phoneE164,
        verifiedAt: null,
        expiresAt: { gt: now },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!verification) {
      return NextResponse.json(
        { error: "No active verification found. Request a new code." },
        { status: 404 }
      );
    }

    if (verification.attempts >= MAX_ATTEMPTS) {
      return NextResponse.json(
        { error: "Too many incorrect attempts. Request a new code." },
        { status: 429 }
      );
    }

    // Atomically consume one verification attempt.
    const attemptUpdate = await prisma.phoneVerification.updateMany({
      where: {
        id: verification.id,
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

    const confirmed = await prisma.phoneVerification.updateMany({
      where: {
        id: verification.id,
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
      message: "Device verification completed successfully.",
    });
  } catch (error) {
    console.error("Device verification error:", error);

    return NextResponse.json(
      { error: "Unable to verify the code. Please try again." },
      { status: 500 }
    );
  }
}
