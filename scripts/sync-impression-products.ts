
import { loadEnvConfig } from "@next/env";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { impressionProducts } from "../src/data/impression-products";

loadEnvConfig(process.cwd());

function validateProducts() {
  const slugs = impressionProducts.map((product) => product.slug);

  if (new Set(slugs).size !== slugs.length) {
    throw new Error("Duplicate Impression product slugs found.");
  }

  for (const product of impressionProducts) {
    if (
      !product.slug?.trim() ||
      !product.name?.trim() ||
      !Number.isFinite(product.price) ||
      product.price <= 0 ||
      product.volume !== "30ml" ||
      !product.image?.trim() ||
      !Array.isArray(product.galleryImages) ||
      !["IN_STOCK", "OUT_OF_STOCK"].includes(product.stockStatus)
    ) {
      throw new Error(`Invalid product data: ${product.slug}`);
    }

    const images = [product.image, ...product.galleryImages];

    for (const image of images) {
      if (!image.startsWith("/images/")) {
        throw new Error(
          `Unsupported local image path for ${product.slug}: ${image}`,
        );
      }

      const imagePath = join(
        process.cwd(),
        "public",
        image.replace(/^\/+/, ""),
      );

      if (!existsSync(imagePath)) {
        throw new Error(`Image file not found: ${imagePath}`);
      }
    }

    if (!Array.isArray(product.fragranceDetails)) {
      throw new Error(`Invalid fragrance notes: ${product.slug}`);
    }
  }
}

async function main() {
  const applyChanges = process.argv.includes("--apply");

  validateProducts();

  const { prisma } = await import("../src/lib/prisma");

  try {
    const slugs = impressionProducts.map((product) => product.slug);

    const existing = await prisma.product.findMany({
      where: { slug: { in: slugs } },
      select: {
        slug: true,
        collection: true,
        isPublished: true,
      },
    });

    console.log("\n========== IMPRESSION PRODUCT SYNC ==========\n");
    console.log(`Mode: ${applyChanges ? "APPLY CHANGES" : "DRY RUN"}`);
    console.log(`Source products: ${impressionProducts.length}`);
    console.log(`Existing matches: ${existing.length}`);
    console.log(`New products: ${impressionProducts.length - existing.length}`);

    if (existing.length > 0) {
      console.error("\nImport stopped: some product slugs already exist.");
      console.dir(existing, { depth: null });
      console.error(
        "No existing records were modified. Inspect them before proceeding.",
      );
      process.exitCode = 1;
      return;
    }

    console.log("\n--- Products prepared for import ---");

    for (const product of impressionProducts) {
      console.log({
        slug: product.slug,
        name: product.name,
        collection: "impression",
        category: "PERFUME",
        price: product.price,
        volume: product.volume,
        stockStatus: product.stockStatus,
        primaryImage: product.image,
        galleryImages: product.galleryImages.length,
        fragranceNotes: product.fragranceDetails.length,
        published: false,
      });
    }

    console.log("\nAll products will be created as unpublished drafts.");

    if (!applyChanges) {
      console.log("\nDry run complete. No database records were changed.");
      console.log(
        "After reviewing, run: npx tsx scripts/sync-impression-products.ts --apply",
      );
      return;
    }

    await prisma.$transaction(
      async (tx) => {
        // Recheck inside the transaction before creating anything.
        const existingInsideTransaction = await tx.product.findMany({
          where: { slug: { in: slugs } },
          select: { slug: true },
        });

        if (existingInsideTransaction.length > 0) {
          throw new Error(
            `Import cancelled: existing slugs found: ${existingInsideTransaction
              .map((item) => item.slug)
              .join(", ")}`,
          );
        }

        for (const product of impressionProducts) {
          await tx.product.create({
            data: {
              slug: product.slug,
              name: product.name,
              nameSub: product.nameSub || null,
              subtitle: product.subtitle || "THE IMPRESSION COLLECTION",
              shortDescription: product.tagline?.trim() || null,
              description: product.description ?? "",
              storyTitle: product.storyTitle || null,
              story: product.story || null,
              storyHighlight: product.storyHighlight || null,
              tagline: product.tagline || null,
              character: product.character || null,
              highlights: product.highlights ?? [],

              category: "PERFUME",
              collection: "impression",

              price: product.price,
              currency: "INR",
              stockStatus: product.stockStatus,

              isPublished: false,
              isFeatured: false,

              images: {
                create: [
                  product.image,
                  ...product.galleryImages,
                ].map((url, position) => ({
                  url,
                  alt: `${product.name} - ${
                    position === 0 ? "Main image" : `Gallery image ${position}`
                  }`,
                  position,
                  isPrimary: position === 0,
                })),
              },

              variants: {
                create: {
                  size: product.volume!,
                  price: product.price,
                  stock: 0,
                  isActive: true,
                },
              },

              fragranceNotes: {
                create: product.fragranceDetails.map((note, position) => ({
                  type: note.label,
                  name: note.value,
                  position,
                })),
              },
            },
          });

          console.log(`CREATED: ${product.name} (${product.slug})`);
        }
      },
      {
        maxWait: 10000,
        timeout: 60000,
      },
    );

    console.log("\nImpression Collection import completed successfully.");
    console.log(`Created: ${impressionProducts.length}`);
    console.log("All products remain unpublished.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("\nImpression product sync failed:");
  console.error(error);
  process.exitCode = 1;
});
