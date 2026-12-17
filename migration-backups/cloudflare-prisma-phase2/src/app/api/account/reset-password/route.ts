
import { NextResponse } from "next/server";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const token =
      typeof body.token === "string" ? body.token : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^[a-f0-9]{64}$/i.test(token)
    ) {
      return NextResponse.json(
        { error: "Invalid or expired reset link." },
        { status: 400 }
      );
    }

    if (password.length < 8 || password.length > 72) {
      return NextResponse.json(
        { error: "Password must contain between 8 and 72 characters." },
        { status: 400 }
      );
    }

    const hashedToken = createHash("sha256")
      .update(token)
      .digest("hex");

    const identifier = `password-reset:${email}`;

    const result = await prisma.$transaction(async (tx) => {
      const verification = await tx.verificationToken.findFirst({
        where: {
          identifier,
          token: hashedToken,
          expires: { gt: new Date() },
        },
      });

      if (!verification) {
        return false;
      }

      const user = await tx.user.findUnique({
        where: { email },
        select: { id: true, isActive: true },
      });

      if (!user || !user.isActive) {
        return false;
      }

      const passwordHash = await bcrypt.hash(password, 12);

      await tx.user.update({
        where: { id: user.id },
        data: { passwordHash },
      });

      await tx.verificationToken.delete({
        where: { token: hashedToken },
      });

      await tx.verificationToken.deleteMany({
        where: { identifier },
      });

      return true;
    });

    if (!result) {
      return NextResponse.json(
        { error: "Invalid or expired reset link." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Your password has been reset successfully.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return NextResponse.json(
      { error: "Unable to reset your password. Please try again." },
      { status: 500 }
    );
  }
}
