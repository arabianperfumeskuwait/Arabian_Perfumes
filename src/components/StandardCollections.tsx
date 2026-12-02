
"use client";

import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard, { PerfumeProduct } from "@/components/ProductCard";

const products: PerfumeProduct[] = [
  {
    id: 1,
    slug: "essence-elixir",
    name: "Essence Elixir",
    subtitle: "THE STANDARD COLLECTION",
    price: 1399,
    category: "Intense · Oud Wood",
    image: "/images/Essence elixir.jpeg",
    galleryImages: ["/images/Essence elixir.jpeg"],
    stockStatus: "IN_STOCK",
    storyTitle: "The Story of Essence Elixir",
    story: "Essence Elixir is a luxurious fragrance that captures the essence of Arabian perfumery. With its rich and intense notes, it is a true masterpiece of fragrance.",
    fragranceDetails: [
      {
        label: "Top Notes",
        value: "Sandalwood, Amber, Musk",
      },
      {
        label: "Heart Notes",
        value: "Rose, Jasmine, Violet",
      },
      {
        label: "Base Notes",
        value: "Patchouli, Cedar, Vetiver",
      },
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
    galleryImages: ["/images/Heritage noir main.jpeg"],
    stockStatus: "IN_STOCK",
    storyTitle: "The Story of Heritage Noir",
    story: "Heritage Noir is a fragrance that captures the essence of the night. With its aquatic and cedar lime notes, it is a true masterpiece of fragrance.",
    fragranceDetails: [
      {
        label: "Top Notes",
        value: "Aquatic, Cedar, Lime",
      },
      {
        label: "Heart Notes",
        value: "Leather, Amber, Musk",
      },
      {
        label: "Base Notes",
        value: "Patchouli, Cedar, Vetiver",
      },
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
    galleryImages: ["/images/Dahab ingredients .png"],
    stockStatus: "IN_STOCK",
    storyTitle: "The Story of Dahab",
    story: "Dahab is a fragrance that captures the essence of the desert. With its royal and oud wood notes, it is a true masterpiece of fragrance.",
    fragranceDetails: [
      {
        label: "Top Notes",
        value: "Sandalwood, Amber, Musk",
      },
      {
        label: "Heart Notes",
        value: "Rose, Jasmine, Violet",
      },
      {
        label: "Base Notes",
        value: "Patchouli, Cedar, Vetiver",
      },
    ],
  },
  {
    id: 4,
    slug: "urban-legend",
    name: "Urban Legend",
    nameSub: "965",
    subtitle: "THE STANDARD COLLECTION",
    price: 1499,
    category: "Leather · Mysterious",
    image: "/images/Urban legend main.png",
    galleryImages: ["/images/Urban legend main.png"],
    stockStatus: "IN_STOCK",
    storyTitle: "The Story of Urban Legend",
    story: "Urban Legend is a fragrance that captures the essence of the city. With its leather and mysterious notes, it is a true masterpiece of fragrance.",
    fragranceDetails: [
      {
        label: "Top Notes",
        value: "Sandalwood, Amber, Musk",
      },
      {
        label: "Heart Notes",
        value: "Rose, Jasmine, Violet",
      },
      {
        label: "Base Notes",
        value: "Patchouli, Cedar, Vetiver",
      },
    ],
  },
  {
    id: 5,
    slug: "velvety-vanille",
    name: "Velvety Vanille",
    subtitle: "THE STANDARD COLLECTION",
    price: 1499,
    category: "Velvety · Amber",
    image: "/images/Velvety vanille box.jpeg",
    galleryImages: ["/images/Velvety vanille box.jpeg"],
    stockStatus: "IN_STOCK",
    storyTitle: "The Story of Velvety Vanille",
    story: "Velvety Vanille is a fragrance that captures the essence of luxury. With its velvety and amber notes, it is a true masterpiece of fragrance.",
    fragranceDetails: [
      {
        label: "Top Notes",
        value: "Sandalwood, Amber, Musk",
      },
      {
        label: "Heart Notes",
        value: "Rose, Jasmine, Violet",
      },
      {
        label: "Base Notes",
        value: "Patchouli, Cedar, Vetiver",
      },
    ],
  },
  {
    id: 6,
    slug: "blush-bomb",
    name: "Blush Bomb",
    subtitle: "THE STANDARD COLLECTION",
    price: 1299,
    category: "Citrus · Amber",
    image: "/images/Blush bomb main.jpeg",
    galleryImages: ["/images/Blush bomb main.jpeg"],
    stockStatus: "IN_STOCK",
    storyTitle: "The Story of Blush Bomb",
    story: "Blush Bomb is a fragrance that captures the essence of joy. With its citrus and amber notes, it is a true masterpiece of fragrance.",
    fragranceDetails: [
      {
        label: "Top Notes",
        value: "Sandalwood, Amber, Musk",
      },
      {
        label: "Heart Notes",
        value: "Rose, Jasmine, Violet",
      },
      {
        label: "Base Notes",
        value: "Patchouli, Cedar, Vetiver",
      },
    ],
  },
];

export default function StandardCollectionsPage() {
  return (
    <main className="min-h-screen bg-[#f7f5f0]">
      <Header />

      <section className="bg-[#eeeae1] px-5 py-16 sm:py-20 md:py-28">
        <div className="container-luxury">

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
              The Standard Collection
            </motion.h1>

            <p className="mx-auto max-w-lg text-sm leading-7 text-[#77736b]">
              Discover our signature fragrances, crafted with distinctive
              ingredients and inspired by the art of Arabian perfumery.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-8">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>

        </div>
      </section>

      <Footer />
    </main>
  );
}
