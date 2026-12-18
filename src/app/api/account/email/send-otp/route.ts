
import { NextResponse } from "next/server";
import { randomInt, createHmac } from "node:crypto";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { resolveMx, resolve4, resolve6 } from "node:dns/promises";

const RESEND_COOLDOWN_SECONDS = 60;
const MAX_DAILY_SENDS = 5;
const OTP_EXPIRY_MINUTES = 5;

function isValidEmailFormat(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function hasMailDomain(domain: string): Promise<boolean> {
  try {
    const mxRecords = await resolveMx(domain);

    if (mxRecords.length > 0) {
      return true;
    }
  } catch {
    // Continue to check whether the domain has an address record.
  }

  const [ipv4, ipv6] = await Promise.allSettled([
    resolve4(domain),
    resolve6(domain),
  ]);

  return (
    (ipv4.status === "fulfilled" && ipv4.value.length > 0) ||
    (ipv6.status === "fulfilled" && ipv6.value.length > 0)
  );
}

function hashOtp(otp: string) {
  const secret = process.env.OTP_HASH_SECRET;

  if (!secret) {
    throw new Error("OTP_HASH_SECRET is not configured.");
  }

  return createHmac("sha256", secret).update(otp).digest("hex");
}

export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Please sign in first." },
        { status: 401 }
      );
    }

    const email = session.user.email.trim().toLowerCase();

    if (!isValidEmailFormat(email)) {
      return NextResponse.json(
        { error: "Please use a valid email address." },
        { status: 400 }
      );
    }

    const emailDomain = email.split("@")[1];

    try {
      const domainExists = await hasMailDomain(emailDomain);

      if (!domainExists) {
        return NextResponse.json(
          {
            error:
              "This email domain does not appear to accept email. Please check your email address.",
          },
          { status: 422 }
        );
      }
    } catch (error) {
      console.error("Email domain validation error:", error);

      return NextResponse.json(
        {
          error: "Unable to validate the email domain right now. Please try again.",
        },
        { status: 503 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        emailVerified: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive || !user.email) {
      return NextResponse.json(
        { error: "Account not found or inactive." },
        { status: 403 }
      );
    }

    if (user.emailVerified) {
      return NextResponse.json(
        { error: "This email address is already verified." },
        { status: 409 }
      );
    }

    const now = new Date();
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const recentCount = await prisma.emailVerification.count({
      where: {
        userId: user.id,
        createdAt: { gte: dayAgo },
      },
    });

    if (recentCount >= MAX_DAILY_SENDS) {
      return NextResponse.json(
        { error: "Daily email verification limit reached. Try again tomorrow." },
        { status: 429 }
      );
    }

    const latest = await prisma.emailVerification.findFirst({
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

    await prisma.emailVerification.create({
      data: {
        userId: user.id,
        email: user.email,
        codeHash: hashOtp(otp),
        expiresAt: new Date(
          now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000
        ),
      },
    });

    await sendEmail({
      to: user.email,
      subject: "Your ARABIAN PERFUMES email verification code",
      text: `Your email verification code is ${otp}. It expires in ${OTP_EXPIRY_MINUTES} minutes. If you did not request this code, you can ignore this email.`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:32px;color:#171614">
          <h2 style="font-weight:400;letter-spacing:2px">ARABIAN PERFUMES</h2>
          <p>Your email verification code is:</p>
          <div style="margin:24px 0;padding:20px;background:#f7f5f0;text-align:center;font-size:32px;letter-spacing:10px;font-weight:bold">
            ${otp}
          </div>
          <p>This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
          <p style="color:#777">If you did not request this code, you can ignore this email.</p>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      message: "Email verification code sent successfully.",
      expiresIn: OTP_EXPIRY_MINUTES * 60,
    });
  } catch (error) {
    console.error("Send email verification OTP error:", error);

    return NextResponse.json(
      { error: "Unable to send the verification email. Please try again." },
      { status: 500 }
    );
  }
}
