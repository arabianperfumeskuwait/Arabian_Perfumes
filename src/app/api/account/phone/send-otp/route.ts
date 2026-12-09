
import { NextResponse } from "next/server";
import { randomInt, createHmac } from "node:crypto";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { webpush } from "@/lib/web-push";
import { encryptOtp } from "@/lib/otp-encryption";

const RESEND_COOLDOWN_SECONDS = 60;
const MAX_DAILY_SENDS = 5;
const OTP_EXPIRY_MINUTES = 5;

function hashOtp(otp: string) {
  const secret = process.env.OTP_HASH_SECRET;

  if (!secret) {
    throw new Error("OTP_HASH_SECRET is not configured.");
  }

  return createHmac("sha256", secret).update(otp).digest("hex");
}

export async function POST(request: Request) {
  let verificationId: string | null = null;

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

    if (!/^\+\d{1,3}$/.test(countryCode) || !/^\d{6,15}$/.test(phone)) {
      return NextResponse.json(
        { error: "Enter a valid phone number." },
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

    const subscriptions = await prisma.pushSubscription.findMany({
      where: { userId: user.id },
    });

    if (subscriptions.length === 0) {
      return NextResponse.json(
        {
          error:
            "No registered notification device found. Enable notifications and try again.",
        },
        { status: 409 }
      );
    }

    const now = new Date();
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const recentCount = await prisma.phoneVerification.count({
      where: {
        userId: user.id,
        createdAt: { gte: dayAgo },
      },
    });

    if (recentCount >= MAX_DAILY_SENDS) {
      return NextResponse.json(
        { error: "Daily verification limit reached. Try again tomorrow." },
        { status: 429 }
      );
    }

    const latest = await prisma.phoneVerification.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    if (
      latest &&
      now.getTime() - latest.createdAt.getTime() <
        RESEND_COOLDOWN_SECONDS * 1000
    ) {
      return NextResponse.json(
        { error: "Please wait before requesting another code." },
        { status: 429 }
      );
    }

    const otp = randomInt(100000, 1000000).toString();

    const verification = await prisma.phoneVerification.create({
      data: {
        userId: user.id,
        phoneE164,
        codeHash: hashOtp(otp),
        codeEncrypted: encryptOtp(otp),
        expiresAt: new Date(
          now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000
        ),
      },
      select: { id: true },
    });

    verificationId = verification.id;

    // Never include the OTP itself in the push notification.
    // The customer opens the authenticated verification page to view it.
    const payload = JSON.stringify({
      title: "Arabian Perfumes",
      body: "Your phone number verification is pending. Please visit your account to complete the verification process securely.",
      icon: "/images/Logo.png",
      badge: "/images/Logo.png",
      tag: "arabian-perfumes-account-verification",
      url: "/account/complete-profile?verification=1",
    });

    const results = await Promise.allSettled(
      subscriptions.map(async (subscription) => {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth,
            },
          },
          payload
        );
      })
    );

    const successfulDeliveries = results.filter(
      (result) => result.status === "fulfilled"
    ).length;

    const staleEndpoints = results.flatMap((result, index) => {
      if (result.status !== "rejected") return [];

      const statusCode = result.reason?.statusCode;

      if (statusCode === 404 || statusCode === 410) {
        return [subscriptions[index].endpoint];
      }

      console.error("Push delivery failed:", statusCode || result.reason);
      return [];
    });

    if (staleEndpoints.length > 0) {
      await prisma.pushSubscription.deleteMany({
        where: {
          endpoint: { in: staleEndpoints },
        },
      });
    }

    if (successfulDeliveries === 0) {
      await prisma.phoneVerification.delete({
        where: { id: verification.id },
      });

      verificationId = null;

      return NextResponse.json(
        {
          error:
            "Unable to deliver the notification. Please register this device again and retry.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Verification notification sent to your registered device.",
      expiresIn: OTP_EXPIRY_MINUTES * 60,
    });
  } catch (error) {
    if (verificationId) {
      await prisma.phoneVerification
        .deleteMany({
          where: { id: verificationId },
        })
        .catch(() => undefined);
    }

    console.error("Send device verification notification error:", error);

    return NextResponse.json(
      {
        error: "Unable to send the verification notification. Please try again.",
      },
      { status: 500 }
    );
  }
}
