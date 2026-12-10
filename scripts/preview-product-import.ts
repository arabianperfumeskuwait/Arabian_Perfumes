
import type { PerfumeProduct } from "@/components/ProductCard";

import { products } from "../src/data/products";
import { signatureProducts } from "../src/data/signature-products";
import { concentratedOilProducts } from "../src/data/concentrated-oil-products";
import { bakhoorProducts } from "../src/data/bakhoor-products";
import { impressionProducts } from "@/data/impression-products";
import { collectionProducts } from "@/data/collection-products";

type CatalogueGroup = {
  collection: string;
  products: PerfumeProduct[];
};

const catalogues: CatalogueGroup[] = [
  {
    collection: "standard",
    products,
  },
  {
    collection: "signature",
    products: signatureProducts,
  },
  {
    collection: "concentrated-oil",
    products: concentratedOilProducts,
  },
  {
    collection: "bakhoor",
    products: bakhoorProducts,
  },
  {
    collection: "impression",
    products: impressionProducts,
  },
  {
    collection: "collection",
    products: collectionProducts,
  },
];

const allProducts = catalogues.flatMap((group) =>
  group.products.map((product) => ({
    ...product,
    collection: group.collection,
  })),
);

const slugCounts = new Map<string, number>();

for (const product of allProducts) {
  slugCounts.set(
    product.slug,
    (slugCounts.get(product.slug) ?? 0) + 1,
  );
}

const duplicateSlugs = [...slugCounts.entries()]
  .filter(([, count]) => count > 1)
  .map(([slug, count]) => ({ slug, count }));

const invalidRows: string[] = [];

for (const product of allProducts) {
  if (!product.slug?.trim()) {
    invalidRows.push("Product has a missing slug.");
  }

  if (!product.name?.trim()) {
    invalidRows.push(`${product.slug}: missing name.`);
  }

  if (!Number.isFinite(product.price) || product.price <= 0) {
    invalidRows.push(`${product.slug}: invalid price.`);
  }

  if (!product.image?.trim()) {
    invalidRows.push(`${product.slug}: missing primary image.`);
  }

  if (!Array.isArray(product.galleryImages)) {
    invalidRows.push(`${product.slug}: galleryImages must be an array.`);
  }

  if (
    !["IN_STOCK", "OUT_OF_STOCK"].includes(product.stockStatus)
  ) {
    invalidRows.push(`${product.slug}: invalid stock status.`);
  }

  if (!Array.isArray(product.fragranceDetails)) {
    invalidRows.push(`${product.slug}: fragranceDetails must be an array.`);
  }

  if (
    product.mainAccords &&
    !Array.isArray(product.mainAccords)
  ) {
    invalidRows.push(`${product.slug}: mainAccords must be an array.`);
  }
}

console.log("\n========== CATALOGUE IMPORT PREVIEW ==========\n");

console.log("Total products:", allProducts.length);

console.log("\nCollection breakdown:");

console.table(
  catalogues.map((group) => ({
    collection: group.collection,
    products: group.products.length,
  })),
);

console.log("\nProduct list:");

console.table(
  allProducts.map((product) => ({
    slug: product.slug,
    name: product.name,
    collection: product.collection,
    price: product.price,
    volume: product.volume ?? "Not specified",
    stockStatus: product.stockStatus,
    images: 1 + (product.galleryImages?.length ?? 0),
    fragranceNotes: product.fragranceDetails?.length ?? 0,
    accords: product.mainAccords?.length ?? 0,
  })),
);

console.log("\nDuplicate slugs:");

if (duplicateSlugs.length === 0) {
  console.log("None");
} else {
  console.table(duplicateSlugs);
}

console.log("\nValidation errors:");

if (invalidRows.length === 0) {
  console.log("None");
} else {
  console.table(invalidRows);
}

console.log("\n========== PREVIEW SUMMARY ==========\n");

console.log({
  totalProducts: allProducts.length,
  duplicateSlugCount: duplicateSlugs.length,
  validationErrorCount: invalidRows.length,
  readyForNextStep:
    duplicateSlugs.length === 0 && invalidRows.length === 0,
});

console.log("\nPreview completed. No database records were changed.\n");
