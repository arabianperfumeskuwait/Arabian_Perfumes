
"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Trash2, ArrowRight } from "lucide-react";
import { useWishlist } from "@/components/WishlistProvider";

const collectionRoutes = {
  standard: "/products",
  signature: "/signature-collections",
  "concentrated-oil": "/concentrated-oils",
  bakhoor: "/bakhoors",
  impression: "/impression-collection",
  collection: "/collection",
} as const;

export default function WishlistPage() {
  const { items, loading, removeFromWishlist } = useWishlist();

  return (
    <main className="min-h-screen bg-[#f7f5f0]">
      <section className="border-b border-[#ded9d0] px-5 py-16 text-center md:py-24">
        <div className="mb-8 text-[9px] tracking-[0.16em] uppercase text-[#77736b]">
          <Link href="/">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/wishlist">
            Wishlist
          </Link>
        </div>

        <Heart
          size={27}
          strokeWidth={1.2}
          className="mx-auto mb-5 text-[#9a8259]"
        />

        <p className="mb-4 text-[9px] uppercase tracking-[0.25em] text-[#9a8259]">
          Your personal collection
        </p>

        <h1 className="heading-serif text-4xl md:text-6xl">
          My Wishlist
        </h1>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-[#77736b]">
          A collection of fragrances you love, saved for whenever
          you wish to discover them again.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 md:py-16">
        {loading ? (
          <div className="py-20 text-center text-sm text-[#77736b]">
            Loading your wishlist...
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center">
            <Heart
              size={35}
              strokeWidth={1.2}
              className="mx-auto mb-5 text-[#9a8259]"
            />

            <h2 className="heading-serif text-3xl">
              Your wishlist is waiting
            </h2>

            <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-[#77736b]">
              You haven&apos;t saved any fragrances yet. Explore our
              collections and discover something exceptional.
            </p>

            <Link
              href="/standard-collections"
              className="mt-8 inline-flex items-center gap-3 bg-[#9a8259] px-8 py-4 text-[10px] uppercase tracking-[0.17em] text-white transition-colors hover:bg-[#7a6a49]"
            >
              Explore fragrances
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between border-b border-[#ded9d0] pb-5">
              <p className="text-[10px] uppercase tracking-[0.17em] text-[#77736b]">
                {items.length} {items.length === 1 ? "fragrance" : "fragrances"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6">
              {items.map((item) => {
                const productHref =
                  `${collectionRoutes[item.collection]}/${item.slug}`;

                return (
                  <article key={item.slug} className="group">
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#e9e5dc]">
                      <Link href={productHref}>
                        {item.image ? (
                          <Image
                            width={800}
                      height={1000}
                      unoptimized

                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-[#8a8378]">
                            Image unavailable
                          </div>
                        )}
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          void removeFromWishlist(item.slug).catch(
                            (error) => {
                              console.error(
                                "Unable to remove wishlist item:",
                                error,
                              );
                            },
                          );
                        }}
                        aria-label={`Remove ${item.name} from wishlist`}
                        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#f7f5f0]/95 text-[#9a8259] shadow-sm transition-colors hover:bg-white"
                      >
                        <Trash2 size={17} strokeWidth={1.4} />
                      </button>
                    </div>

                    <div className="pt-4">
                      <p className="mb-2 text-[8px] uppercase tracking-[0.15em] text-[#8a8378]">
                        {item.subtitle}
                      </p>

                      <Link href={productHref}>
                        <h2 className="heading-serif text-lg leading-tight md:text-xl">
                          {item.name}
                        </h2>
                      </Link>

                      <p className="mt-3 text-xs text-[#9a8259]">
                        ₹{item.price.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
