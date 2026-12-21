
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import type { PerfumeProduct } from "@/components/ProductCard";

type CollectionPageProps = {
  products: PerfumeProduct[];
};

export default function CollectionPage({
  products,
}: CollectionPageProps) {
  return (
    <main className="min-h-screen bg-[#f7f5f0]">
      <Header />

      <section className="bg-[#eeeae1] px-5 py-8 sm:py-16 md:py-20">
        <div className="container-luxury">
          {/* BREADCRUMB */}
          <div className="mb-8 text-[9px] uppercase tracking-[0.16em] text-[#77736b]">
            <Link href="/">Home</Link>
            <span className="mx-2">/</span>
            <span>Luxury Collection</span>
          </div>

          {/* COLLECTION HEADING */}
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
              className="heading-serif mb-6 text-3xl md:text-6xl"
            >
              LUXURY COLLECTION
            </motion.h1>

            <p className="mx-auto max-w-lg text-sm leading-7 text-[#77736b]">
              Explore a considered selection of fragrances, each created to
              express its own character through distinctive notes and lasting
              elegance.
            </p>
          </div>

          {/* PRODUCTS */}
          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-8">
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  collection="collection"
                  eagerImage={index < 4}
                />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
              <h2 className="heading-serif text-2xl">
                Coming Soon
              </h2>

              <p className="mt-3 text-sm text-[#77736b]">
                New fragrances from The Collection will be available soon.
              </p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
