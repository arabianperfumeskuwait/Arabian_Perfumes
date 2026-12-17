
import { NextResponse, connection } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import { decryptOtp } from "@/lib/otp-encryption";

const MAX_ATTEMPTS = 5;

function jsonResponse(
  data: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, private",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}

export async function GET() {
  await connection();
  
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return jsonResponse(
        { error: "Please sign in to view your verification code." },
        401
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      return jsonResponse(
        { error: "Account not found or inactive." },
        403
      );
    }

    const verification = await prisma.phoneVerification.findFirst({
      where: {
        userId: user.id,
        verifiedAt: null,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        codeEncrypted: true,
        expiresAt: true,
        attempts: true,
      },
    });

    if (!verification) {
      return jsonResponse(
        { error: "No active verification was found. Please request a new code." },
        404
      );
    }

    const now = new Date();

    if (verification.expiresAt <= now) {
      return jsonResponse(
        { error: "Your verification code has expired. Please request a new one." },
        410
      );
    }

    if (verification.attempts >= MAX_ATTEMPTS) {
      return jsonResponse(
        { error: "The verification attempt limit has been reached. Please request a new code." },
        429
      );
    }

    if (!verification.codeEncrypted) {
      return jsonResponse(
        { error: "The verification code is unavailable. Please request a new one." },
        404
      );
    }

    const otp = decryptOtp(verification.codeEncrypted);

    return jsonResponse({
      success: true,
      otp,
      expiresAt: verification.expiresAt.toISOString(),
    });
  } catch (error) {
    console.error("Active OTP retrieval error:", error);

    return jsonResponse(
      { error: "Unable to retrieve your verification code. Please try again." },
      500
    );
  }
}
