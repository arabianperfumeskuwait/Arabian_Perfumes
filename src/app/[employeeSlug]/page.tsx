
import Link from "next/link";
import { redirect } from "next/navigation";
import { getEmployeeAccessForSlug } from "@/lib/employee";

export const instant = false;

export default async function EmployeeDashboard({
  params,
}: {
  params: Promise<{ employeeSlug: string }>;
}) {
  const { employeeSlug } = await params;
  const access = await getEmployeeAccessForSlug(employeeSlug);

  if (access.status === "unauthenticated") {
    redirect(`/?callbackUrl=/${employeeSlug}`);
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  return (
    <main className="min-h-screen bg-[#f7f5f0] px-5 py-12 text-[#171614] md:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 border-b border-[#d8d1c4] pb-8">
          <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#a58a5d]">
            Arabian Perfumes · Employee Portal
          </p>
          <h1 className="font-serif text-4xl md:text-5xl">
            Welcome, Taher
          </h1>
          <p className="mt-3 text-sm text-[#77736c]">
            {access.session?.user?.email}
          </p>
        </header>

        <section className="border border-[#ded8cd] bg-white p-7">
          <h2 className="font-serif text-2xl">Order Management</h2>
          <p className="mt-3 text-sm text-[#77736c]">
            View customer orders and process delivery progress.
          </p>
          <Link
            href={`/${employeeSlug}/orders`}
            className="mt-7 inline-flex border border-[#171614] px-6 py-3 text-xs uppercase tracking-[0.2em] transition hover:bg-[#171614] hover:text-white"
          >
            Manage Orders
          </Link>
        </section>
      </div>
    </main>
  );
}
