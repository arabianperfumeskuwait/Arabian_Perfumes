
"use client";

import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import type { PerfumeProduct } from "@/components/ProductCard";
import Link from "next/link";

export default function ConcentratedOilCollections({
  products,
}: {
  products: PerfumeProduct[];
}) {
  return (
    <main className="min-h-screen bg-[#f7f5f0]">
      <Header />

      <section className="bg-[#eeeae1] px-5 py-8 sm:py-16 md:py-20">
        <div className="container-luxury">
          <div className="mb-8 text-[9px] tracking-[0.16em] uppercase text-[#77736b]">
            <Link href="/">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/concentrated-oils">
              Concentrated Oils
            </Link>
          </div>

          {/* Collection Heading */}
          <div className="mb-14 text-center md:mb-20">
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="section-label mb-5"
            >
              Concentrated Oils
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="heading-serif mb-6 text-xl md:text-6xl"
            >
              THE STANDARD COLLECTION
            </motion.h1>

            <p className="mx-auto max-w-lg text-sm leading-7 text-[#77736b]">
              Discover the essence of Arabian perfumery through our
              concentrated oils. A luxurious selection of rich,
              long-lasting fragrances crafted for those who appreciate
              timeless elegance and exceptional scent.
            </p>
          </div>

          {/* Concentrated Oil Products Grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-8">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                collection="concentrated-oil"
                eagerImage={index === 0}
              />
            ))}
          </div>

        </div>
      </section>

      <Footer />
    </main>
  );
}
