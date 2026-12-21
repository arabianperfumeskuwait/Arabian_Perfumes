
import { loadEnvConfig } from "@next/env";
import { existsSync } from "node:fs";
import { join } from "node:path";

import type { Prisma } from "../src/generated/prisma/client";
import { concentratedOilProducts } from "../src/data/concentrated-oil-products";

loadEnvConfig(process.cwd());

function validateProducts() {
  const slugs = concentratedOilProducts.map((product) => product.slug);

  if (new Set(slugs).size !== slugs.length) {
    throw new Error("Duplicate Concentrated Oil product slugs found.");
  }

  for (const product of concentratedOilProducts) {
    if (
      !product.slug?.trim() ||
      !product.name?.trim() ||
      !Number.isFinite(product.price) ||
      product.price <= 0 ||
      product.volume !== "6ml" ||
      !product.image?.trim() ||
      !Array.isArray(product.galleryImages) ||
      !Array.isArray(product.fragranceDetails) ||
      !Array.isArray(product.mainAccords) ||
      !["IN_STOCK", "OUT_OF_STOCK"].includes(product.stockStatus)
    ) {
      throw new Error(`Invalid product data: ${product.slug}`);
    }

    const images = [
      product.image,
      ...product.galleryImages,
      ...(product.accordsImage ? [product.accordsImage] : []),
    ];

    for (const image of images) {
      if (!image.startsWith("/images/")) {
        throw new Error(
          `Unsupported image path for ${product.slug}: ${image}`,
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
  }
}

async function main() {
  const applyChanges = process.argv.includes("--apply");

  validateProducts();

  // Load Prisma only after .env.local has been loaded.
  const { prisma } = await import("../src/lib/prisma");

  try {
    const slugs = concentratedOilProducts.map(
      (product) => product.slug,
    );

    const existing = await prisma.product.findMany({
      where: { slug: { in: slugs } },
      select: {
        slug: true,
        collection: true,
        isPublished: true,
      },
    });

    const existingSlugs = new Set(
      existing.map((product) => product.slug),
    );

    const missing = slugs.filter(
      (slug) => !existingSlugs.has(slug),
    );

    console.log("\n========== CONCENTRATED OILS SYNC ==========\n");
    console.log(`Mode: ${applyChanges ? "APPLY CHANGES" : "DRY RUN"}`);
    console.log(`Source products: ${concentratedOilProducts.length}`);
    console.log(`Existing matches: ${existing.length}`);
    console.log(`Missing products: ${missing.length}`);

    if (missing.length > 0) {
      console.error("\nSync stopped. These products do not exist in Neon:");
      console.error(missing.join(", "));
      console.error("No records were modified.");
      process.exitCode = 1;
      return;
    }

    console.log("\n--- Products prepared for update ---");

    for (const product of concentratedOilProducts) {
      console.log({
        slug: product.slug,
        name: product.name,
        collection: "concentrated-oil",
        price: product.price,
        volume: product.volume,
        stockStatus: product.stockStatus,
        primaryImage: product.image,
        galleryImages: product.galleryImages,
        accordsImage: product.accordsImage,
        fragranceNotes: product.fragranceDetails.length,
        mainAccords: product.mainAccords?.length ?? 0,
      });
    }

    console.log("\nExisting publication status will be preserved.");
    console.log("Existing variant stock and SKU will be preserved.");

    if (!applyChanges) {
      console.log("\nDry run complete. No database records were changed.");
      console.log(
        "\nAfter reviewing, run: npx tsx scripts/sync-concentrated-oils.ts --apply",
      );
      return;
    }

    await prisma.$transaction(
      async (tx) => {
        // Recheck all products before changing anything.
        const existingInsideTransaction = await tx.product.findMany({
          where: { slug: { in: slugs } },
          select: { slug: true },
        });

        const existingInsideSlugs = new Set(
          existingInsideTransaction.map((product) => product.slug),
        );

        const missingInside = slugs.filter(
          (slug) => !existingInsideSlugs.has(slug),
        );

        if (missingInside.length > 0) {
          throw new Error(
            `Sync cancelled. Missing products: ${missingInside.join(", ")}`,
          );
        }

        for (const product of concentratedOilProducts) {
          const existingProduct = await tx.product.findUnique({
            where: { slug: product.slug },
            include: { variants: true },
          });

          if (!existingProduct) {
            throw new Error(`Product not found: ${product.slug}`);
          }

          const updatedProduct = await tx.product.update({
            where: { slug: product.slug },
            data: {
              name: product.name,
              subtitle: product.subtitle,
              storyTitle: product.storyTitle,
              story: product.story,
              tagline: product.tagline?.trim() || "",
              description: product.description ?? "",
              character: product.character,
              highlights:
                product.highlights as Prisma.InputJsonValue,
              mainAccords:
                (product.mainAccords ?? []) as Prisma.InputJsonValue,

              accordsImage: product.accordsImage ?? null,

              category: "CONCENTRATED_OIL",
              collection: "concentrated-oil",
              price: product.price,
              stockStatus: product.stockStatus,

              // Deliberately preserve isPublished.
            },
          });

          // Replace gallery images in the exact local data-file order.
          await tx.productImage.deleteMany({
            where: { productId: updatedProduct.id },
          });

          const imageList = [
            product.image,
            ...product.galleryImages,
          ];

          await tx.productImage.createMany({
            data: imageList.map((url, position) => ({
              productId: updatedProduct.id,
              url,
              alt: `${product.name} - ${
                position === 0 ? "Main image" : `Gallery image ${position}`
              }`,
              position,
              isPrimary: position === 0,
            })),
          });

          // Replace fragrance notes in their defined order.
          await tx.fragranceNote.deleteMany({
            where: { productId: updatedProduct.id },
          });

          await tx.fragranceNote.createMany({
            data: product.fragranceDetails.map((note, position) => ({
              productId: updatedProduct.id,
              type: note.label,
              name: note.value,
              position,
            })),
          });

          // Update the existing 6ml variant without changing stock or SKU.
          const existingVariant = existingProduct.variants.find(
            (variant) => variant.size === "6ml",
          );

          if (existingVariant) {
            await tx.productVariant.update({
              where: { id: existingVariant.id },
              data: {
                size: "6ml",
                price: product.price,
                isActive: true,
              },
            });
          } else {
            await tx.productVariant.create({
              data: {
                productId: updatedProduct.id,
                size: "6ml",
                price: product.price,
                stock: 0,
                isActive: true,
              },
            });
          }

          console.log(
            `UPDATED: ${product.name} (${product.slug})`,
          );
        }
      },
      {
        maxWait: 10000,
        timeout: 60000,
      },
    );

    console.log("\nConcentrated Oils sync completed successfully.");
    console.log(`Updated: ${concentratedOilProducts.length}`);
    console.log("Gallery order and primary images synchronized.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("\nConcentrated Oils sync failed:");
  console.error(error);
  process.exitCode = 1;
});
