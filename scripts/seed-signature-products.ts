
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const { prisma } = require("../src/lib/prisma");

const products = [
  {
    slug: "addiction",
    name: "Addiction",
    storyTitle: "The Royal Scent",
    subtitle: "THE SIGNATURE COLLECTION",
    price: 1699,
    image: "/images/optimized/Addiction 1.webp",
    story:
      "ROYAL OUD by Arabian Perfumes. A luxurious blend of precious woods, warm spices and elegant oriental accords, created for those who appreciate distinction.",
    character: "Rich, powerful and sophisticated",
    highlights: [
      "Oud-inspired character",
      "Elegant oriental composition",
      "A distinctive signature fragrance",
    ],
    volume: "50ml",
    notes: [
      ["Top Notes", "Saffron & Bergamot"],
      ["Heart Notes", "Rose & Oud"],
      ["Base Notes", "Amber & Sandalwood"],
    ],
  },
  {
    slug: "oud-absolute",
    name: "Oud Absolute",
    storyTitle: "The Amber Scent",
    subtitle: "THE SIGNATURE COLLECTION",
    price: 1899,
    image: "/images/optimized/Oud Absolute 1.webp",
    story:
      "IMPERIAL AMBER by Arabian Perfumes. A warm composition that balances delicate florals with rich amber and sophisticated woods.",
    character: "Warm, elegant and captivating",
    highlights: [
      "Amber-inspired identity",
      "Warm oriental character",
      "Elegant and memorable personality",
    ],
    volume: "50ml",
    notes: [
      ["Top Notes", "Pink Pepper & Citrus"],
      ["Heart Notes", "Jasmine & Amber"],
      ["Base Notes", "Musk & Vanilla"],
    ],
  },
  {
    slug: "seduction",
    name: "Seduction",
    storyTitle: "The Midnight Scent",
    subtitle: "THE SIGNATURE COLLECTION",
    price: 1799,
    image: "/images/optimized/Seduction 1.webp",
    story:
      "MIDNIGHT MAJESTY by Arabian Perfumes. An expressive fragrance inspired by the mystery of the night and the elegance of Arabian luxury.",
    character: "Bold, mysterious and distinctive",
    highlights: [
      "Spicy aromatic character",
      "Deep woody composition",
      "A confident evening fragrance",
    ],
    volume: "50ml",
    notes: [
      ["Top Notes", "Black Pepper & Cardamom"],
      ["Heart Notes", "Cedarwood & Leather"],
      ["Base Notes", "Oud & Patchouli"],
    ],
  },
];

async function main() {
  for (const item of products) {
    await prisma.product.upsert({
      where: { slug: item.slug },

      create: {
        slug: item.slug,
        name: item.name,
        subtitle: item.subtitle,
        description: "",
        storyTitle: item.storyTitle,
        story: item.story,
        character: item.character,
        highlights: item.highlights,
        category: "PERFUME",
        collection: "signature",
        price: item.price,
        currency: "INR",
        stockStatus: "IN_STOCK",
        isPublished: true,

        images: {
          create: {
            url: item.image,
            alt: item.name,
            position: 0,
            isPrimary: true,
          },
        },

        variants: {
          create: {
            size: item.volume,
            price: item.price,
            isActive: true,
          },
        },

        fragranceNotes: {
          create: item.notes.map(([type, name], index) => ({
            type,
            name,
            position: index,
          })),
        },
      },

      update: {
        name: item.name,
        subtitle: item.subtitle,
        description: "",
        storyTitle: item.storyTitle,
        story: item.story,
        character: item.character,
        highlights: item.highlights,
        category: "PERFUME",
        collection: "signature",
        price: item.price,
        stockStatus: "IN_STOCK",
        isPublished: true,

        images: {
          deleteMany: {},
          create: {
            url: item.image,
            alt: item.name,
            position: 0,
            isPrimary: true,
          },
        },

        variants: {
          deleteMany: {},
          create: {
            size: item.volume,
            price: item.price,
            isActive: true,
          },
        },

        fragranceNotes: {
          deleteMany: {},
          create: item.notes.map(([type, name], index) => ({
            type,
            name,
            position: index,
          })),
        },
      },
    });

    console.log(`Synced: ${item.name}`);
  }
}

main()
  .catch((error) => {
    console.error("Signature product sync failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
