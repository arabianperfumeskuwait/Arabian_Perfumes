export const instant = false;

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import CompleteProfileForm from "@/components/CompleteProfileForm";
import { connection } from "next/server";

export default async function CompleteProfilePage() {
  await connection();

  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: {
      email: session.user.email,
    },
  });

  if (!user || !user.isActive) {
    redirect("/");
  }

  if (user.profileCompleted) {
    redirect("/");
  }

  const activeEmailVerification = await prisma.emailVerification.findFirst({
    where: {
      userId: user.id,
      email: user.email!,
      verifiedAt: { not: null },
      expiresAt: { gt: new Date() },
    },
    select: { id: true },
  });

  const initialEmailVerified = Boolean(
    user.emailVerified || activeEmailVerification
  );

  const nameParts = (user.name ?? "").trim().split(/\s+/);
  const firstName = user.firstName || nameParts[0] || "";
  const lastName =
    user.lastName || nameParts.slice(1).join(" ") || "";

  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#171614]">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-20">
        <header className="mb-12 text-center">
          <p className="mb-5 text-xs tracking-[0.35em] text-[#b59a69]">
            ARABIAN PERFUMES
          </p>

          <h1 className="font-serif text-3xl font-light tracking-wide sm:text-4xl">
            Complete Your Account
          </h1>

          <p className="mt-4 text-sm text-[#77736c]">
            A few details to complete your personal experience.
          </p>
        </header>

        <CompleteProfileForm
          email={user.email ?? session.user.email}
          firstName={firstName}
          lastName={lastName}
          initialEmailVerified={initialEmailVerified}
        />
      </div>
    </main>
  );
}
