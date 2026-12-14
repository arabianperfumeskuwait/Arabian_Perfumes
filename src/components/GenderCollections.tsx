
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import type { PerfumeProduct } from "@/components/ProductCard";

type GenderCollectionsProps = {
  products: PerfumeProduct[];
  gender: "MEN" | "WOMEN";
};

const content = {
  MEN: {
    title: "For Him",
    subtitle: "THE COLLECTION FOR HIM",
    description:
      "Discover distinguished fragrances crafted for the modern gentleman, combining depth, character and the art of Arabian perfumery.",
  },
  WOMEN: {
    title: "For Her",
    subtitle: "THE COLLECTION FOR HER",
    description:
      "Explore an elegant selection of captivating fragrances, crafted with exquisite ingredients and inspired by the art of Arabian perfumery.",
  },
};

export default function GenderCollections({
  products,
  gender,
}: GenderCollectionsProps) {
  const collection = content[gender];

  return (
    <main className="min-h-screen bg-[#f7f5f0]">
      <Header />

      <section className="bg-[#eeeae1] px-5 py-8 sm:py-16 md:py-20">
        <div className="container-luxury">
          <div className="mb-8 text-[9px] tracking-[0.16em] uppercase text-[#77736b]">
            <Link href="/">Home</Link>
            <span className="mx-2">/</span>
            <span>{collection.title}</span>
          </div>

          <div className="mb-14 text-center md:mb-20">
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="section-label mb-5"
            >
              ARABIAN PERFUMES
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="heading-serif mb-6 text-4xl md:text-6xl"
            >
              {collection.title}
            </motion.h1>

            <p className="mx-auto max-w-lg text-sm leading-7 text-[#77736b]">
              {collection.description}
            </p>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-8">
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  eagerImage={index === 0}
                />
              ))}
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-[#77736b]">
              No fragrances are currently available in this collection.
            </p>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
