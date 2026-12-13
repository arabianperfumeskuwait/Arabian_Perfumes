import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

import { Prisma } from "../src/generated/prisma/client";
import { prisma } from "../src/lib/prisma";

const products = [
  {
    slug: "oud-al-amiri",
    name: "Oud Al Amiri",
    storyTitle: "OUD AL AMIRI",
    subtitle: "THE STANDARD COLLECTION",
    price: 1099,
    image: "/images/Oud al amiri 1.jpeg",
    gallery: [
      "/images/Oud al amiri main.jpeg",
      "/images/Oud al amiri box.jpeg",
      "/images/Oud al amiri text.jpeg",
    ],
    stockStatus: "IN_STOCK",
    story: "OUD AL AMIRI by Arabian Perfumes\nA deep, regal oud in a gold-capped bottle, finished with Arabic calligraphy on a black box. Three words sum it up: Timeless. Bold. Refined.",
    character: "Rich, woody and sophisticated",
    highlights: [
      "Oud-inspired character",
      "Warm oriental composition",
      "A distinctive concentrated fragrance oil",
    ],
    notes: [
      ["TOP", "Saffron, Spices"],
      ["MIDDLE", "Oud, Rose"],
      ["BASE", "Amber, Musk, Sandalwood"],
    ],
    accords: [
      { name: "Woody", strength: 100, color: "#754018", textColor: "#FFFFFF" },
      { name: "Warm Spicy", strength: 88, color: "#D44216", textColor: "#FFFFFF" },
      { name: "Green", strength: 67, color: "#4EAB5C", textColor: "#FFFFFF" },
    ],
  },
  {
    slug: "oud-ali-qadar",
    name: "Oud Ali Qadar",
    storyTitle: "OUD ALI QADAR",
    subtitle: "THE STANDARD COLLECTION",
    price: 1099,
    image: "/images/optimized/Oud ali qadar 1.webp",
    gallery: [
      "/images/Oud ali qadar main.jpeg",
      "/images/Oud ali qadar box.jpeg",
      "/images/Oud ali qadar text.jpeg",
    ],
    stockStatus: "OUT_OF_STOCK",
    story: "OUD ALI QADAR by Arabian Perfumes\nA premium attar in a hand-finished gold-capped bottle, made for anyone who treats fragrance as a tradition worth keeping. The name means oud of high esteem, and it's priced in prestige, not just in price.",
    character: "Soft, elegant and refined",
    highlights: [
      "White musk character",
      "Delicate floral composition",
      "A smooth and elegant fragrance oil",
    ],
    notes: [
      ["TOP", "White Musk, Citrus"],
      ["MIDDLE", "Floral Musk, Jasmine"],
      ["BASE", "Soft Amber, Sandalwood"],
    ],
    accords: [
      { name: "Woody", strength: 100, color: "#774313", textColor: "#FFFFFF" },
      { name: "Amber", strength: 80, color: "#C86C3D", textColor: "#FFFFFF" },
      { name: "Oud", strength: 60, color: "#90837D", textColor: "#FFFFFF" },
      { name: "Animalic", strength: 57, color: "#B88D6A", textColor: "#FFFFFF" },
      { name: "Warm Spicy", strength: 55, color: "#E87E67", textColor: "#FFFFFF" },
      { name: "Balsamic", strength: 55, color: "#CDB39A", textColor: "#FFFFFF" },
      { name: "Sweet", strength: 53, color: "#F5878A", textColor: "#FFFFFF" },
      { name: "Smoky", strength: 45, color: "#BAB0BB", textColor: "#FFFFFF" },
    ],
  },
  {
    slug: "pure-musk",
    name: "Pure Musk",
    storyTitle: "PURE MUSK",
    subtitle: "THE STANDARD COLLECTION",
    price: 1049,
    image: "/images/optimized/Pure musk 1.webp",
    gallery: [
      "/images/Pure musk main .jpeg",
      "/images/Pure musk box.jpeg",
      "/images/Pure musk text.jpeg",
    ],
    stockStatus: "IN_STOCK",
    story: "PURE MUSK by Arabian Perfumes\nA clean, soft, skin-close musk in a milky-white bottle with gold detailing. Musk has been part of Arabian perfumery for generations, and this one keeps it simple and timeless.",
    character: "Regal, warm and distinctive",
    highlights: [
      "Oriental fragrance identity",
      "Spiced floral composition",
      "A distinctive Arabian fragrance oil",
    ],
    notes: [
      ["TOP", "Cardamom, Saffron"],
      ["MIDDLE", "Rose, Oud, Amber"],
      ["BASE", "Vanilla, Musk, Woods"],
    ],
    accords: [
      { name: "Musky", strength: 100, color: "#E9D5E9", textColor: "#FFFFFF" },
      { name: "White Floral", strength: 83, color: "#EDF3FA", textColor: "#FFFFFF" },
      { name: "Powdery", strength: 68, color: "#F1E5D9", textColor: "#FFFFFF" },
      { name: "Yellow Floral", strength: 66, color: "#FFE957", textColor: "#FFFFFF" },
      { name: "Woody", strength: 54, color: "#AD8D70", textColor: "#FFFFFF" },
      { name: "Sweet", strength: 49, color: "#F1878D", textColor: "#FFFFFF" },
      { name: "Animalic", strength: 47, color: "#BE9D81", textColor: "#FFFFFF" },
      { name: "Amber", strength: 46, color: "#D99A7D", textColor: "#FFFFFF" },
      { name: "Fruity", strength: 45, color: "#F99A88", textColor: "#FFFFFF" },
    ],
  },
  {
    slug: "silk-e-hayat",
    name: "Silk E Hayat",
    storyTitle: "SILK-E-HAYAT",
    subtitle: "THE STANDARD COLLECTION",
    price: 1049,
    image: "/images/optimized/Silk e hayat 1.webp",
    gallery: [
      "/images/Silk e hayat main.jpeg",
      "/images/Silk e hayat box.jpeg",
      "/images/Silk e hayat text.jpeg",
    ],
    stockStatus: "IN_STOCK",
    tagline: "  ",
    story: "SILK-E-HAYAT by Arabian Perfumes\nA fragrance made for quiet luxury. Clear and delicate in its gold-capped bottle, and finished with a smooth, silky elegance, it's a touch of timeless luxury in a compact 6 ml size.",
    character: "Warm, elegant and captivating",
    highlights: [
      "Amber-inspired identity",
      "Warm oriental character",
      "An elegant concentrated fragrance oil",
    ],
    notes: [
      ["TOP", "Citrus, Pink Pepper, Saffron"],
      ["MIDDLE", "Amber, Rose, Jasmine"],
      ["BASE", "Oud, Tonka Bean, Musk"],
    ],
    accords: [
      { name: "Powdery", strength: 100, color: "#EDDCCC", textColor: "#FFFFFF" },
      { name: "White Floral", strength: 87, color: "#EDF4FA", textColor: "#FFFFFF" },
      { name: "Amber", strength: 70, color: "#CC7A4B", textColor: "#FFFFFF" },
      { name: "Fresh", strength: 64, color: "#BAECF3", textColor: "#FFFFFF" },
      { name: "Green", strength: 53, color: "#6FBA77", textColor: "#FFFFFF" },
      { name: "Vanilla", strength: 52, color: "#FDFDDB", textColor: "#FFFFFF" },
      { name: "Sweet", strength: 51, color: "#F58B8D", textColor: "#FFFFFF" },
      { name: "Warm Spicy", strength: 50, color: "#E58873", textColor: "#FFFFFF" },
      { name: "Balsamic", strength: 48, color: "#D1BBA3", textColor: "#FFFFFF" },
    ],
  },
  {
    slug: "oud-and-roses",
    name: "Oud And Roses",
    storyTitle: "OUD & ROSES",
    subtitle: "THE STANDARD COLLECTION",
    price: 899,
    image: "/images/optimized/Oud and roses 1.webp",
    gallery: [
      "/images/Oud and roses main.jpeg",
      "/images/Oud and roses text.jpeg",
    ],
    stockStatus: "IN_STOCK",
    tagline: "Warmth wrapped in Arabian elegance",
    description: "A concentrated amber fragrance with warm oriental accords, delicate florals and sophisticated woods.",
    story: "OUD & ROSES by Arabian Perfumes\nWhere deep, smoky oud meets the softness of rose. It's romantic, rich and crafted for a lasting impression.",
    character: "Warm, elegant and captivating",
    highlights: [
      "Amber-inspired identity",
      "Warm oriental character",
      "An elegant concentrated fragrance oil",
    ],
    notes: [
      ["TOP", "Citrus, Pink Pepper, Saffron"],
      ["MIDDLE", "Amber, Rose, Jasmine"],
      ["BASE", "Oud, Tonka Bean, Musk"],
    ],
    accords: [
      { name: "Rose", strength: 100, color: "#FD026B", textColor: "#FFFFFF" },
      { name: "Oud", strength: 75, color: "#857B76", textColor: "#FFFFFF" },
      { name: "Floral", strength: 50, color: "#FE9FBD", textColor: "#FFFFFF" },
      { name: "Fresh S..", strength: 37, color: "#C3E691", textColor: "#FFFFFF" },
      { name: "Citrus", strength: 30, color: "#FCFEB4", textColor: "#FFFFFF" },
    ],
  },
  {
    slug: "sheikha",
    name: "Sheikha",
    storyTitle: "The Essence of Sheikha",
    subtitle: "THE STANDARD COLLECTION",
    price: 899,
    image: "/images/Sheikha box.jpeg",
    gallery: [],
    stockStatus: "IN_STOCK",
    tagline: "Warmth wrapped in Arabian elegance",
    description: "A concentrated amber fragrance with warm oriental accords, delicate florals and sophisticated woods.",
    story: "ROYAL AMBER by Arabian Perfumes. A warm composition balancing delicate florals with rich amber, precious oud and sophisticated woods.",
    character: "Warm, elegant and captivating",
    highlights: [
      "Amber-inspired identity",
      "Warm oriental character",
      "An elegant concentrated fragrance oil",
    ],
    notes: [
      ["TOP", "Citrus, Pink Pepper, Saffron"],
      ["MIDDLE", "Amber, Rose, Jasmine"],
      ["BASE", "Oud, Tonka Bean, Musk"],
    ],
    accords: [
      { name: "Woody", strength: 100, color: "#754018", textColor: "#FFFFFF" },
      { name: "White Floral", strength: 88, color: "#EDF4FA", textColor: "#FFFFFF" },
      { name: "Vanilla", strength: 88, color: "#FFFFC2", textColor: "#FFFFFF" },
      { name: "Fruity", strength: 88, color: "#FF593F", textColor: "#FFFFFF" },
      { name: "Soft Spicy", strength: 85, color: "#E58A6A", textColor: "#FFFFFF" },
      { name: "Floral", strength: 83, color: "#F66E9B", textColor: "#FFFFFF" },
      { name: "Powdery", strength: 80, color: "#F1E4D7", textColor: "#FFFFFF" },
      { name: "Fresh Spicy", strength: 75, color: "#9AD34F", textColor: "#FFFFFF" },
      { name: "Musky", strength: 61, color: "#EDE1F0", textColor: "#FFFFFF" },
      { name: "Aromatic", strength: 60, color: "#78BDB0", textColor: "#FFFFFF" },
    ],
  },
];

async function syncProducts() {
  for (const item of products) {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUnique({
        where: { slug: item.slug },
        include: { variants: true },
      });

      if (!existing) {
        throw new Error(
          `Product "${item.slug}" does not exist in Neon. Add it first rather than creating a duplicate.`,
        );
      }

      const product = await tx.product.update({
        where: { slug: item.slug },
        data: {
          name: item.name,
          subtitle: item.subtitle,
          storyTitle: item.storyTitle,
          story: item.story,
          tagline: item.tagline ?? "",
          description: item.description ?? "",
          character: item.character,
          highlights: item.highlights,
          mainAccords: item.accords as Prisma.InputJsonValue,
          category: "CONCENTRATED_OIL",
          collection: "concentrated-oil",
          price: item.price,
          stockStatus: item.stockStatus,
          isPublished: true,
        },
      });

      // Replace product images while keeping the existing Product ID.
      await tx.productImage.deleteMany({
        where: { productId: product.id },
      });

      const imageList = [item.image, ...item.gallery];

      for (let position = 0; position < imageList.length; position++) {
        await tx.productImage.create({
          data: {
            productId: product.id,
            url: imageList[position],
            alt: `${item.name}${position === 0 ? "" : " Gallery"}`,
            position,
            isPrimary: position === 0,
          },
        });
      }

      // Replace fragrance notes.
      await tx.fragranceNote.deleteMany({
        where: { productId: product.id },
      });

      for (let position = 0; position < item.notes.length; position++) {
        const [type, name] = item.notes[position];

        await tx.fragranceNote.create({
          data: {
            productId: product.id,
            type,
            name,
            position,
          },
        });
      }

      // Update the existing 6ml variant and preserve its stock and SKU.
      const existingVariant = existing.variants[0];

      if (existingVariant) {
        await tx.productVariant.update({
          where: { id: existingVariant.id },
          data: {
            size: "6ml",
            price: item.price,
            isActive: true,
          },
        });

        // Remove any additional variants, if present.
        await tx.productVariant.deleteMany({
          where: {
            productId: product.id,
            id: { not: existingVariant.id },
          },
        });
      } else {
        await tx.productVariant.create({
          data: {
            productId: product.id,
            size: "6ml",
            price: item.price,
            stock: 0,
            isActive: true,
          },
        });
      }

      console.log(`Updated: ${item.name} (${product.id})`);
    });
  }
}

syncProducts()
  .catch((error) => {
    console.error("Concentrated oil sync failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
