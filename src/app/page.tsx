"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import ProductCard, {
  ProductCarousel,
  type PerfumeProduct,
} from "@/components/ProductCard";
import { ArrowRight, ChevronDown } from "lucide-react";
import Footer from "@/components/Footer";
import ProductImageGallery from "@/components/ProductImageGallery";

const products: PerfumeProduct[] = [
  {
    id: 1,
    slug: "essence-elixir",
    name: "Essence Elixir",
    subtitle: "THE STANDARD COLLECTION",
    price: 1399,
    category: "Intense · Oud Wood",
    image: "/images/Essence elixir.jpeg",
    stockStatus: "IN_STOCK",
    volume: "50ml",
    storyTitle: "The Story of Essence Elixir",
    galleryImages: ["/images/Essence elixir main.jpeg"],
    fragranceDetails: [
      { label: "Top Notes", value: "Sandalwood, Cedar, Amber" },
      { label: "Middle Notes", value: "Rose, Jasmine, Lavender" },
      { label: "Base Notes", value: "Oud, Patchouli, Vanilla" },
    ],
  },
  {
    id: 2,
    slug: "heritage-noir",
    name: "Heritage Noir",
    subtitle: "THE STANDARD COLLECTION",
    price: 1399,
    category: "Aquatic · Cedar Lime",
    image: "/images/Heritage noir main.jpeg",
    stockStatus: "IN_STOCK",
    volume: "50ml",
    storyTitle: "The Story of Heritage Noir",
    galleryImages: ["/images/Heritage noir main.jpeg"],
    fragranceDetails: [
      { label: "Top Notes", value: "Cedar, Lime, Sea Salt" },
      { label: "Middle Notes", value: "Sandalwood, Patchouli, Amber" },
      { label: "Base Notes", value: "Oud, Vanilla, Musk" },
    ],  
  },
  {
    id: 3,
    slug: "dahab",
    name: "Dahab",
    subtitle: "THE STANDARD COLLECTION",
    price: 1399,
    category: "Royal · Oud Wood",
    image: "/images/Dahab ingredients .png",
    stockStatus: "IN_STOCK",
    volume: "50ml",
    storyTitle: "The Story of Dahab",
    galleryImages: ["/images/Dahab ingredients .png"],
    fragranceDetails: [
      { label: "Top Notes", value: "Sandalwood, Cedar, Amber" },
      { label: "Middle Notes", value: "Rose, Jasmine, Lavender" },
      { label: "Base Notes", value: "Oud, Patchouli, Vanilla" },
    ],
  },
  {
    id: 4,
    slug: "urban-legend",
    name: "Urban Legend",
    nameSub: "965",
    subtitle: "THE STANDARD COLLECTION",
    price: 1499,
    category: "Leather · MYSTERIOUS",
    image: "/images/Urban legend main.png",
    stockStatus: "IN_STOCK",
    volume: "50ml",
    storyTitle: "The Story of Urban Legend",
    galleryImages: ["/images/Urban legend main.png"],
    fragranceDetails: [
      { label: "Top Notes", value: "Sandalwood, Cedar, Amber" },
      { label: "Middle Notes", value: "Rose, Jasmine, Lavender" },
      { label: "Base Notes", value: "Oud, Patchouli, Vanilla" },
    ],
  },
];


const signatureProducts: PerfumeProduct[] = [
  {
    id: 101,
    slug: "royal-oud-signature",
    name: "Royal Oud",
    subtitle: "THE SIGNATURE COLLECTION",
    price: 2499,
    category: "Woody · Oriental",
    image: "/images/signature-royal-oud.jpg",
    stockStatus: "IN_STOCK",
    volume: "100ml",
    storyTitle: "The Story of Royal Oud",
    galleryImages: [
      "/images/signature-royal-oud-main.jpg",
      "/images/signature-royal-oud-detail.jpg",
    ],
    fragranceDetails: [
      { label: "Top Notes", value: "Saffron, Bergamot, Cardamom" },
      { label: "Middle Notes", value: "Rose, Oud, Amber" },
      { label: "Base Notes", value: "Musk, Sandalwood, Vanilla" },
    ],
  },
  {
    id: 102,
    slug: "imperial-amber-signature",
    name: "Imperial Amber",
    subtitle: "THE SIGNATURE COLLECTION",
    price: 2699,
    category: "Amber · Oriental",
    image: "/images/signature-imperial-amber.jpg",
    stockStatus: "IN_STOCK",
    volume: "100ml",
    storyTitle: "The Story of Imperial Amber",
    galleryImages: [
      "/images/signature-imperial-amber-main.jpg",
      "/images/signature-imperial-amber-detail.jpg",
    ],
    fragranceDetails: [
      { label: "Top Notes", value: "Citrus, Pink Pepper, Saffron" },
      { label: "Middle Notes", value: "Amber, Rose, Jasmine" },
      { label: "Base Notes", value: "Oud, Tonka Bean, Musk" },
    ],
  },
  {
    id: 103,
    slug: "midnight-majesty",
    name: "Midnight Majesty",
    subtitle: "THE SIGNATURE COLLECTION",
    price: 2899,
    category: "Woody · Spicy",
    image: "/images/signature-midnight-majesty.jpg",
    stockStatus: "IN_STOCK",
    volume: "100ml",
    storyTitle: "The Story of Midnight Majesty",
    galleryImages: [
      "/images/signature-midnight-majesty-main.jpg",
    ],
    fragranceDetails: [
      { label: "Top Notes", value: "Black Pepper, Bergamot, Cinnamon" },
      { label: "Middle Notes", value: "Oud, Leather, Cedarwood" },
      { label: "Base Notes", value: "Patchouli, Musk, Amber" },
    ],
  },
  {
    id: 104,
    slug: "royal-amber-signature",
    name: "Royal Amber",
    subtitle: "THE SIGNATURE COLLECTION",
    price: 2699,
    category: "Amber · Oriental",
    image: "/images/signature-royal-amber.jpg",
    stockStatus: "IN_STOCK",
    volume: "100ml",
    storyTitle: "The Story of Royal Amber",
    galleryImages: [
      "/images/signature-royal-amber-main.jpg",
      "/images/signature-royal-amber-detail.jpg",
    ],
    fragranceDetails: [
      { label: "Top Notes", value: "Citrus, Pink Pepper, Saffron" },
      { label: "Middle Notes", value: "Amber, Rose, Jasmine" },
      { label: "Base Notes", value: "Oud, Tonka Bean, Musk" },
    ],
  },
];

const concentratedOilProducts: PerfumeProduct[] = [
  {
    id: 201,
    slug: "oud-al-amiri",
    name: "Oud Al Amiri",
    subtitle: "CONCENTRATED PERFUME OIL",
    price: 899,
    category: "Pure Oil · Woody",
    image: "/images/Oud al amiri main.jpeg",
    stockStatus: "IN_STOCK",
    volume: "6ml",
    storyTitle: "The Essence of Royal Oud",
    galleryImages: [
      "/images/Oud al amiri box.jpeg",
      "/images/Oud al amiri text.jpeg",
    ],
    fragranceDetails: [
      { label: "Top Notes", value: "Saffron, Spices" },
      { label: "Middle Notes", value: "Oud, Rose" },
      { label: "Base Notes", value: "Amber, Musk, Sandalwood" },
    ],
  },
  {
    id: 202,
    slug: "oud-ali-qadar",
    name: "Oud ali qadar",
    subtitle: "CONCENTRATED PERFUME OIL",
    price: 799,
    category: "Pure Oil · Musk",
    image: "/images/Oud ali qadar main.jpeg",
    stockStatus: "IN_STOCK",
    volume: "6ml",
    storyTitle: "The Essence of Oud ali qadar",
    galleryImages: [
      "/images/Oud ali qadar box.jpeg",
    ],
    fragranceDetails: [
      { label: "Top Notes", value: "White Musk, Citrus" },
      { label: "Middle Notes", value: "Floral Musk, Jasmine" },
      { label: "Base Notes", value: "Soft Amber, Sandalwood" },
    ],
  },
  {
    id: 203,
    slug: "pure-musk",
    name: "Pure musk",
    subtitle: "CONCENTRATED PERFUME OIL",
    price: 999,
    category: "Pure Oil · Oriental",
    image: "/images/Pure musk main .jpeg",
    stockStatus: "IN_STOCK",
    volume: "6ml",
    storyTitle: "The Essence of Arabian Royalty",
    galleryImages: [
      "/images/Pure musk box.jpeg",
    ],
    fragranceDetails: [
      { label: "Top Notes", value: "Cardamom, Saffron" },
      { label: "Middle Notes", value: "Rose, Oud, Amber" },
      { label: "Base Notes", value: "Vanilla, Musk, Woods" },
    ],
  },
  {
    id: 204,
    slug: "silk-e-hayat",
    name: "Silk e hayat",
    subtitle: "CONCENTRATED PERFUME OIL",
    price: 799,
    category: "Pure Oil · Amber",
    image: "/images/Silk e hayat main.jpeg",
    stockStatus: "IN_STOCK",
    volume: "6ml",
    storyTitle: "The Essence of Royal Amber",
    galleryImages: [
      "/images/Silk e hayat box.jpeg",
    ],
    fragranceDetails: [
      { label: "Top Notes", value: "Citrus, Pink Pepper, Saffron" },
      { label: "Middle Notes", value: "Amber, Rose, Jasmine" },
      { label: "Base Notes", value: "Oud, Tonka Bean, Musk" },
    ],
  },
];

export default function Home() {
  const [bagCount, setBagCount] = useState(0);
  const [addedProduct, setAddedProduct] = useState("");
  const [featuredSize, setFeaturedSize] = useState("");
  const [featuredQuantity, setFeaturedQuantity] = useState(1);
  const [descriptionOpen, setDescriptionOpen] = useState(false);
  const [featuredAdded, setFeaturedAdded] = useState(false);

  return (
    <main className="min-h-screen bg-[#f7f5f0]">
      <Header />

      {/* HERO CAMPAIGN */}
      <section className="relative overflow-hidden bg-[#191612] text-white lg:min-h-[calc(100vh-110px)]">

        {/* Background Image */}
        <div
          className="absolute inset-x-0 top-0 h-[60vh] bg-cover bg-center lg:inset-0 lg:h-full"
          style={{
            backgroundImage: "url('/images/Dahab ingredients .png')",
          }}
        />

        {/* Image Overlay */}
        <div className="absolute inset-x-0 top-0 h-[60vh] bg-black/25 lg:inset-0 lg:h-full lg:bg-black/35" />

        <div className="absolute inset-x-0 top-0 h-[60vh] bg-gradient-to-b from-transparent via-transparent to-[#191612] lg:inset-0 lg:h-full lg:bg-gradient-to-r lg:from-black/65 lg:via-black/15 lg:to-transparent" />

        {/* Hero Content */}
        <div className="relative z-10 container-luxury flex min-h-0 items-start pt-[60vh] lg:min-h-[calc(100vh-110px)] lg:items-center lg:pt-0">

          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
            className="max-w-[650px] py-10 sm:py-14 lg:py-24"
          >
            <h1 className="heading-serif text-4xl sm:text-5xl md:text-7xl lg:text-[100px] leading-[0.98] mb-8">
              GOLD ISN'T
              <br />
              JUST A COLOR
              <br />
              <span className="italic text-[#96691C] font-bold text-5xl sm:text-6xl md:text-7xl lg:text-[60px]">IT'S A SCENT</span>
            </h1>

            <p className="max-w-[390px] text-sm md:text-base text-white/75 leading-7 mb-10">
              Meet DAHAB by Arabian Perfumes, named for the Arabic word for GOLD
            </p>

            <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:gap-5">

              {/* DISCOVER COLLECTION */}
              <a
                href="#collections"
                className="group inline-flex w-full sm:w-auto items-center justify-between sm:justify-center gap-3
                  border border-white bg-transparent text-white
                  px-4 sm:px-5 py-3
                  text-[9px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.16em] uppercase
                  transition-all duration-300
                  hover:bg-white/30 hover:text-black hover:border-white/30"
              >
                <span>DISCOVER THE COLLECTION</span>
                <ArrowRight
                  size={15}
                  className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                />
              </a>

            </div>

          </motion.div>
        </div>

        {/* Campaign Number */}
        <div className="absolute bottom-8 right-8 z-10 hidden md:block">
          <p className="text-[9px] tracking-[0.2em] text-white/70">
            ARABIAN PERFUMES — COLLECTION 001
          </p>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="relative z-10 mt-0 pb-2 flex flex-col items-center gap-1
            md:absolute md:bottom-8 md:left-1/2 md:mt-0 md:pb-0 md:-translate-x-1/2"
        >
          <span className="text-[8px] tracking-[0.25em] text-white/70">
            DISCOVER
          </span>

          <ChevronDown size={16} className="text-white/70" />
        </motion.div>
      </section>

      {/* STANDARD COLLECTION */}
      <section
        id="collections"
        className="bg-[#eeeae1] py-20 md:py-28"
      >
        <div className="container-luxury">

          {/* Section Heading */}
          <div className="text-center mb-14 md:mb-20">
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="section-label mb-5"
            >
              ARABIAN PERFUME'S
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="heading-serif text-3xl md:text-6xl mb-6"
            >
              STANDARD COLLECTION
            </motion.h2>

            <p className="text-sm text-[#77736b] max-w-lg mx-auto leading-7">
              A collection of exceptional fragrances. Each fragrance tells a story
              through its ingredients, its character and
              <br />
              its long lasting impression.
            </p>
          </div>

          {/* Product Carousel */}
          <ProductCarousel products={products} />

          {/* View All */}
          <div className="text-center mt-14">
            <a href="/standard-collections" className="button-luxury">
              EXPLORE ALL FRAGRANCES
              <ArrowRight size={15} />
            </a>
          </div>

        </div>
      </section>

      {/* LUXURY SCENTS - MOVING RIGHT */}
      <section className="w-full overflow-hidden bg-black py-2 sm:py-3">
        <motion.div
          className="flex w-max"
          animate={{ x: ["-50%", "0%"] }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {[0, 1].map((item) => (
            <div key={item} className="flex shrink-0">
              {Array.from({ length: 6 }).map((_, index) => (
                <span
                  key={index}
                  className="whitespace-nowrap px-4 sm:px-6 text-[14px] sm:text-5xl font-light tracking-[0.14em] text-[#f7f5f0]"
                >
                  ARABIAN AURA
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </section>

      {/* HONEST PRICES - MOVING LEFT */}
      <section className="w-full overflow-hidden bg-[#c49a70] py-2 sm:py-3">
        <motion.div
          className="flex w-max"
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {[0, 1].map((item) => (
            <div key={item} className="flex shrink-0">
              {Array.from({ length: 6 }).map((_, index) => (
                <span
                  key={index}
                  className="whitespace-nowrap px-4 sm:px-6 text-[14px] sm:text-5xl font-light tracking-[0.14em] text-[#f7f5f0]"
                >
                  LUXURY SCENTS
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </section>

      {/* SIGNATURE COLLECTION */}
      <section
        id="collections"
        className="bg-[#eeeae1] py-10 md:py-28"
      >
        <div className="container-luxury">

          {/* Section Heading */}
          <div className="text-center mb-11 md:mb-20">
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="section-label mb-9 font-bold  text-[5px]"
            >
              MADE IN THE KUWAIT
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="section-label mb-1"
            >
              ARABIAN PERFUME'S
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="heading-serif text-2xl md:text-6xl font-bold mb-6"
            >
              SIGNATURE COLLECTION
            </motion.h2>

            <p className="text-sm text-[#77736b] max-w-lg mx-auto leading-7">
              A collection of exceptional fragrances, each with a unique signature of elegance and lasting impression
            </p>
          </div>

          {/* Product Carousel */}
          <ProductCarousel products={signatureProducts} />

          {/* View All */}
          <div className="text-center mt-14">
            <a href="/signature-collections" className="button-luxury">
              EXPLORE ALL FRAGRANCES
              <ArrowRight size={15} />
            </a>
          </div>

        </div>
      </section>


      {/* PRODUCT OF THE WEEK */}
      <section className="bg-white text-[#26332c]">
        {/* Heading */}
        <div className="px-5 py-14 text-center md:py-20">
          <p className="mb-5 text-xs tracking-[0.2em] uppercase text-[#77736b]">
            OUR SELECTION
          </p>

          <h2 className="text-2xl font-light tracking-[0.16em] sm:text-3xl md:text-4xl">
            PRODUCT OF THE WEEK
          </h2>
        </div>

        {/* Product Image */}
        <div className="w-full bg-[#eeeae1]">
          <div className="-mx-4 sm:mx-0">
            <ProductImageGallery
              images={[
                products[0].image,
                ...products[0].galleryImages,
              ]}
              name={products[0].name}
            />
          </div>
        </div>

        {/* Product Information */}
        <div className="mx-auto max-w-3xl px-6 py-12 sm:px-10 md:py-16">

          <div className="mb-8">

            <p className="text-[9px] tracking-[0.16em] uppercase text-[#8a8378] mb-2">
              THE STANDARD COLLECTION
            </p>
            
            <h3 className="heading-serif mb-4 text-2xl font-normal tracking-normal sm:text-3xl">
              ESSENCE ELIXIR
            </h3>

            <div className="flex flex-wrap items-center gap-5">
              <span className="text-lg tracking-[0.12em] text-[#b59a70]">
                ₹1,399
              </span>
              <span className="text-xs tracking-[0.12em] text-[#77736b]">
                50ML
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="border-y border-[#ded9d0]">
            <button
              type="button"
              onClick={() => setDescriptionOpen(!descriptionOpen)}
              className="flex w-full items-center justify-between py-6 text-left text-sm tracking-[0.16em] uppercase"
            >
              DESCRIPTION
              <span className="text-xl">
                {descriptionOpen ? "−" : "+"}
              </span>
            </button>

            {descriptionOpen && (
              <div className="pb-6 text-sm leading-8 text-[#77736b]">
                Essence Elixir by Arabian Perfumes.

                <p className="mt-3">
                  Top Notes: Sandalwood, Cedar, Amber
                </p>
                <p>
                  Middle Notes: Rose, Jasmine, Lavender
                </p>
                <p>
                  Base Notes: Oud, Patchouli, Vanilla
                </p>
              </div>
            )}
          </div>

          {/* Size Selector */}
          <div className="mt-10">
            <p className="mb-4 text-sm">Size:</p>

            <button
              type="button"
              onClick={() => setFeaturedSize("50ml")}
              aria-pressed={featuredSize === "50ml"}
              className={`flex h-[30px] w-[50px] items-center justify-center border text-sm transition-colors duration-200 ${
                featuredSize === "50ml"
                  ? "border-[#262421] bg-[#a6a198] text-[#262421]"
                  : "border-[#262421] bg-transparent text-[#262421]"
              }`}
            >
              50ml
            </button>
          </div>

          {/* Quantity Selector */}
          <div className="mt-8 flex h-14 w-40 items-center justify-between border border-[#ded9d0]">
            <button
              type="button"
              onClick={() =>
                setFeaturedQuantity((quantity) => Math.max(1, quantity - 1))
              }
              className="flex h-full w-12 items-center justify-center text-xl"
              aria-label="Decrease quantity"
            >
              −
            </button>

            <span className="text-sm">{featuredQuantity}</span>

            <button
              type="button"
              onClick={() =>
                setFeaturedQuantity((quantity) => quantity + 1)
              }
              className="flex h-full w-12 items-center justify-center text-xl"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          {/* Add to Cart */}
          <button
            type="button"
            onClick={() => {
              const existing = JSON.parse(
                localStorage.getItem("oude-cart") || "[]"
              );

              const updated = [
                ...existing,
                {
                  ...products[0],
                  selectedSize: featuredSize,
                  quantity: featuredQuantity,
                },
              ];

              localStorage.setItem("oude-cart", JSON.stringify(updated));
              setFeaturedAdded(true);
            }}
            className="mt-10 w-full bg-black px-6 py-5 text-sm tracking-[0.2em] text-white transition-colors hover:bg-[#3b4b40]"
          >
            {featuredAdded ? "ADDED TO CART ✓" : "ADD TO CART"}
          </button>

          <a
            href="/products/essence-elixir"
            className="mt-6 block text-center text-xs tracking-[0.15em] underline underline-offset-4"
          >
            VIEW PRODUCT DETAILS
          </a>
        </div>
      </section>

      {/* Concentrated OIL */}
      <section
        id="collections"
        className="bg-[#eeeae1] py-15 md:py-28"
      >
        <div className="container-luxury">

          {/* Section Heading */}
          <div className="text-center mb-14 md:mb-20">
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="section-label mb-2"
            >
              CONCENTRATED OILS
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="heading-serif text-3xl md:text-6xl mb-6"
            >
              STANDARD COLLECTION
            </motion.h2>

            <p className="text-sm text-[#77736b] max-w-lg mx-auto leading-7">
              Discover the richness of highly concentrated fragrance oils,
              where captivating aromas meet timeless elegance,
              leaving a lasting impression with every drop.
            </p>
          </div>

          {/* Product Carousel */}
          <ProductCarousel products={concentratedOilProducts} />

          {/* View All */}
          <div className="text-center mt-14">
            <a href="/concentrated-oils" className="button-luxury">
              EXPLORE ALL FRAGRANCES
              <ArrowRight size={15} />
            </a>
          </div>

        </div>
      </section>

      {/* ADD TO BAG NOTIFICATION */}
      {addedProduct && (
        <div className="fixed bottom-6 right-6 z-[100] bg-[#171614] text-[#f7f5f0] px-6 py-4 shadow-xl">
          <p className="text-[9px] tracking-[0.16em] uppercase text-[#b59a69] mb-2">
            Added to your bag
          </p>

          <p className="text-sm">
            {addedProduct}
          </p>

          <p className="text-xs text-white/60 mt-2">
            Items in bag: {bagCount}
          </p>
        </div>
      )}

      <Footer />
    </main>
  );
}