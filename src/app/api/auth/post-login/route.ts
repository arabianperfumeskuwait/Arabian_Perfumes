
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const appUrl = process.env.NEXTAUTH_URL || new URL(request.url).origin;

  const redirectTo = (path: string) => {
    return NextResponse.redirect(new URL(path, appUrl));
  };

  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return redirectTo("/");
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
    return redirectTo("/");
  }

  if (!user.profileCompleted) {
    return redirectTo("/account/complete-profile");
  }

  return redirectTo("/");
}
