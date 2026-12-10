
import { loadEnvConfig } from "@next/env";

import { products } from "../src/data/products";
import { signatureProducts } from "../src/data/signature-products";
import { concentratedOilProducts } from "../src/data/concentrated-oil-products";
import { bakhoorProducts } from "../src/data/bakhoor-products";
import { impressionProducts } from "@/data/impression-products";
import { collectionProducts } from "@/data/collection-products";

loadEnvConfig(process.cwd());

const sourceProducts = [
  ...products.map((product) => ({
    ...product,
    collection: "standard",
    category: "PERFUME",
  })),
  ...signatureProducts.map((product) => ({
    ...product,
    collection: "signature",
    category: "PERFUME",
  })),
  ...concentratedOilProducts.map((product) => ({
    ...product,
    collection: "concentrated-oil",
    category: "PERFUME",
  })),
  ...bakhoorProducts.map((product) => ({
    ...product,
    collection: "bakhoor",
    category: "BAKHOOR",
  })),
  ...impressionProducts.map((product) => ({
    ...product,
    collection: "impression",
    category: "PERFUME",
  })),
  ...collectionProducts.map((product) => ({
    ...product,
    collection: "collection",
    category: "PERFUME",
  })),
];

async function main() {
  const { prisma } = await import("../src/lib/prisma");

  try {
    const slugs = sourceProducts.map((product) => product.slug);

    const duplicateSlugs = slugs.filter(
      (slug, index) => slugs.indexOf(slug) !== index,
    );

    if (duplicateSlugs.length > 0) {
      throw new Error(
        `Duplicate source slugs: ${[...new Set(duplicateSlugs)].join(", ")}`,
      );
    }

    const invalidProducts = sourceProducts.filter((product) => {
      return (
        !product.slug ||
        !product.name ||
        !product.collection ||
        !product.category ||
        !Number.isFinite(product.price) ||
        product.price <= 0 ||
        !product.volume ||
        !product.image ||
        !Array.isArray(product.galleryImages) ||
        !["IN_STOCK", "OUT_OF_STOCK"].includes(product.stockStatus)
      );
    });

    if (invalidProducts.length > 0) {
      console.error("Invalid source products:");
      console.dir(invalidProducts, { depth: 2 });
      throw new Error("Source validation failed.");
    }

    const existingProducts = await prisma.product.findMany({
      where: { slug: { in: slugs } },
      select: {
        slug: true,
        name: true,
        collection: true,
        category: true,
        isPublished: true,
        isFeatured: true,
      },
    });

    const existingBySlug = new Map(
      existingProducts.map((product) => [product.slug, product]),
    );

    const creates = sourceProducts.filter(
      (product) => !existingBySlug.has(product.slug),
    );

    const updates = sourceProducts.filter(
      (product) => existingBySlug.has(product.slug),
    );

    const databaseOnly = await prisma.product.findMany({
      where: { slug: { notIn: slugs } },
      select: {
        slug: true,
        name: true,
        collection: true,
      },
    });

    console.log("\n========== PRODUCT SYNC DRY RUN ==========\n");

    console.log(`Source products: ${sourceProducts.length}`);
    console.log(`Existing matches: ${updates.length}`);
    console.log(`New products: ${creates.length}`);
    console.log(`Database-only products: ${databaseOnly.length}`);

    console.log("\n--- Planned updates ---");

    for (const product of updates) {
      const existing = existingBySlug.get(product.slug)!;

      console.log({
        slug: product.slug,
        name: product.name,
        collection: product.collection,
        category: product.category,
        preservePublished: existing.isPublished,
        preserveFeatured: existing.isFeatured,
        images: 1 + product.galleryImages.length,
        variantSize: product.volume,
        price: product.price,
        stockStatus: product.stockStatus,
        fragranceNotes: product.fragranceDetails.length,
      });
    }

    console.log("\n--- Planned creations ---");

    for (const product of creates) {
      console.log({
        slug: product.slug,
        name: product.name,
        collection: product.collection,
        category: product.category,
      });
    }

    console.log("\n--- Database-only products (will remain untouched) ---");
    console.dir(databaseOnly, { depth: null });

    console.log("\nNo database records were changed.");
    console.log("\n========== END DRY RUN ==========\n");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
