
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
  let updated = 0;
  let skipped = 0;

  for (const entry of catalogue) {
    const product = entry.product;
    const collection = entry.collection;

    const existing = await prisma.product.findUnique({
      where: { slug: product.slug },
      select: { id: true },
    });

    if (existing) {
      // Update existing Signature Collection products only.
      // Other existing collections remain untouched.
      if (collection === "signature") {
        const imageUrls = [
          ...new Set([product.image, ...(product.galleryImages ?? [])]),
        ].filter(Boolean);

        const highlights = product.highlights
          ? (product.highlights as Prisma.InputJsonValue)
          : undefined;

        const mainAccords = product.mainAccords
          ? (product.mainAccords as unknown as Prisma.InputJsonValue)
          : undefined;

        await prisma.$transaction(async (tx) => {
          await tx.product.update({
            where: { id: existing.id },
            data: {
              name: product.name,
              nameSub: product.nameSub ?? null,
              subtitle: product.subtitle ?? null,
              shortDescription: product.tagline?.trim() || null,
              description: product.description ?? "",
              storyTitle: product.storyTitle ?? null,
              storyEyebrow: product.storyEyebrow ?? null,
              story: product.story ?? null,
              storyHighlight: product.storyHighlight ?? null,
              character: product.character ?? null,
              highlights,
              mainAccords,
              price: product.price,
              stockStatus: product.stockStatus,
              isPublished: true,
            },
          });

          // Replace existing product images.
          await tx.productImage.deleteMany({
            where: { productId: existing.id },
          });

          await tx.productImage.createMany({
            data: imageUrls.map((url, index) => ({
              productId: existing.id,
              url,
              alt: `${product.name} - ${
                index === 0 ? "Main image" : `Gallery image ${index}`
              }`,
              position: index,
              isPrimary: index === 0,
            })),
          });

          // Replace existing fragrance notes.
          await tx.fragranceNote.deleteMany({
            where: { productId: existing.id },
          });

          await tx.fragranceNote.createMany({
            data: product.fragranceDetails.map((note, index) => ({
              productId: existing.id,
              type: note.label,
              name: note.value,
              position: index,
            })),
          });

          // Update active variant prices without changing stock or SKU.
          await tx.productVariant.updateMany({
            where: {
              productId: existing.id,
              isActive: true,
            },
            data: {
              price: product.price,
            },
          });
        });

        console.log(`UPDATED: ${product.name} (${product.slug})`);
        updated++;
      } else {
        console.log(`SKIPPED: ${product.name} (${product.slug}) already exists`);
        skipped++;
      }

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
        storyEyebrow: product.storyEyebrow ?? null,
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
  console.log(`Updated: ${updated}`);
  console.log(`Skipped: ${skipped}`);
  console.log(`Total database products: ${total}`);
  console.log("--------------------------------\n");

  if (created + updated + skipped !== catalogue.length) {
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
