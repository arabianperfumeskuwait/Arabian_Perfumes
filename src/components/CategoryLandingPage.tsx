
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ArrowLeft, ArrowRight } from "lucide-react";

type CategoryLandingPageProps = {
  title: string;
  eyebrow: string;
  description: string;
  message: string;
};

export default function CategoryLandingPage({
  title,
  eyebrow,
  description,
  message,
}: CategoryLandingPageProps) {
  return (
    <main className="min-h-screen bg-[#f7f5f0] text-[#171614]">
      <Header />

      <section className="bg-[#eeeae1] px-5 py-20 sm:py-24 md:py-32">
        <div className="container-luxury">
          <div className="mx-auto max-w-3xl text-center">
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="section-label mb-6"
            >
              {eyebrow}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="heading-serif mb-7 text-4xl sm:text-5xl md:text-7xl"
            >
              {title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="mx-auto max-w-xl text-sm leading-8 text-[#77736b] sm:text-base"
            >
              {description}
            </motion.p>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:py-24 md:py-32">
        <div className="container-luxury">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="mx-auto max-w-2xl border border-[#ded9d0] px-6 py-14 text-center sm:px-12 sm:py-20"
          >
            <p className="mb-5 text-[9px] uppercase tracking-[0.25em] text-[#a18a63]">
              ARABIAN PERFUMES
            </p>

            <h2 className="heading-serif mb-5 text-3xl sm:text-4xl">
              {message}
            </h2>

            <p className="mx-auto mb-9 max-w-md text-sm leading-7 text-[#77736b]">
              We are preparing this collection. Discover our existing
              fragrances while we curate what comes next.
            </p>

            <Link
              href="/"
              className="inline-flex items-center gap-3 bg-[#171614] px-7 py-4 text-[9px] uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#b59a69] hover:text-[#171614]"
            >
              Discover Arabian Perfumes
              <ArrowRight size={15} strokeWidth={1.5} />
            </Link>
          </motion.div>

          <div className="mt-12 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.16em] text-[#77736b] transition-colors hover:text-[#b59a69]"
            >
              <ArrowLeft size={14} />
              Back to Home
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
