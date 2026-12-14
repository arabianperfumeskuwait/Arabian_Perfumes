
"use client";

import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import type { PerfumeProduct } from "@/components/ProductCard";
import Link from "next/link";

export default function SignatureCollectionsPage({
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
            <Link href="/signature-collections">
              Signature Collection
            </Link>
          </div>

          {/* Collection Heading */}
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
              The Signature Collection
            </motion.h1>

            <p className="mx-auto max-w-lg text-sm leading-7 text-[#77736b]">
              A collection of exceptional fragrances, each with a unique signature of elegance and lasting impression
            </p>
          </div>

          {/* Signature Products Grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-8">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                eagerImage={index < 4}
              />
            ))}
          </div>

        </div>
      </section>

      <Footer />
    </main>
  );
}
