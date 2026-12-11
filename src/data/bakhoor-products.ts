import type { PerfumeProduct } from "@/components/ProductCard";

export const bakhoorProducts: PerfumeProduct[] = [
  {
    id: 301,
    slug: "arabian-signature",
    name: "Arabian Signature",
    storyTitle: "The Essence of Royalty",
    subtitle: "THE BAKHOOR COLLECTION",
    price: 899,
    image: "/images/optimized/Bakhoor 1.webp",
    galleryImages: [
      "/images/optimized/Bakhoor.webp"
    ],
    stockStatus: "IN_STOCK",
    tagline: "",
    description:
      "",
    story:
      "Inspired by traditional Arabian hospitality, Royal Bakhoor fills your surroundings with an inviting fragrance.",
    character: "Warm, woody and luxurious",
    highlights: [
      "Rich Arabian-inspired aroma",
      "Ideal for home fragrance",
      "Suitable for special occasions",
    ],
    volume: "20g",
    fragranceDetails: [
      { label: "Top Notes", value: "Saffron & Bergamot" },
      { label: "Heart Notes", value: "Rose & Oud" },
      { label: "Base Notes", value: "Amber & Sandalwood" },
    ],
  },
];