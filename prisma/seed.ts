
import dotenv from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Prisma } from "../src/generated/prisma/client";

import { products } from "../src/data/products";
import { signatureProducts } from "../src/data/signature-products";
import { concentratedOilProducts } from "../src/data/concentrated-oil-products";
import { bakhoorProducts } from "../src/data/bakhoor-products";
import { impressionProducts } from "@/data/impression-products";
import { collectionProducts } from "@/data/collection-products";

dotenv.config({ path: ".env.local" });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured in .env.local");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const catalogue = [
  ...products.map((product) => ({
    product,
    collection: "standard",
  })),
  ...signatureProducts.map((product) => ({
    product,
    collection: "signature",
  })),
  ...concentratedOilProducts.map((product) => ({
    product,
    collection: "concentrated-oil",
  })),
  ...bakhoorProducts.map((product) => ({
    product,
    collection: "bakhoor",
  })),
  ...impressionProducts.map((product) => ({
    product,
    collection: "impression",
  })),
  ...collectionProducts.map((product) => ({
    product,
    collection: "collection",
  })),
];

async function seed() {
  console.log("\nStarting Oude Luxury product migration...\n");

  let created = 0;
  let skipped = 0;

  for (const entry of catalogue) {
    const product = entry.product;
    const collection = entry.collection;

    const existing = await prisma.product.findUnique({
      where: { slug: product.slug },
      select: { id: true },
    });

    if (existing) {
      console.log(`SKIPPED: ${product.name} (${product.slug}) already exists`);
      skipped++;
      continue;
    }

    const imageUrls = [
      ...new Set([product.image, ...(product.galleryImages ?? [])]),
    ].filter(Boolean);

    const highlights = product.highlights
      ? (product.highlights as Prisma.InputJsonValue)
      : undefined;

    const mainAccords = product.mainAccords
      ? (product.mainAccords as unknown as Prisma.InputJsonValue)
      : undefined;

    await prisma.product.create({
      data: {
        slug: product.slug,
        name: product.name,
        nameSub: product.nameSub ?? null,
        subtitle: product.subtitle ?? null,
        shortDescription: product.tagline?.trim() || null,
        description: product.description ?? "",
        storyTitle: product.storyTitle ?? null,
        story: product.story ?? null,
        storyHighlight: product.storyHighlight ?? null,
        character: product.character ?? null,
        highlights,
        mainAccords,

        category:
          (collection === "bakhoor" ? "BAKHOOR" : "PERFUME") +
          (collection === "collection" ? " COLLECTION" : ""),
        collection,
        price: product.price,
        currency: "INR",
        stockStatus: product.stockStatus,
        isPublished: true,
        isFeatured: false,

        images: {
          create: imageUrls.map((url, index) => ({
            url,
            alt: `${product.name} - ${index === 0 ? "Main image" : `Gallery image ${index}`}`,
            position: index,
            isPrimary: index === 0,
          })),
        },

        variants: {
          create: {
            size: product.volume ?? (
              collection === "bakhoor"
                ? "20g"
                : collection === "impression"
                  ? "30ml"
                  : collection === "collection"
                    ? "50ml"
                    : collection === "concentrated-oil"
                      ? "6ml"
                      : "50ml"
            ),
            price: product.price,
            stock: 0,
            isActive: true,
          },
        },

        fragranceNotes: {
          create: product.fragranceDetails.map((note, index) => ({
            type: note.label,
            name: note.value,
            position: index,
          })),
        },
      },
    });

    console.log(`CREATED: ${product.name} (${product.slug})`);
    created++;
  }

  const total = await prisma.product.count();

  console.log("\n--------------------------------");
  console.log("PRODUCT SEED SUMMARY");
  console.log("--------------------------------");
  console.log(`Source products: ${catalogue.length}`);
  console.log(`Created: ${created}`);
  console.log(`Skipped: ${skipped}`);
  console.log(`Total database products: ${total}`);
  console.log("--------------------------------\n");

  if (created + skipped !== catalogue.length) {
    throw new Error("Product seed verification failed.");
  }
}

seed()
  .catch((error) => {
    console.error("\nProduct seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
