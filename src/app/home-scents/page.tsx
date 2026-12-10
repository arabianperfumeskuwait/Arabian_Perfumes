
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  ArrowUpRight,
  House,
  Sparkles,
  Wind,
  Flower2,
} from "lucide-react";

export default function HomeScentsPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f5f0] text-[#171614]">
      <Header />

      <section className="relative flex min-h-[calc(100svh-80px)] items-center overflow-hidden bg-[#eeeae1] px-5 py-16 sm:px-8 lg:py-20">

        {/* Background decoration */}
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full border border-[#b59a69]/20" />
        <div className="pointer-events-none absolute -left-28 top-24 h-72 w-72 rounded-full border border-[#b59a69]/20" />
        <div className="pointer-events-none absolute -bottom-48 right-0 h-[500px] w-[500px] rounded-full border border-[#b59a69]/20" />

        <div className="container-luxury relative z-10 mx-auto w-full">
          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-10">

            {/* LEFT CONTENT */}
            <div className="relative z-10 mx-auto w-full max-w-xl text-center lg:mx-0 lg:text-left">

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="mb-8 inline-flex items-center gap-3 border border-[#b59a69]/40 px-5 py-3"
              >
                <House size={14} className="text-[#a18a63]" />
                <span className="text-[9px] uppercase tracking-[0.3em] text-[#806d4d]">
                  The Art of Living
                </span>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="mb-5 text-[10px] uppercase tracking-[0.32em] text-[#8b795c]"
              >
                ELEVATE EVERY CORNER OF YOUR HOME
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.15 }}
                className="heading-serif text-5xl leading-[1.12] sm:text-6xl md:text-7xl lg:text-[5.5rem]"
              >
                The Essence
                <br />
                <span className="font-normal italic text-[#a18a63]">
                  of Home.
                </span>
              </motion.h1>

              <motion.div
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="mx-auto my-8 h-px w-20 origin-center bg-[#b59a69] lg:mx-0 lg:origin-left"
              />

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.35 }}
                className="mx-auto max-w-md text-sm leading-8 text-[#77736b] sm:text-base lg:mx-0"
              >
                Transform your surroundings with captivating
                aromas. Discover the art of creating inviting
                spaces through beautiful fragrances and
                timeless Arabian elegance.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.5 }}
                className="mt-10 flex flex-col items-center gap-5 sm:flex-row sm:justify-center lg:justify-start"
              >
                <div className="inline-flex items-center gap-3 bg-[#171614] px-7 py-4 text-white">
                  <Sparkles size={15} strokeWidth={1.4} />
                  <span className="text-[9px] uppercase tracking-[0.2em]">
                    Coming Soon
                  </span>
                </div>

                <Link
                  href="/"
                  className="group inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-[#77736b] transition-colors hover:text-[#a18a63]"
                >
                  Explore Fragrances
                  <ArrowUpRight
                    size={14}
                    className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.7 }}
                className="mt-16 hidden items-center gap-4 lg:flex"
              >
                <div className="h-px w-10 bg-[#b59a69]" />
                <span className="text-[9px] uppercase tracking-[0.25em] text-[#928878]">
                  Arabian Perfumes
                </span>
              </motion.div>
            </div>

            {/* RIGHT: ARCHITECTURAL HOME SCENTS EMBLEM */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 25 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="relative mx-auto flex aspect-[4/4.5] w-full max-w-[490px] shrink-0 items-center justify-center"
            >
              {/* Architectural arch outlines */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-[4/5] w-[86%] -translate-x-1/2 -translate-y-1/2 border border-[#b59a69]/30 [border-radius:48%_48%_8px_8px]" />

              <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-[4/5] w-[76%] -translate-x-1/2 -translate-y-1/2 border border-[#b59a69]/20 [border-radius:48%_48%_8px_8px]" />

              <motion.div
                animate={{ rotate: 360 }}
                transition={{
                  duration: 70,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="pointer-events-none absolute left-1/2 top-1/2 aspect-[4/5] w-[96%] -translate-x-1/2 -translate-y-1/2 border border-dashed border-[#b59a69]/20 [border-radius:48%_48%_8px_8px]"
              />

              {/* Floating decorative details */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute right-[9%] top-[12%] z-20 flex aspect-square w-12 items-center justify-center rounded-full bg-[#b59a69] text-white shadow-lg sm:w-14"
              >
                <Flower2 size={20} strokeWidth={1.2} />
              </motion.div>
            
              <motion.div
                animate={{ y: [0, 9, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-[12%] left-[6%] z-20 flex aspect-square w-12 items-center justify-center rounded-full border border-[#b59a69]/50 bg-[#eeeae1] text-[#a18a63] sm:w-14"
              >
                <Wind size={19} strokeWidth={1.2} />
              </motion.div>

              {/* Main architectural arch */}
              <div className="relative z-10 flex aspect-[4/5] w-[72%] shrink-0 flex-col items-center justify-center overflow-hidden border border-[#c4ab7b] bg-gradient-to-br from-[#29251f] via-[#171614] to-[#393027] text-center shadow-[0_25px_55px_rgba(45,35,20,0.3)] [border-radius:48%_48%_10px_10px]">

                {/* Inner gold arch */}
                <div className="pointer-events-none absolute inset-[4%] border border-[#c4ab7b]/50 [border-radius:48%_48%_6px_6px]" />

                {/* Architectural detailing */}
                <div className="pointer-events-none absolute left-1/2 top-[7%] h-[17%] w-px -translate-x-1/2 bg-[#c4ab7b]/25" />

                <House
                  size={52}
                  strokeWidth={0.9}
                  className="mb-4 shrink-0 text-[#d6c092] sm:h-16 sm:w-16"
                />

                <span className="relative z-10 mb-3 text-[7px] uppercase tracking-[0.3em] text-[#d6c092] sm:text-[8px]">
                  ARABIAN PERFUMES
                </span>

                <span className="relative z-10 font-serif text-2xl tracking-[0.12em] text-[#e8d9b8] sm:text-4xl">
                  HOME
                </span>

                <span className="relative z-10 font-serif text-2xl italic text-[#c9ad78] sm:text-4xl">
                  Scents
                </span>

                <div className="relative z-10 my-3 h-px w-10 shrink-0 bg-[#b59a69] sm:my-4 sm:w-12" />

                <span className="relative z-10 text-[6px] uppercase tracking-[0.2em] text-[#d6c092] sm:text-[7px] sm:tracking-[0.3em]">
                  SCENT YOUR SANCTUARY
                </span>
              </div>

              {/* Side label */}
              <div className="absolute bottom-[7%] right-[1%] hidden rotate-90 text-[8px] uppercase tracking-[0.4em] text-[#a18a63] sm:block">
                The Art of Atmosphere
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* BOTTOM BRAND STRIP */}
      <section className="border-t border-[#ded9d0] bg-[#f7f5f0] px-5 py-7">
        <div className="container-luxury mx-auto flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-5">
          <span className="text-[9px] uppercase tracking-[0.25em] text-[#a18a63]">
            Beautiful Spaces
          </span>

          <span className="hidden h-1 w-1 rounded-full bg-[#b59a69] sm:block" />

          <span className="text-[9px] uppercase tracking-[0.25em] text-[#a18a63]">
            Captivating Aromas
          </span>

          <span className="hidden h-1 w-1 rounded-full bg-[#b59a69] sm:block" />

          <span className="text-[9px] uppercase tracking-[0.25em] text-[#a18a63]">
            Lasting Impressions
          </span>
        </div>
      </section>

      <Footer />
    </main>
  );
}
