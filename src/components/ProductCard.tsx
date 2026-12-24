
"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Heart } from "lucide-react";

import { useWishlist } from "@/components/WishlistProvider";

export type PerfumeProduct = {
  id: string | number;
  slug: string;
  collection?: "standard" | "signature" | "concentrated-oil" | "bakhoor" | "impression" | "collection";
  tagline?: string;
  description?: string;
  story?: string;
  storyHighlight?: string;
  character?: string;
  highlights?: string[];
  name: string;
  storyTitle: string;
  storyEyebrow?: string;
  nameSub?: string;
  subtitle: string;
  price: number;
  discountPrice?: number;
  discountAmount?: number;
  image: string;
  accordsImage?: string;
  accordsImageScale?: number;
  accordsImagePositionY?: number;
  galleryImages: string[];
  stockStatus: "IN_STOCK" | "OUT_OF_STOCK";
  volume?: string;
  fragranceDetails: {
    label: string;
    value: string;
  }[];
  mainAccords?: {
    name: string;
    strength: number;
    color: string;
    textColor?: string;
  }[];
  variants?: {
    id: string;
    size: string;
    price: number;
    stock: number;
    sku?: string | null;
  }[];
};

type ProductCardProps = {
  product: PerfumeProduct;
  collection?: "standard" | "signature" | "concentrated-oil" | "bakhoor" | "impression" | "collection";
  eagerImage?: boolean;
};

export default function ProductCard({
  product,
  collection,
  eagerImage = false,
}: ProductCardProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [wishlistBusy, setWishlistBusy] = useState(false);

  const saved = isWishlisted(product.slug);

  const productCollection = product.collection ?? collection;

  const productHref =
    productCollection === "signature" ||
    product.subtitle === "THE SIGNATURE COLLECTION"
      ? `/signature-collections/${product.slug}`
      : productCollection === "concentrated-oil"
        ? `/concentrated-oils/${product.slug}`
        : productCollection === "bakhoor" ||
            product.subtitle === "THE BAKHOOR COLLECTION"
          ? `/bakhoors/${product.slug}`
          : productCollection === "impression" ||
              product.subtitle === "THE IMPRESSION COLLECTION"
            ? `/impression-collection/${product.slug}`
            : productCollection === "collection" ||
                product.subtitle === "THE COLLECTION"
              ? `/collection/${product.slug}`
              : `/products/${product.slug}`;

  const handleWishlistClick = async () => {
    if (wishlistBusy) return;

    setWishlistBusy(true);

    try {
      await toggleWishlist(product, productCollection ?? "standard");
    } catch (error) {
      console.error("Wishlist update failed:", error);
    } finally {
      setWishlistBusy(false);
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6 }}
      className="group"
    >
      {/* PRODUCT IMAGE */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#e9e5dc]">
        <Link href={productHref} className="relative block h-full w-full">
          <Image
            width={800}
            height={1000}
            unoptimized
            src={product.image}
            alt={product.name}
            priority={eagerImage}
            draggable={false}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            onContextMenu={(e) => e.preventDefault()}
          />

          {/* PRODUCT TAGLINE - TOP LEFT */}
          {product.tagline?.trim() && (
            <div
              className={`pointer-events-none absolute left-2 top-2 z-10 px-2 py-1 shadow-sm ${
                product.slug === "dahab"
                  ? "bg-red-600"
                  : "bg-white/95"
              }`}
            >
              <span
                className={`block text-[5px] font-medium uppercase tracking-[0.12em] sm:text-[8px] ${
                  product.slug === "dahab"
                    ? "text-white"
                    : "text-[#8a7658]"
                }`}
              >
                {product.tagline}
              </span>
            </div>
          )}
        </Link>

        {/* WISHLIST BUTTON */}
        <button
          type="button"
          onClick={handleWishlistClick}
          disabled={wishlistBusy}
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={saved}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#f7f5f0]/95 text-[#171614] shadow-sm transition-all duration-300 hover:bg-white disabled:cursor-wait disabled:opacity-60"
        >
          <Heart
            size={19}
            strokeWidth={1.5}
            className={`transition-all duration-300 ${
              saved
                ? "fill-[#b59a69] text-[#b59a69]"
                : "fill-transparent hover:text-[#b59a69]"
            }`}
          />
        </button>
      </div>

      {/* PRODUCT DETAILS */}
      <Link href={productHref} className="block pb-2 pt-5">
        <p className="mb-2 text-[8px] uppercase tracking-[0.16em] text-[#8a8378]">
          {product.subtitle}
        </p>

        <div className="h-[48px]">
          <h3 className="heading-serif mb-0 text-xl leading-tight md:text-2xl">
            {product.name}
          </h3>

          {product.nameSub && (
            <p className="mt-0 text-xs tracking-[0.2em] text-black">
              {product.nameSub}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs tracking-wide">
            ₹{product.price.toLocaleString("en-IN")}
          </span>

          {product.volume && (
            <span className="text-[9px] uppercase tracking-[0.13em] text-[#8a8378]">
              {product.volume}
            </span>
          )}
        </div>
      </Link>
    </motion.article>
  );
}

export function ProductCarousel({
  products,
  collection,
  eagerFirstImage = false,
}: {
  products: PerfumeProduct[];
  collection?: "standard" | "signature" | "concentrated-oil" | "bakhoor" | "impression" | "collection";
  eagerFirstImage?: boolean;
}) {
  return (
    <div className="product-carousel flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden px-5 pb-5 sm:gap-5 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0">
      {products.map((product, index) => (
        <div
          key={product.id}
          className="w-[78%] min-w-[78%] snap-start sm:w-[45%] sm:min-w-[45%] md:w-auto md:min-w-0"
        >
          <ProductCard
            product={product}
            collection={collection}
            eagerImage={eagerFirstImage && index === 0}
          />
        </div>
      ))}
    </div>
  );
}
