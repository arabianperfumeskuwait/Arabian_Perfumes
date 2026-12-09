
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminAccess } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import ProductsTable, {
  type AdminProductRow,
} from "./ProductsTable";
import { hasProductsPinAccess } from "@/lib/admin-products-pin";

export const instant = false;

export default async function AdminProductsPage() {
  await connection();

  const access = await getAdminAccess();

  if (access.status === "unauthenticated") {
    redirect("/?callbackUrl=/admin/products");
  }

  if (access.status === "forbidden") {
    redirect("/");
  }

  const hasPinAccess = await hasProductsPinAccess();

  if (!hasPinAccess) {
    redirect("/admin");
  }

  const records = await prisma.product.findMany({
    select: {
      id: true,
      createdVia: true,
      slug: true,
      name: true,
      collection: true,
      category: true,
      price: true,
      currency: true,
      stockStatus: true,
      isPublished: true,
      isFeatured: true,
      updatedAt: true,
    },
    orderBy: [
      { updatedAt: "desc" },
      { name: "asc" },
    ],
  });

  const products: AdminProductRow[] = records.map((product) => ({
    ...product,
    price: product.price.toNumber(),
    updatedAt: product.updatedAt.toISOString(),
  }));

  return (
    <main className="min-h-screen bg-[#f7f5f0] px-5 py-10 text-[#171614] md:px-12 md:py-14">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 border-b border-[#d8d1c4] pb-8">
          <Link
            href="/admin"
            className="mb-7 inline-block text-xs uppercase tracking-widest text-[#77736c] transition hover:text-[#a58a5d]"
          >
            ← Back to Administration
          </Link>

          <p className="mb-3 text-xs uppercase tracking-[0.35em] text-[#a58a5d]">
            Arabian Perfumes Administration
          </p>

          <h1 className="font-serif text-4xl md:text-5xl">
            Products
          </h1>

          <p className="mt-3 text-sm text-[#77736c]">
            Manage your luxury perfume catalogue.
          </p>
        </header>

        <ProductsTable products={products} />
      </div>
    </main>
  );
}
