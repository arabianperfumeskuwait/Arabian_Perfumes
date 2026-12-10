
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  ArrowLeft,
  ArrowUpRight,
  Gift,
  Sparkles,
} from "lucide-react";

export default function CategoryLandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f5f0] text-[#171614]">
      <Header />

      {/* HERO */}
      <section className="relative flex min-h-[calc(100svh-80px)] items-center overflow-hidden bg-[#eeeae1] px-5 py-16 sm:px-8 lg:py-20">

        {/* Background decoration */}
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full border border-[#c8b48e]/20" />
        <div className="pointer-events-none absolute -left-28 top-24 h-72 w-72 rounded-full border border-[#c8b48e]/20" />
        <div className="pointer-events-none absolute -bottom-48 right-0 h-[500px] w-[500px] rounded-full border border-[#c8b48e]/20" />

        <div className="container-luxury relative z-10 mx-auto w-full">
          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-10">

            {/* LEFT: TEXT */}
            <div className="relative z-10 mx-auto w-full max-w-xl text-center lg:mx-0 lg:text-left">

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="mb-8 inline-flex items-center gap-3 border border-[#b59a69]/40 px-5 py-3"
              >
                <Sparkles size={13} className="text-[#a18a63]" />
                <span className="text-[9px] uppercase tracking-[0.3em] text-[#806d4d]">
                  The Art of Giving
                </span>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="mb-5 text-[10px] uppercase tracking-[0.32em] text-[#8b795c]"
              >
                SOMETHING BEAUTIFUL IS ON ITS WAY
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.15 }}
                className="heading-serif text-5xl leading-[1.12] sm:text-6xl md:text-7xl lg:text-[5.5rem]"
              >
                The Art of
                <br />
                <span className="font-normal italic text-[#a18a63]">
                  Gifting.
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
                Some moments deserve more than a gift.
                Discover the beauty of thoughtful gestures,
                timeless fragrances and extraordinary
                presentation.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.5 }}
                className="mt-10 flex flex-col items-center gap-5 sm:flex-row sm:justify-center lg:justify-start"
              >
                <div className="inline-flex items-center gap-3 bg-[#171614] px-7 py-4 text-white">
                  <Gift size={16} strokeWidth={1.4} />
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

            {/* RIGHT: GIFT ILLUSTRATION */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 25 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="relative mx-auto flex aspect-[4/4.3] w-full max-w-[490px] items-center justify-center"
            >
              {/* Decorative circles */}
              <div className="absolute h-[85%] w-[85%] rounded-full border border-[#b59a69]/30" />
              <div className="absolute h-[70%] w-[70%] rounded-full border border-[#b59a69]/20" />

              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 70, repeat: Infinity, ease: "linear" }}
                className="absolute h-[96%] w-[96%] rounded-full border border-dashed border-[#b59a69]/25"
              />

              {/* Floating details */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute right-[7%] top-[12%] z-20 flex h-12 w-12 items-center justify-center rounded-full bg-[#b59a69] text-white shadow-lg sm:h-14 sm:w-14"
              >
                <Sparkles size={20} strokeWidth={1.2} />
              </motion.div>

              <motion.div
                animate={{ y: [0, 9, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-[15%] left-[3%] z-20 flex h-12 w-12 items-center justify-center rounded-full border border-[#b59a69]/50 bg-[#eeeae1] text-[#a18a63] sm:h-14 sm:w-14"
              >
                <Gift size={20} strokeWidth={1.2} />
              </motion.div>

              {/* Gift box */}
              <div className="relative z-10 flex w-[88%] max-w-[390px] flex-col items-center">

                {/* Bow */}
                <div className="relative z-20 mb-[-3px] flex items-end justify-center">
                  <div className="h-10 w-16 rotate-[25deg] rounded-[70%_10%_70%_10%] border border-[#d6c092] bg-gradient-to-br from-[#d9c59d] to-[#9d8050] shadow-md" />
                  <div className="-ml-5 h-10 w-16 -rotate-[25deg] rounded-[10%_70%_10%_70%] border border-[#d6c092] bg-gradient-to-bl from-[#e6d5ae] to-[#9d8050] shadow-md" />
                  <div className="absolute bottom-0 h-5 w-5 rounded-full border border-[#e6d5ae] bg-[#b59a69] shadow" />
                </div>

                {/* Lid */}
                <div className="relative z-10 h-12 w-full border border-[#d6c092] bg-gradient-to-b from-[#dfcca5] to-[#b49a6b] shadow-[0_8px_15px_rgba(65,45,20,0.16)]">
                  <div className="absolute left-1/2 h-full w-8 -translate-x-1/2 bg-[#f1e5cb]/70" />
                </div>

                {/* Box body */}
                <div className="relative h-56 w-[94%] overflow-hidden border border-[#c9b58d] bg-gradient-to-br from-[#29251f] via-[#171614] to-[#393027] shadow-[0_25px_45px_rgba(45,35,20,0.28)] sm:h-64">
                  {/* Ribbon */}
                  <div className="absolute left-1/2 h-full w-10 -translate-x-1/2 bg-gradient-to-r from-[#9d8050] via-[#e4d0a5] to-[#9d8050]" />

                  {/* Brand panel */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <div className="relative z-10 flex h-24 w-42 flex-col items-center justify-center border border-[#d4bd8b]/70 bg-[#211e19]/90 sm:h-28 sm:w-28">
                      <span className="mb-2 text-[7px] tracking-[0.3em] text-[#d6c092]">
                        ARABIAN
                      </span>
                      <span className="font-serif text-xl tracking-[0.18em] text-[#e8d9b8] sm:text-2xl">
                        PERFUMES
                      </span>
                      <div className="mt-2 h-px w-8 bg-[#b59a69]" />
                      <span className="mt-2 text-[6px] tracking-[0.2em] text-[#d6c092]">
                        LUXURY
                      </span>
                    </div>
                  </div>
                </div>

                {/* Ground shadow */}
                <div className="mt-5 h-5 w-[110%] rounded-[50%] bg-[#6d5838]/15 blur-xl" />
              </div>

              {/* Side label */}
              <div className="absolute bottom-[7%] right-[2%] hidden rotate-90 text-[8px] uppercase tracking-[0.4em] text-[#a18a63] sm:block">
                A gesture of elegance
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* BOTTOM MESSAGE STRIP */}
      <section className="border-t border-[#ded9d0] bg-[#f7f5f0] px-5 py-7">
        <div className="container-luxury mx-auto flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-5">
          <span className="text-[9px] uppercase tracking-[0.25em] text-[#a18a63]">
            Thoughtfully Curated
          </span>
          <span className="hidden h-1 w-1 rounded-full bg-[#b59a69] sm:block" />
          <span className="text-[9px] uppercase tracking-[0.25em] text-[#a18a63]">
            Beautifully Presented
          </span>
          <span className="hidden h-1 w-1 rounded-full bg-[#b59a69] sm:block" />
          <span className="text-[9px] uppercase tracking-[0.25em] text-[#a18a63]">
            Unforgettable Moments
          </span>
        </div>
      </section>

      <Footer />
    </main>
  );
}
