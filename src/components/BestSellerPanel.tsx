
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "./BestSellerPanel.module.css";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { X, ShoppingBag } from "lucide-react";
import type { PerfumeProduct } from "@/components/ProductCard";

import { addToCart } from "@/lib/cart";

import {
  toAnalyticsItem,
  trackEcommerceEvent,
  trackMetaEvent,
} from "@/lib/analytics";

interface BestSellerPanelProps {
  products: PerfumeProduct[];
}

const hotspotSlugs = [
  "blush-bomb",
  "heritage-noir",
  "dahab",
  "velvety-vanille",
  "essence-elixir",
  "urban-legend",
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
  const [added, setAdded] = useState(false);

  const [isOpen, setIsOpen] = useState(false);

  const [device, setDevice] = useState<
    "desktop" | "android" | "apple"
  >("desktop");

  useEffect(() => {
    const ua = navigator.userAgent;

    const isApple =
      /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === "MacIntel" &&
        navigator.maxTouchPoints > 1);

    if (isApple) {
      setDevice("apple");
    } else if (/Android/i.test(ua)) {
      setDevice("android");
    } else {
      setDevice("desktop");
    }
  }, []);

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
    setAdded(false);
    setIsOpen(true);
  };

  const handleAddToCart = () => {
    if (!selectedProduct || selectedProduct.stockStatus !== "IN_STOCK") {
      return;
    }

    const selectedSize = "50ml";
    const quantity = 1;
    const price = Number(selectedProduct.price) || 0;

    addToCart(selectedProduct, selectedSize, quantity);

    trackEcommerceEvent("add_to_cart", {
      currency: "INR",
      value: price,
      items: [toAnalyticsItem(selectedProduct, selectedSize, quantity)],
    });

    trackMetaEvent("AddToCart", {
      content_ids: [selectedProduct.slug],
      content_type: "product",
      content_name: selectedProduct.name,
      value: price,
      currency: "INR",
      contents: [
        {
          id: selectedProduct.slug,
          quantity,
          item_price: price,
        },
      ],
    });

    setAdded(true);

    window.dispatchEvent(new Event("open-shopping-bag"));
  };

  const productHref = selectedProduct
    ? `/products/${selectedProduct.slug}`
    : "#";

  return (
    <>
      {/* SIGNATURE FRAGRANCES PROMOTION */}
      <section className="bg-[#eeeae1] px-5 py-10 text-[#26332c]">
        <div className="mx-auto max-w-5xl text-center">

          <h2 className="mb-8 text-xl font-light tracking-[0.2em] sm:text-2xl">
            STANDARD FRAGRANCES
          </h2>

          {/* Banner with hotspots */}
          <div
            className={styles.mainBanner}
            data-device={device}
          >
            <Image
              fill
              sizes="(max-width: 768px) 100vw, 960px"
              src="/images/optimized/standard-fragrances-banner.webp"
              alt="Arabian Perfumes Standard Fragrances"
              className="object-fill"
            />

            {hotspotSlugs.map((slug, index) => (
              <motion.button
                key={slug}
                type="button"
                data-hotspot={slug}
                aria-label={`View ${slug}`}
                onClick={() => handleHotspotClick(slug)}
                className={styles.bannerHotspot}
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
              <div
                className={styles.drawerBanner}
                data-device={device}
              >
                <Image
                  src="/images/optimized/standard-fragrances-banner.webp"
                  alt="Arabian Perfumes Standard Fragrances"
                  width={1920}
                  height={1074}
                  priority
                  sizes="100vw"
                  className="block h-auto w-full"
                />

                {hotspotSlugs.map((slug, index) => (
                  <motion.button
                    key={slug}
                    type="button"
                    data-hotspot={slug}
                    aria-label={`View ${slug}`}
                    onClick={() => handleHotspotClick(slug)}
                    className={styles.bannerHotspot}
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
                </div>

                {/* Product details */}
                <div className="flex w-full max-w-[240px] flex-col items-center pb-8 pt-6 text-center">
                  <h3 className="text-[14px] font-medium tracking-[0.18em] text-[#26332c]">
                    {selectedProduct.name.toUpperCase()}
                  </h3>

                  <p className="mt-3 text-[12px] tracking-[0.16em] text-[#999184]">
                    {selectedProduct.volume || "50ml"}
                  </p>

                  <p className="mt-3 text-[14px] tracking-[0.08em] text-[#77736b]">
                    ₹{selectedProduct.price.toLocaleString("en-IN")}
                  </p>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={selectedProduct.stockStatus !== "IN_STOCK"}
                    className="mt-3 inline-flex w-auto min-w-[145px] items-center justify-center gap-2 whitespace-nowrap bg-[#9a8259] px-3 py-2 text-[9px] font-medium tracking-[0.04em] text-white transition-colors duration-300 hover:bg-[#a17d50] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShoppingBag
                      size={13}
                      strokeWidth={1.8}
                      className="shrink-0"
                    />

                    <span className="whitespace-nowrap">
                      {selectedProduct.stockStatus !== "IN_STOCK"
                        ? "OUT OF STOCK"
                        : added
                          ? "ADDED TO BAG"
                          : "ADD TO CART"}
                    </span>
                  </button>

                  {added && (
                    <Link
                      href="/cart"
                      onClick={() => setIsOpen(false)}
                      className="mt-3 text-[11px] uppercase tracking-[0.16em] text-[#9a8259] underline underline-offset-4"
                    >
                      View Shopping Bag
                    </Link>
                  )}
                </div>
              </div>
            </motion.section>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
