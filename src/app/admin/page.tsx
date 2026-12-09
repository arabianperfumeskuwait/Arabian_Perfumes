
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminAccess } from "@/lib/admin";
import ProductsPinButton from "@/components/admin/ProductsPinButton";

export const instant = false;

const adminSections = [
  {
    title: "Products",
    description: "Create, edit, publish and manage perfume products.",
    href: "/admin/products",
    action: "Manage Products",
  },
  {
    title: "Add Product",
    description: "Add a new perfume to your product catalogue.",
    href: "/admin/products/new",
    action: "Create Product",
  },
  {
    title: "Orders & Purchases",
    description:
      "View customer purchases, manage orders, check payments and track deliveries.",
    href: "/admin/orders",
    action: "Manage Orders",
  },
];

export default async function AdminPage() {
  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    redirect("/?callbackUrl=/admin");
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  return (
    <main className="min-h-screen bg-[#f7f5f0] px-5 py-12 text-[#171614] md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 flex flex-col justify-between gap-5 border-b border-[#d8d1c4] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#a58a5d]">
              Arabian Perfumes Administration
            </p>

            <h1 className="font-serif text-4xl md:text-5xl">
              Admin Dashboard
            </h1>

            <p className="mt-3 text-sm text-[#77736c]">
              Manage your luxury perfume store.
            </p>
          </div>

          <Link
            href="/"
            className="text-sm uppercase tracking-widest text-[#77736c] transition hover:text-[#a58a5d]"
          >
            ← Back to Store
          </Link>
        </div>

        <div className="mb-8">
          <h2 className="font-serif text-2xl">Store Management</h2>

          <p className="mt-2 text-sm text-[#77736c]">
            Select an area to manage your catalogue and customer orders.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {adminSections.map((section) => (
            <div
              key={section.title}
              className="border border-[#ded8cd] bg-white p-7 transition hover:border-[#b59a69]"
            >
              <h3 className="font-serif text-2xl">
                {section.title}
              </h3>

              <p className="mt-3 min-h-12 text-sm leading-6 text-[#77736c]">
                {section.description}
              </p>

              {section.title === "Products" ? (
                <ProductsPinButton
                  href={section.href}
                  label={section.action}
                />
              ) : (
                <Link
                  href={section.href}
                  className="mt-7 inline-flex border border-[#171614] bg-transparent px-6 py-3 text-xs uppercase tracking-[0.2em] transition hover:bg-[#171614] hover:text-white"
                >
                  {section.action}
                </Link>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-[#d8d1c4] pt-6 text-xs text-[#999187]">
          Arabian Perfumes Admin Panel
        </div>
      </div>
    </main>
  );
}
