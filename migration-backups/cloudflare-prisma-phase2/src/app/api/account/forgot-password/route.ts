
import { NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

const TOKEN_LIFETIME_MS = 30 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254
    ) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        email: true,
        isActive: true,
      },
    });

    console.log("Password reset account check:", {
      userFound: !!user,
      isActive: user?.isActive,
      hasPasswordHash: user ? "Not checked" : false,
    });

    // Always return the same response to avoid revealing registered emails.
    if (!user || !user.isActive) {
      return NextResponse.json({
        success: true,
        message:
          "If an account exists for this email, a reset link will be sent.",
      });
    }

    const rawToken = randomBytes(32).toString("hex");
    const hashedToken = createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const identifier = `password-reset:${email}`;
    const expires = new Date(Date.now() + TOKEN_LIFETIME_MS);

    // Invalidate previous reset links for this email.
    await prisma.verificationToken.deleteMany({
      where: { identifier },
    });

    await prisma.verificationToken.create({
      data: {
        identifier,
        token: hashedToken,
        expires,
      },
    });

    const baseUrl =
      process.env.AUTH_URL ||
      process.env.NEXTAUTH_URL ||
      process.env.NEXT_PUBLIC_SITE_URL;

    if (!baseUrl) {
      throw new Error("The application URL is not configured.");
    }

    const resetUrl = new URL("/reset-password", baseUrl);
    resetUrl.searchParams.set("token", rawToken);
    resetUrl.searchParams.set("email", email);

    console.log("Attempting password reset email through Gmail SMTP.");

    await sendEmail({
      to: email,
      subject: "Reset your ARABIAN PERFUMES password",
      text: [
        "We received a request to reset your password.",
        "",
        `Reset your password using this link: ${resetUrl.toString()}`,
        "",
        "This link expires in 30 minutes.",
        "If you did not request this, you can ignore this email.",
      ].join("\n"),
      html: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#171614;line-height:1.6">
          <h2 style="font-weight:400;letter-spacing:2px">ARABIAN PERFUMES</h2>
          <h3>Reset your password</h3>
          <p>We received a request to reset your account password.</p>
          <p style="margin:28px 0">
            <a href="${resetUrl.toString()}"
              style="background:#171614;color:#fff;padding:14px 24px;text-decoration:none;display:inline-block">
              Reset Password
            </a>
          </p>
          <p>This link expires in 30 minutes.</p>
          <p>If you did not request a password reset, you can safely ignore this email.</p>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      message:
        "If an account exists for this email, a reset link will be sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return NextResponse.json(
      { error: "Unable to process your request. Please try again." },
      { status: 500 }
    );
  }
}
