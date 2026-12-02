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
  category: string;
  volume?: string;
  fragranceDetails: {
    label: string;
    value: string;
  }[];
};

type ProductCardProps = {
  product: PerfumeProduct;
  onAddToBag?: (product: PerfumeProduct) => void;
};

export default function ProductCard({
  product,
  onAddToBag,
}: ProductCardProps) {

  return (
    <Link href={`/products/${product.slug}`} className="block">
    <motion.article
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6 }}
      className="group"
    >
      <div className="relative overflow-hidden bg-[#e9e5dc] aspect-[4/5]">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />

        <div className="absolute top-0 left-2">
          <span className="bg-[#f7f5f0]/90 px-1 py-0 text-[8px] tracking-[0.17em] uppercase">
            {product.category}
          </span>
        </div>
      </div>

      <div className="pt-5 pb-2">
        <p className="text-[9px] tracking-[0.16em] uppercase text-[#8a8378] mb-2">
          {product.subtitle}
        </p>

        <div className="h-[48px]">
          <h3 className="heading-serif text-xl md:text-2xl mb-0 leading-tight">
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
            <span className="text-[9px] tracking-[0.13em] uppercase text-[#8a8378]">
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
}: {
  products: PerfumeProduct[];
}) {
  return (
    <div className="product-carousel flex gap-4 overflow-x-auto overflow-y-hidden snap-x snap-mandatory px-5 pb-5 sm:gap-5 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0">
      {products.map((product) => (
        <div
          key={product.id}
          className="w-[78%] min-w-[78%] snap-start sm:w-[45%] sm:min-w-[45%] md:w-auto md:min-w-0"
        >
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}