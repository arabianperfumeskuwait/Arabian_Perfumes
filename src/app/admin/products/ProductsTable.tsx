
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export type AdminProductRow = {
  id: string;
  createdVia: string;
  slug: string;
  name: string;
  collection: string;
  category: string;
  price: number;
  currency: string;
  stockStatus: string;
  isPublished: boolean;
  isFeatured: boolean;
  updatedAt: string;
};

const collectionLabels: Record<string, string> = {
  standard: "Standard",
  signature: "Signature",
  "concentrated-oil": "Concentrated Oils",
  bakhoor: "Bakhoor",
  impression: "Impression Collection",
  collection: "Collection",
};

function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(price);
}

export default function ProductsTable({
  products,
}: {
  products: AdminProductRow[];
}) {
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState("all");
  const [status, setStatus] = useState("all");
  const router = useRouter();

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete(product: AdminProductRow) {
    if (product.createdVia !== "PRODUCT_FORM") {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${product.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingId(product.id);
    setDeleteError("");

    try {
      const response = await fetch(
        `/api/admin/products/${product.id}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete product.");
      }

      router.refresh();
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Unable to delete product.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.slug.toLowerCase().includes(query);

      const matchesCollection =
        collection === "all" || product.collection === collection;

      const matchesStatus =
        status === "all" ||
        (status === "published" && product.isPublished) ||
        (status === "draft" && !product.isPublished) ||
        (status === "in-stock" && product.stockStatus === "IN_STOCK") ||
        (status === "out-of-stock" &&
          product.stockStatus === "OUT_OF_STOCK");

      return matchesSearch && matchesCollection && matchesStatus;
    });
  }, [products, search, collection, status]);

  const publishedCount = products.filter((product) => product.isPublished).length;
  const draftCount = products.length - publishedCount;
  const outOfStockCount = products.filter(
    (product) => product.stockStatus === "OUT_OF_STOCK",
  ).length;

  return (
    <div>
      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Total Products" value={products.length} />
        <StatCard label="Published" value={publishedCount} />
        <StatCard label="Drafts" value={draftCount} />
        <StatCard label="Out of Stock" value={outOfStockCount} />
      </div>

      <section className="border border-[#e4ded3] bg-white">

        {deleteError && (
          <div
            role="alert"
            className="border-b border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700"
          >
            {deleteError}
          </div>
        )}
        <div className="border-b border-[#e4ded3] p-5 md:p-6">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-2xl">Product Catalogue</h2>
              <p className="mt-1 text-sm text-[#77736c]">
                Search and manage your perfume products.
              </p>
            </div>

            <p className="text-xs uppercase tracking-widest text-[#8b806f]">
              {filteredProducts.length} of {products.length} products
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-[1fr_220px_190px]">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search product name or slug..."
              className="min-w-0 border border-[#d8d1c4] bg-[#faf9f6] px-4 py-3 text-sm outline-none transition focus:border-[#a58a5d]"
            />

            <select
              value={collection}
              onChange={(event) => setCollection(event.target.value)}
              className="border border-[#d8d1c4] bg-[#faf9f6] px-4 py-3 text-sm outline-none focus:border-[#a58a5d]"
            >
              <option value="all">All Collections</option>
              <option value="standard">Standard</option>
              <option value="signature">Signature</option>
              <option value="concentrated-oil">Concentrated Oils</option>
              <option value="bakhoor">Bakhoor</option>
              <option value="impression">Impression Collection</option>
              <option value="collection">Collection</option>
            </select>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="border border-[#d8d1c4] bg-[#faf9f6] px-4 py-3 text-sm outline-none focus:border-[#a58a5d]"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="in-stock">In Stock</option>
              <option value="out-of-stock">Out of Stock</option>
            </select>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <h3 className="font-serif text-xl">No products found</h3>
            <p className="mt-2 text-sm text-[#77736c]">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#faf9f6] text-[10px] uppercase tracking-[0.2em] text-[#8b806f]">
                  <tr>
                    <th className="px-6 py-4 font-medium">Product</th>
                    <th className="px-5 py-4 font-medium">Collection</th>
                    <th className="px-5 py-4 font-medium">Price</th>
                    <th className="px-5 py-4 font-medium">Availability</th>
                    <th className="px-5 py-4 font-medium">Publishing</th>
                    <th className="px-5 py-4 font-medium">Updated</th>
                    <th className="px-5 py-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#eee9e0]">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="transition hover:bg-[#faf9f6]"
                    >
                      <td className="px-6 py-5">
                        <p className="font-serif text-base">{product.name}</p>
                        <p className="mt-1 text-xs text-[#8b806f]">
                          {product.slug}
                        </p>
                      </td>

                      <td className="px-5 py-5 text-sm">
                        {collectionLabels[product.collection] ??
                          product.collection}
                      </td>

                      <td className="px-5 py-5 text-sm tabular-nums">
                        {formatPrice(product.price, product.currency)}
                      </td>

                      <td className="px-5 py-5">
                        <StatusLabel
                          active={product.stockStatus === "IN_STOCK"}
                          positive="In Stock"
                          negative="Out of Stock"
                        />
                      </td>

                      <td className="px-5 py-5">
                        <StatusLabel
                          active={product.isPublished}
                          positive="Published"
                          negative="Draft"
                        />
                      </td>

                      <td className="px-5 py-5 text-xs text-[#77736c]">
                        {new Date(product.updatedAt).toLocaleDateString(
                          "en-IN",
                        )}
                      </td>

                      <td className="px-5 py-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="inline-block border border-[#a58a5d] px-4 py-2 text-[10px] uppercase tracking-widest text-[#826d4c] transition hover:bg-[#a58a5d] hover:text-white"
                          >
                            Edit
                          </Link>

                          {product.createdVia === "PRODUCT_FORM" && (
                            <button
                              type="button"
                              onClick={() => handleDelete(product)}
                              disabled={deletingId === product.id}
                              className="border border-red-300 px-4 py-2 text-[10px] uppercase tracking-widest text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {deletingId === product.id ? "Deleting..." : "Delete"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[#eee9e0] md:hidden">
              {filteredProducts.map((product) => (
                <article key={product.id} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-serif text-lg">{product.name}</h3>
                      <p className="mt-1 break-all text-xs text-[#8b806f]">
                        {product.slug}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-medium">
                      {formatPrice(product.price, product.currency)}
                    </p>
                  </div>

                  <p className="mt-3 text-xs text-[#77736c]">
                    {collectionLabels[product.collection] ??
                      product.collection}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <StatusLabel
                      active={product.stockStatus === "IN_STOCK"}
                      positive="In Stock"
                      negative="Out of Stock"
                    />
                    <StatusLabel
                      active={product.isPublished}
                      positive="Published"
                      negative="Draft"
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="inline-block border border-[#a58a5d] px-5 py-2 text-[10px] uppercase tracking-widest text-[#826d4c] transition hover:bg-[#a58a5d] hover:text-white"
                    >
                      Edit Product
                    </Link>

                    {product.createdVia === "PRODUCT_FORM" && (
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        disabled={deletingId === product.id}
                        className="border border-red-300 px-5 py-2 text-[10px] uppercase tracking-widest text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId === product.id ? "Deleting..." : "Delete"}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-[#8b806f] sm:flex-row">
        <p>Product information is loaded from your database.</p>
        <Link
          href="/admin"
          className="uppercase tracking-widest transition hover:text-[#a58a5d]"
        >
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="border border-[#e4ded3] bg-white p-4 md:p-5">
      <p className="text-[10px] uppercase tracking-[0.18em] text-[#8b806f]">
        {label}
      </p>
      <p className="mt-2 font-serif text-3xl tabular-nums">{value}</p>
    </div>
  );
}

function StatusLabel({
  active,
  positive,
  negative,
}: {
  active: boolean;
  positive: string;
  negative: string;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap border px-2.5 py-1 text-[10px] uppercase tracking-wider ${
        active
          ? "border-[#c8d8c7] bg-[#f1f6f0] text-[#486b48]"
          : "border-[#e2d7c9] bg-[#f8f4ef] text-[#8b684d]"
      }`}
    >
      {active ? positive : negative}
    </span>
  );
}
