
import dotenv from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

dotenv.config({ path: ".env.local" });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function verify() {
  const products = await prisma.product.findMany({
    orderBy: [{ collection: "asc" }, { name: "asc" }],
    select: {
      slug: true,
      name: true,
      collection: true,
      price: true,
      stockStatus: true,
      isPublished: true,
      images: { select: { id: true, isPrimary: true } },
      variants: { select: { id: true, size: true, price: true, stock: true } },
      fragranceNotes: { select: { id: true } },
    },
  });

  const collectionCounts = products.reduce<Record<string, number>>(
    (counts, product) => {
      counts[product.collection] = (counts[product.collection] ?? 0) + 1;
      return counts;
    },
    {},
  );

  const totalImages = products.reduce(
    (sum, product) => sum + product.images.length,
    0,
  );

  const totalVariants = products.reduce(
    (sum, product) => sum + product.variants.length,
    0,
  );

  const totalNotes = products.reduce(
    (sum, product) => sum + product.fragranceNotes.length,
    0,
  );

  const missingPrimaryImages = products.filter(
    (product) => !product.images.some((image) => image.isPrimary),
  );

  const missingVariants = products.filter(
    (product) => product.variants.length === 0,
  );

  const missingNotes = products.filter(
    (product) => product.fragranceNotes.length === 0,
  );

  console.log("\n========== CATALOGUE VERIFICATION ==========\n");

  console.table(
    products.map((product) => ({
      name: product.name,
      slug: product.slug,
      collection: product.collection,
      price: `₹${product.price.toString()}`,
      stock: product.stockStatus,
      images: product.images.length,
      variants: product.variants.length,
      notes: product.fragranceNotes.length,
      published: product.isPublished,
    })),
  );

  console.log("\nCollection counts:", collectionCounts);
  console.log("Total products:", products.length);
  console.log("Total images:", totalImages);
  console.log("Total variants:", totalVariants);
  console.log("Total fragrance notes:", totalNotes);
  console.log("Missing primary images:", missingPrimaryImages.length);
  console.log("Missing variants:", missingVariants.length);
  console.log("Missing fragrance notes:", missingNotes.length);

  const passed =
    products.length === 16 &&
    totalVariants === 16 &&
    missingPrimaryImages.length === 0 &&
    missingVariants.length === 0 &&
    missingNotes.length === 0;

  console.log(
    passed
      ? "\nPASS: Catalogue relations verified."
      : "\nFAIL: Review the catalogue records above.",
  );

  if (!passed) {
    process.exitCode = 1;
  }
}

verify()
  .catch((error) => {
    console.error("Verification failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
