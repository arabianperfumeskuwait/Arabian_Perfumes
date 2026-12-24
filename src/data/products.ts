
import type { PerfumeProduct } from "@/components/ProductCard";

export const products: PerfumeProduct[] = [
  {
    id: 1,
    slug: "essence-elixir",
    name: "Essence Elixir",
    storyTitle: "Remembered Scent",
    subtitle: "THE STANDARD COLLECTION",
    price: 1399,
    image: "/images/optimized/Essence elixir 1.webp",
    galleryImages: ["/images/optimized/Essence elixir main.webp", "/images/optimized/Essence elixir ingredients.webp"],
    stockStatus: "IN_STOCK",
    tagline: "",
    description:
      ``,
    story:
      `ESSENCE ELIXIR  by Arabian Perfumes
      A rich, warm blend that feels like an old library at golden hour deep, timeless and impossible to ignore.`,
    character: "Bold, deep and sophisticated",
    highlights: [
      "Oud-inspired character",
      "Rich and intense personality",
      "A statement-making fragrance",
    ],
    volume: "50ml",
    fragranceDetails: [
      {
        label: "Top Notes",
        value: "Rich Rose & Lavender",
      },
      {
        label: "Heart Notes",
        value: "Clove & Fresh Spice",
      },
      {
        label: "Base Notes",
        value: "Deep Amber",
      },
    ],
  },
  {
    id: 2,
    slug: "heritage-noir",
    name: "Heritage Noir",
    storyTitle: "Confident Scent",
    subtitle: "THE STANDARD COLLECTION",
    price: 1399,
    image: "/images/optimized/Heritage noir 1.webp",
    galleryImages: [
      "/images/optimized/Heritage noir main.webp",
      "/images/optimized/Heritage noir ingredients.webp"
    ],
    stockStatus: "IN_STOCK",
    tagline: "GYM WEAR",
    description:
      "",
    story:
      `HERITAGE NOIR by Arabian Perfumes
      A fresh, crisp and unmistakably confident scent, set in a midnight-blue bottle that looks as cool as it smells.`,
    character: "Fresh, refined and contemporary",
    highlights: [
      "Aquatic-inspired character",
      "Cedar-lime inspiration",
      "Modern and elegant personality",
    ],
    volume: "50ml",
    fragranceDetails: [
      {
        label: "Top Notes",
        value: "Pink Peppercorn",
      },
      {
        label: "Heart Notes",
        value: "Lemon",
      },
      {
        label: "Base Notes",
        value: "Cedar & Lime",
      },
    ],
  },
  {
    id: 3,
    slug: "dahab",
    name: "Dahab",
    storyTitle: "Legendary Scent",
    subtitle: "THE STANDARD COLLECTION",
    price: 1399,
    image: "/images/optimized/Dahab 1.webp",
    galleryImages: [
      "/images/optimized/Dahab main .webp",
      "/images/optimized/Dahab ingredients .webp",
      "/images/optimized/Dahab box.webp"
    ],
    stockStatus: "IN_STOCK",
    tagline: "BEST SELLER",
    description:
      "",
    story:
      `DAHAB by Arabian Perfumes
       Gold isn't just a color. It's a scent ,
       named for the Arabic word for gold.`,
    character: "Warm, opulent and regal",
    highlights: [
      "Golden-inspired identity",
      "Oud-inspired character",
      "A luxurious Arabian expression",
    ],
    volume: "50ml",
    fragranceDetails: [
      {
        label: "Top Notes",
        value: "Sicilian Bergamot",
      },
      {
        label: "Heart Notes",
        value: "Patchouli",
      },
      {
        label: "Base Notes",
        value: "Oud Wood & Fir Resin",
      },
    ],
  },
  {
    id: 4,
    slug: "urban-legend",
    name: "Urban Legend",
    nameSub: "965",
    storyTitle: "Kuwaiti Scent",
    subtitle: "THE STANDARD COLLECTION",
    price: 1499,
    image: "/images/optimized/Urban legend 1.webp",
    galleryImages: [
      "/images/optimized/Urban legend main.webp",
      "/images/optimized/Urban legend Ingredients 1.webp",
      "/images/optimized/Urban legend ingredients 2.webp"
    ],
    stockStatus: "IN_STOCK",
    tagline: "MEN'S FAVOURITES",
    description:
      "",
    story:
      `URBAN LEGEND 965 by Arabian Perfumes
       A bold scent with the spirit of Kuwait in every spray ,URBAN LEGEND 965 by Arabian Perfumes,
       a bold scent with the spirit of Kuwait in every spray 🇰🇼`,
    character: "Mysterious, bold and distinctive",
    highlights: [
      "Leather-inspired character",
      "Modern urban identity",
      "Confident and individual personality",
    ],
    volume: "50ml",
    fragranceDetails: [
      {
        label: "Top Notes",
        value: "Mint & Lavender",
      },
      {
        label: "Middle Notes",
        value: "Aromatic Cinnamon",
         },
      {
        label: "Heart Notes",
        value: "Leather & Vetiver",
      },
      {
        label: "Base Notes",
        value: "Oud wood & Frankincense Resin",
      },
    ],
  },
  {
    id: 5,
    slug: "velvety-vanille",
    name: "Velvety Vanille",
    storyTitle: "Vanille Scent",
    subtitle: "THE STANDARD COLLECTION",
    price: 1499,
    image: "/images/optimized/Velvety vanille 1.webp",
    galleryImages: [
      "/images/optimized/Velvety vanille ingredients.webp",
      "/images/optimized/Velvety vanille box.webp"
    ],
    stockStatus: "IN_STOCK",
    tagline: "WOMEN'S FAVOURITES",
    description:
      "",
    story:
      `VELVETY VANILLE by Arabian Perfumes
      A creamy, comforting scent for anyone who wears softness with confidence. Smooth vanilla, delicate florals and a hint of citrus come together in a fragrance that's inviting from the first spray.`,
    character: "Soft, warm and elegant",
    highlights: [
      "Vanilla-inspired identity",
      "Warm amber character",
      "A soft and inviting personality",
    ],
    volume: "50ml",
    fragranceDetails: [
      {
        label: "Top Notes",
        value: "Vanilla",
      },
      {
        label: "Middle Notes",
        value: "Floral",
      },
      {
        label: "Heart Notes",
        value: "Citrus",
      },
      {
        label: "Base Notes",
        value: "Star Anise & Velvet Amber",
      },
    ],
  },
  {
    id: 6,
    slug: "blush-bomb",
    name: "Blush Bomb",
    storyTitle: "Blush Scent",
    subtitle: "THE STANDARD COLLECTION",
    price: 1299,
    discountPrice: 899,
    discountAmount: 400,
    image: "/images/optimized/christmas-blush-bomb.webp",
    galleryImages: [
      "/images/optimized/Blush bomb 1.webp",
      "/images/optimized/Blush bomb main.webp",
      "/images/optimized/Blush Bomb Ingredients.webp"
    ],
    stockStatus: "IN_STOCK",
    tagline: "",
    description:
      "",
    story:
      `BLUSH BOMB by Arabian Perfumes
      A juicy, glowing scent in a bottle the color of liquid amber.`,
    storyHighlight: "Warning: this one turns heads.",
    character: "Bright, vibrant and expressive",
    highlights: [
      "Citrus-inspired character",
      "Warm amber personality",
      "A lively contemporary identity",
    ],
    volume: "50ml",
    fragranceDetails: [
      {
        label: "Top Notes",
        value: "Passion Fruit",
      },
      {
        label: "Middle Notes",
        value: "Lime Slice",
      },
      {
        label: "Heart Notes",
        value: "Oud & Juniper Berries",
      },
      {
        label: "Base Notes",
        value: "Amber",
      },
    ],
  },
];
