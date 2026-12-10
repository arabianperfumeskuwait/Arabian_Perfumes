
import { loadEnvConfig } from "@next/env";
import { Prisma } from "../src/generated/prisma/client";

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

function toNullableString(value?: string) {
  return value ?? null;
}

function getProductImages(product: (typeof sourceProducts)[number]) {
  return [product.image, ...product.galleryImages].map(
    (url, position) => ({
      url,
      alt: product.name,
      position,
      isPrimary: position === 0,
    }),
  );
}

function getProductVariants(product: (typeof sourceProducts)[number]) {
  return [
    {
      size: product.volume!,
      price: product.price,
      stock: 0,
      isActive: true,
    },
  ];
}

function getFragranceNotes(product: (typeof sourceProducts)[number]) {
  return product.fragranceDetails.map((note, position) => ({
    type: note.label,
    name: note.value,
    position,
  }));
}

async function main() {
  const applyChanges = process.argv.includes("--apply");
  const { prisma } = await import("../src/lib/prisma");

  try {
    const slugs = sourceProducts.map((product) => product.slug);

    if (new Set(slugs).size !== slugs.length) {
      throw new Error("Duplicate product slugs found in source files.");
    }

    for (const product of sourceProducts) {
      if (
        !product.slug ||
        !product.name ||
        typeof product.description !== "string" &&
          product.description !== undefined ||
        !Number.isFinite(product.price) ||
        product.price <= 0 ||
        !product.volume ||
        !product.image ||
        !Array.isArray(product.galleryImages) ||
        !["IN_STOCK", "OUT_OF_STOCK"].includes(product.stockStatus)
      ) {
        throw new Error(`Invalid source product: ${product.slug}`);
      }
    }

    const existing = await prisma.product.findMany({
      where: { slug: { in: slugs } },
      select: { slug: true },
    });

    const existingSlugs = new Set(existing.map((item) => item.slug));

    const updates = sourceProducts.filter((item) =>
      existingSlugs.has(item.slug),
    );

    const creates = sourceProducts.filter(
      (item) => !existingSlugs.has(item.slug),
    );

    console.log("\n========== SOURCE PRODUCT SYNC ==========\n");
    console.log(`Mode: ${applyChanges ? "APPLY CHANGES" : "DRY RUN"}`);
    console.log(`Source products: ${sourceProducts.length}`);
    console.log(`Products to update: ${updates.length}`);
    console.log(`Products to create: ${creates.length}`);
    console.log("\nExisting database-only products will remain untouched.");
    console.log("Publication and featured settings will be preserved.");
    console.log("New products will be created as unpublished drafts.");
    console.log("Variant stock will be initialized to 0.");

    if (!applyChanges) {
      console.log("\nDry run complete. No database records were changed.");
      console.log("To apply, run: npx tsx scripts/sync-products-from-source.ts --apply");
      return;
    }

    await prisma.$transaction(async (tx) => {
      for (const product of sourceProducts) {
        const scalarData = {
          name: product.name,
          subtitle: product.subtitle,
          description: product.description ?? "",
          storyTitle: toNullableString(product.storyTitle),
          story: toNullableString(product.story),
          nameSub: toNullableString(product.nameSub),
          tagline: toNullableString(product.tagline),
          storyHighlight: toNullableString(product.storyHighlight),
          character: toNullableString(product.character),
          highlights: product.highlights ?? [],
          mainAccords: product.mainAccords
            ? (product.mainAccords as Prisma.InputJsonValue)
            : Prisma.JsonNull,
          category: product.category,
          collection: product.collection,
          price: product.price,
          currency: "INR",
          stockStatus: product.stockStatus,
        };

        const relations = {
          images: {
            deleteMany: {},
            create: getProductImages(product),
          },
          variants: {
            deleteMany: {},
            create: getProductVariants(product),
          },
          fragranceNotes: {
            deleteMany: {},
            create: getFragranceNotes(product),
          },
        };

        if (existingSlugs.has(product.slug)) {
          // Update existing product and replace its related records.
          await tx.product.update({
            where: { slug: product.slug },
            data: {
              ...scalarData,
              images: {
                deleteMany: {},
                create: getProductImages(product),
              },
              variants: {
                deleteMany: {},
                create: getProductVariants(product),
              },
              fragranceNotes: {
                deleteMany: {},
                create: getFragranceNotes(product),
              },
            },
          });
        } else {
          // Create a new product without nested deleteMany operations.
          await tx.product.create({
            data: {
              slug: product.slug,
              ...scalarData,
              isPublished: false,
              isFeatured: false,
              images: {
                create: getProductImages(product),
              },
              variants: {
                create: getProductVariants(product),
              },
              fragranceNotes: {
                create: getFragranceNotes(product),
              },
            },
          });
        }
      }
    }, {
      maxWait: 10000,
      timeout: 60000,
    });

    console.log("\nProduct synchronization completed successfully.");
    console.log(`Updated: ${updates.length}`);
    console.log(`Created: ${creates.length}`);
    console.log("Database-only products were not modified.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("\nProduct synchronization failed:");
  console.error(error);
  process.exitCode = 1;
});
