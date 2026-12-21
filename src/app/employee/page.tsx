
import Link from "next/link";
import { redirect } from "next/navigation";
import { getEmployeeAccess } from "@/lib/employee";

export const instant = false;

export default async function EmployeePage() {
  const access = await getEmployeeAccess();

  if (access.status === "unauthenticated") {
    redirect("/?callbackUrl=/employee");
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  return (
    <main className="min-h-screen bg-[#f7f5f0] px-5 py-12 text-[#171614] md:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 flex flex-col justify-between gap-5 border-b border-[#d8d1c4] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#a58a5d]">
              Arabian Perfumes · Employee Portal
            </p>
            <h1 className="font-serif text-4xl md:text-5xl">
              Employee Dashboard
            </h1>
            <p className="mt-3 text-sm text-[#77736c]">
              Manage and process customer orders.
            </p>
            <p className="mt-2 text-xs text-[#999187]">
              {access.session?.user?.email}
            </p>
          </div>

          <Link
            href="/"
            className="text-sm uppercase tracking-widest text-[#77736c] transition hover:text-[#a58a5d]"
          >
            ← Back to Store
          </Link>
        </header>

        <section>
          <h2 className="font-serif text-2xl">Order Management</h2>
          <p className="mt-2 text-sm text-[#77736c]">
            View customer purchases and process order fulfilment.
          </p>

          <div className="mt-7 border border-[#ded8cd] bg-white p-7 transition hover:border-[#b59a69]">
            <h3 className="font-serif text-2xl">Orders & Purchases</h3>
            <p className="mt-3 text-sm leading-6 text-[#77736c]">
              View orders, check payment status, review customer details and
              update delivery progress.
            </p>

            <Link
              href="/employee/orders"
              className="mt-7 inline-flex border border-[#171614] px-6 py-3 text-xs uppercase tracking-[0.2em] transition hover:bg-[#171614] hover:text-white"
            >
              Manage Orders
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
