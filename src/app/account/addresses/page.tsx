export const instant = false;

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AddressManager from "@/components/AddressManager";

export default async function AddressesPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: {
      email: session.user.email,
    },
    select: {
      id: true,
      isActive: true,
      profileCompleted: true,
      name: true,
      email: true,
    },
  });

  if (!user || !user.isActive || !user.profileCompleted) {
    redirect("/account/complete-profile");
  }

  const addresses = await prisma.address.findMany({
    where: {
      userId: user.id,
    },
    orderBy: [
      { isDefault: "desc" },
      { createdAt: "desc" },
    ],
  });

  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#171614]">
      <Header />

      <section className="container-luxury py-12 sm:py-16 lg:py-20">
        <div className="mb-12 max-w-2xl">
          <p className="mb-4 text-xs tracking-[0.35em] text-[#b59a69]">
            ARABIAN PERFUMES
          </p>

          <h1 className="font-serif text-3xl font-light tracking-wide sm:text-4xl">
            My Addresses
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#77736c]">
            Manage your saved delivery addresses and choose
            where your next fragrance experience arrives.
          </p>
        </div>

        <AddressManager
          initialAddresses={addresses.map((address) => ({
            id: address.id,
            label: address.label,
            fullName: address.fullName,
            phone: address.phone,
            addressLine1: address.addressLine1,
            addressLine2: address.addressLine2,
            landmark: address.landmark,
            city: address.city,
            state: address.state,
            postalCode: address.postalCode,
            country: address.country,
            isDefault: address.isDefault,
          }))}
          customerName={user.name ?? ""}
          customerEmail={user.email ?? ""}
        />
      </section>

      <Footer />
    </main>
  );
}
