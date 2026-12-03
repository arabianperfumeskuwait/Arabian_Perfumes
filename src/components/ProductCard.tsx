
"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export type PerfumeProduct = {
  id: number;
  slug: string;
  tagline?: string;
  description?: string;
  story?: string;
  storyHighlight?: string;
  character?: string;
  highlights?: string[];
  name: string;
  storyTitle: string;
  nameSub?: string;
  subtitle: string;
  price: number;
  image: string;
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
};

type ProductCardProps = {
  product: PerfumeProduct;
  onAddToBag?: (product: PerfumeProduct) => void;
  collection?: "standard" | "signature" | "concentrated-oil" | "bakhoor";
};

export default function ProductCard({
  product,
  onAddToBag,
  collection,
}: ProductCardProps) {
  const productHref =
    collection === "signature" ||
    product.subtitle === "THE SIGNATURE COLLECTION"
      ? `/signature-collections/${product.slug}`
      : collection === "concentrated-oil"
        ? `/concentrated-oils/${product.slug}`
        : collection === "bakhoor" ||
            product.subtitle === "THE BAKHOOR COLLECTION"
          ? `/bakhoors/${product.slug}`
          : `/products/${product.slug}`;

  return (
    <Link href={productHref} className="block">
      <motion.article
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6 }}
        className="group"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-[#e9e5dc]">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        </div>

        <div className="pb-2 pt-5">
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
        </div>
      </motion.article>
    </Link>
  );
}

export function ProductCarousel({
  products,
  collection,
}: {
  products: PerfumeProduct[];
  collection?: "standard" | "signature" | "concentrated-oil" | "bakhoor";
}) {
  return (
    <div className="product-carousel flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden px-5 pb-5 sm:gap-5 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0">
      {products.map((product) => (
        <div
          key={product.id}
          className="w-[78%] min-w-[78%] snap-start sm:w-[45%] sm:min-w-[45%] md:w-auto md:min-w-0"
        >
          <ProductCard product={product} collection={collection} />
        </div>
      ))}
    </div>
  );
}
