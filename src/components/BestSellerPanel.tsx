
"use client";

import Image from "next/image";
import { useSyncExternalStore, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import type { PerfumeProduct } from "@/components/ProductCard";

interface BestSellerPanelProps {
  products: PerfumeProduct[];
}

const desktopHotspots = [
  { slug: "blush-bomb", left: "50.26%", top: "12.5%" },
  { slug: "heritage-noir", left: "40.30%", top: "36.50%" },
  { slug: "dahab", left: "59.82%", top: "36.55%" },
  { slug: "velvety-vanille", left: "30.70%", top: "60.97%" },
  { slug: "essence-elixir", left: "50.24%", top: "61.06%" },
  { slug: "urban-legend", left: "69.66%", top: "60.98%" },
];

const mobileHotspots = [
  { slug: "blush-bomb", left: "50%", top: "15.5%" },
  { slug: "heritage-noir", left: "38%", top: "35.5%" },
  { slug: "dahab", left: "60%", top: "35.5%" },
  { slug: "velvety-vanille", left: "28%", top: "59%" },
  { slug: "essence-elixir", left: "50%", top: "59%" },
  { slug: "urban-legend", left: "72%", top: "59%" },
];

// ANDROID HOTSPOTS
const androidHotspots = [
  { slug: "blush-bomb", left: "49.90%", top: "14.70%" },
  { slug: "heritage-noir", left: "40.10%", top: "34.60%" },
  { slug: "dahab", left: "59.90%", top: "34.60%" },
  { slug: "velvety-vanille", left: "30.70%", top: "57.70%" },
  { slug: "essence-elixir", left: "50.00%", top: "57.70%" },
  { slug: "urban-legend", left: "69.30%", top: "57.70%" },
];

const fixedBannerHotspots = [
  { slug: "blush-bomb", left: "50%", top: "15.5%" },
  { slug: "heritage-noir", left: "40%", top: "35.5%" },
  { slug: "dahab", left: "60%", top: "35.5%" },
  { slug: "velvety-vanille", left: "31%", top: "58.5%" },
  { slug: "essence-elixir", left: "50%", top: "58.5%" },
  { slug: "urban-legend", left: "69.5%", top: "58.5%" },
];

const subscribeToDevice = (callback: () => void) => {
  window.addEventListener("resize", callback);
  window.addEventListener("orientationchange", callback);

  return () => {
    window.removeEventListener("resize", callback);
    window.removeEventListener("orientationchange", callback);
  };
};

const getAndroidSnapshot = () => {
  if (
    typeof navigator === "undefined" ||
    typeof window === "undefined"
  ) {
    return false;
  }

  const isAndroidDevice = /Android/i.test(navigator.userAgent);

  const screenRatio =
    Math.max(window.screen.width, window.screen.height) /
    Math.min(window.screen.width, window.screen.height);

  return isAndroidDevice && screenRatio >= 2.15;
};

const getServerSnapshot = () => false;

export default function BestSellerPanel({
  products,
}: BestSellerPanelProps) {
  const [selectedProduct, setSelectedProduct] =
    useState<PerfumeProduct | null>(null);

  const [isOpen, setIsOpen] = useState(false);

  const isLongAndroid = useSyncExternalStore(
    subscribeToDevice,
    getAndroidSnapshot,
    getServerSnapshot
  );

  const handleHotspotClick = (slug: string) => {
    const product = products.find(
      (item) => item.slug.trim().toLowerCase() === slug.trim().toLowerCase()
    );

    if (!product) {
      console.error(
        `BestSellerPanel: Product "${slug}" not found.`,
        "Available products:",
        products.map((item) => item.slug)
      );
      return;
    }

    setSelectedProduct(product);
    setIsOpen(true);
  };

  const productHref = selectedProduct
    ? `/products/${selectedProduct.slug}`
    : "#";

  return (
    <>
      {/* SIGNATURE FRAGRANCES PROMOTION */}
      <section className="bg-white px-5 py-10 text-[#26332c]">
        <div className="mx-auto max-w-5xl text-center">

          <h2 className="mb-8 text-xl font-light tracking-[0.2em] sm:text-2xl">
            STANDARD FRAGRANCES
          </h2>

          {/* Banner with hotspots */}
          <div className="relative aspect-[320/179] w-full overflow-hidden bg-[#eee2ca]">
            <Image
                fill
                sizes="(max-width: 768px) 100vw, 960px"
                src="/images/optimized/standard-fragrances-banner.webp"
                alt="Arabian Perfumes Standard Fragrances"
                className="object-fill"
              />

            {fixedBannerHotspots.map((hotspot, index) => (
              <motion.button
                key={hotspot.slug}
                type="button"
                aria-label={`View ${hotspot.slug}`}
                onClick={() => handleHotspotClick(hotspot.slug)}
                className="absolute z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40 bg-white shadow-[0_0_0_7px_rgba(255,255,255,0.20),0_0_18px_12px_rgba(0,0,0,0.50)] sm:h-7 sm:w-7"
                style={{
                  left: hotspot.left,
                  top: hotspot.top,
                  width: "15px",
                  height: "15px",
                  padding: 0,
                  border: "1px solid rgba(255,255,255,0.4)",
                  borderRadius: "50%",
                  backgroundColor: "#ffffff",
                  appearance: "none",
                  WebkitAppearance: "none",
                  boxShadow:
                    "0 0 0 5px rgba(255,255,255,0.2), 0 0 12px 5px rgba(0,0,0,0.25)",
                }}
                animate={{ scale: [1, 1.08, 1] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: index * 0.2,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>

          {/* View Products */}
          <Link
            href="/standard-collections"
            className="mt-5 flex w-full items-center justify-center bg-[#000] py-4 text-[11px] font-semibold tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#3d5145]"
          >
            <span className="visible text-white">VIEW PRODUCTS</span>
          </Link>
        </div>
      </section>

      {/* SINGLE PRODUCT DRAWER */}
      <AnimatePresence>
        {isOpen && selectedProduct && (
          <>
            {/* FIXED PRODUCT HOTSPOT BANNER */}
            <motion.div
              initial={{ y: "100%", opacity: 1 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 1 }}
              transition={{
                type: "spring",
                damping: 30,
                stiffness: 260,
              }}
              className="fixed inset-x-0 top-0 z-[102] w-full bg-transparent p-0"
            >
              <div className="relative w-full overflow-hidden bg-[#eee2ca]">
                <Image
                  src="/images/optimized/standard-fragrances-banner.webp"
                  alt="Arabian Perfumes Standard Fragrances"
                  width={1920}
                  height={1074}
                  priority
                  sizes="100vw"
                  className="block w-full h-auto"
                />

                {/* Desktop Hotspots */}
                <div className="hidden sm:block">
                  {desktopHotspots.map((hotspot, index) => (
                    <motion.button
                      key={hotspot.slug}
                      type="button"
                      aria-label={`View ${hotspot.slug}`}
                      onClick={() => handleHotspotClick(hotspot.slug)}
                      className="absolute z-10 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40 bg-white shadow-[0_0_0_7px_rgba(255,255,255,0.20),0_0_18px_12px_rgba(0,0,0,0.50)]"
                      style={{
                        left: hotspot.left,
                        top: hotspot.top,
                        width: "15px",
                        height: "15px",
                        padding: 0,
                        border: "1px solid rgba(255,255,255,0.4)",
                        borderRadius: "50%",
                        backgroundColor: "#ffffff",
                        appearance: "none",
                        WebkitAppearance: "none",
                        boxShadow:
                          "0 0 0 5px rgba(255,255,255,0.2), 0 0 12px 5px rgba(0,0,0,0.25)",
                      }}
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: index * 0.2,
                        ease: "easeInOut",
                      }}
                    />
                  ))}
                </div>

                {/* Mobile Hotspots */}
                <div className="block sm:hidden">
                  {(isLongAndroid ? androidHotspots : mobileHotspots).map(
                    (hotspot, index) => (
                    <motion.button
                      key={hotspot.slug}
                      type="button"
                      aria-label={`View ${hotspot.slug}`}
                      onClick={() => handleHotspotClick(hotspot.slug)}
                      className="absolute z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40 bg-white shadow-[0_0_0_7px_rgba(255,255,255,0.20),0_0_18px_12px_rgba(0,0,0,0.50)]"
                      style={{
                        left: hotspot.left,
                        top: hotspot.top,
                        width: "15px",
                        height: "15px",
                        padding: 0,
                        border: "1px solid rgba(255,255,255,0.4)",
                        borderRadius: "50%",
                        backgroundColor: "#ffffff",
                        appearance: "none",
                        WebkitAppearance: "none",
                        boxShadow:
                          "0 0 0 5px rgba(255,255,255,0.2), 0 0 12px 5px rgba(0,0,0,0.25)",
                      }}
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: index * 0.2,
                        ease: "easeInOut",
                      }}
                    />
                  ))}
                </div>

              </div>
            </motion.div>

            {/* White Background Overlay */}
            <motion.button
              type="button"
              aria-label="Close product panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[100] bg-white"
            />

            {/* Bottom drawer */}
            <motion.section
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{
                type: "spring",
                damping: 30,
                stiffness: 260,
              }}
              className="fixed inset-x-0 bottom-0 z-[101] h-[55vh] min-h-[410px] bg-white text-[#26332c] shadow-2xl sm:h-[52vh]"
            >
              {/* Heading */}
              <div className="relative flex h-[64px] items-center justify-center border-b border-[#eeeae4]">
                <h2 className="text-[13px] font-normal tracking-[0.24em]">
                  THE STANDARD COLLECTION
                </h2>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close"
                  className="absolute right-4 flex h-9 w-9 items-center justify-center"
                >
                  <X size={19} strokeWidth={1.3} />
                </button>
              </div>

              {/* Selected product */}
              <div className="flex h-[calc(100%-54px)] flex-col items-center overflow-y-auto px-5 pt-4">
                <div className="relative h-[200px] w-[200px] shrink-0 bg-[#f0e8df]">
                  <Link
                    href={productHref}
                    onClick={() => setIsOpen(false)}
                    className="block h-full w-full"
                  >
                    <Image
                      width={800}
                      height={1000}
                      unoptimized

                      src={encodeURI(selectedProduct.image)}
                      alt={selectedProduct.name}
                      className="h-full w-full object-cover object-center scale-110"
                    />
                  </Link>

                  {/* Quick Add */}
                  <button
                    type="button"
                    aria-label={`Quick add ${selectedProduct.name}`}
                    onClick={() => {
                      // Quick Add action can be connected here.
                    }}
                    className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center bg-white text-[#26332c] shadow-sm"
                  >
                    <Plus size={19} strokeWidth={1.5} />
                  </button>
                </div>

                {/* Product details */}
                <div className="pb-8 pt-6 text-center">
                  <h3 className="text-[14px] font-medium tracking-[0.18em] text-[#26332c]">
                    {selectedProduct.name.toUpperCase()}
                  </h3>

                  <p className="mt-3 text-[12px] tracking-[0.16em] text-[#999184]">
                    {selectedProduct.volume || "50ml"}
                  </p>

                  <p className="mt-3 text-[14px] tracking-[0.08em] text-[#77736b]">
                    ₹{selectedProduct.price.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </motion.section>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
