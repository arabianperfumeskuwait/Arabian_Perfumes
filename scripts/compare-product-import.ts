
import { loadEnvConfig } from "@next/env";
import type { PerfumeProduct } from "@/components/ProductCard";

import { products } from "../src/data/products";
import { signatureProducts } from "../src/data/signature-products";
import { concentratedOilProducts } from "../src/data/concentrated-oil-products";
import { bakhoorProducts } from "../src/data/bakhoor-products";
import { impressionProducts } from "@/data/impression-products";
import { collectionProducts } from "@/data/collection-products";

// Load .env files before initializing Prisma.
loadEnvConfig(process.cwd());

const catalogues = [
  { collection: "standard", products },
  { collection: "signature", products: signatureProducts },
  { collection: "concentrated-oil", products: concentratedOilProducts },
  { collection: "bakhoor", products: bakhoorProducts },
  { collection: "impression", products: impressionProducts }, // TODO: Add impression products when available
  { collection: "collection", products: collectionProducts }, // TODO: Add collection products when available
];

const sourceProducts = catalogues.flatMap((group) =>
  group.products.map((product: PerfumeProduct) => ({
    slug: product.slug,
    name: product.name,
    collection: group.collection,
  })),
);

async function main() {
  // Import Prisma only after environment variables are loaded.
  const { prisma } = await import("../src/lib/prisma");

  try {
    console.log("\n========== DATABASE COMPARISON ==========\n");

    const databaseProducts = await prisma.product.findMany({
      select: {
        slug: true,
        name: true,
        collection: true,
        isPublished: true,
      },
      orderBy: {
        slug: "asc",
      },
    });

    const databaseBySlug = new Map(
      databaseProducts.map((product) => [product.slug, product]),
    );

    const sourceBySlug = new Map(
      sourceProducts.map((product) => [product.slug, product]),
    );

    const matched: Array<{
      slug: string;
      name: string;
      collection: string;
      isPublished: boolean;
    }> = [];

    const missing: typeof sourceProducts = [];

    const collectionMismatches: Array<{
      slug: string;
      name: string;
      sourceCollection: string;
      databaseCollection: string;
    }> = [];

    for (const source of sourceProducts) {
      const existing = databaseBySlug.get(source.slug);

      if (!existing) {
        missing.push(source);
        continue;
      }

      if (existing.collection !== source.collection) {
        collectionMismatches.push({
          slug: source.slug,
          name: source.name,
          sourceCollection: source.collection,
          databaseCollection: existing.collection,
        });
        continue;
      }

      matched.push({
        slug: existing.slug,
        name: existing.name,
        collection: existing.collection,
        isPublished: existing.isPublished,
      });
    }

    const databaseOnly = databaseProducts
      .filter((product) => !sourceBySlug.has(product.slug))
      .map((product) => ({
        slug: product.slug,
        name: product.name,
        collection: product.collection,
        isPublished: product.isPublished,
      }));

    console.log("SOURCE CATALOGUE");
    console.log("Total source products:", sourceProducts.length);

    console.log("\nDATABASE");
    console.log("Total database products:", databaseProducts.length);

    console.log("\nMATCHED PRODUCTS");
    console.log("Count:", matched.length);
    console.table(matched);

    console.log("\nMISSING FROM DATABASE");
    console.log("Count:", missing.length);
    console.table(missing);

    console.log("\nCOLLECTION MISMATCHES");
    console.log("Count:", collectionMismatches.length);
    console.table(collectionMismatches);

    console.log("\nDATABASE-ONLY PRODUCTS");
    console.log("Count:", databaseOnly.length);
    console.table(databaseOnly);

    console.log("\n========== COMPARISON SUMMARY ==========\n");

    console.log({
      sourceProducts: sourceProducts.length,
      databaseProducts: databaseProducts.length,
      matched: matched.length,
      missing: missing.length,
      collectionMismatches: collectionMismatches.length,
      databaseOnly: databaseOnly.length,
    });

    console.log("\nRead-only comparison completed.");
    console.log("No database records were modified.\n");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("\nDatabase comparison failed:", error);
  process.exitCode = 1;
});
