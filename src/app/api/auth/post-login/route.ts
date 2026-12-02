import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const user = await prisma.user.findUnique({
    where: {
      email: session.user.email,
    },
    select: {
      profileCompleted: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!user.profileCompleted) {
    return NextResponse.redirect(
      new URL("/account/complete-profile", request.url),
    );
  }

  return NextResponse.redirect(new URL("/", request.url));
}