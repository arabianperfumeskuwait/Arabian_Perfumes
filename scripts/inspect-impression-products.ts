
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  const { prisma } = await import("../src/lib/prisma");

  const slugs = [
    "tomford",
    "gucci-flora",
    "dunhill-desire",
    "creed",
    "bombshell",
    "magic",
    "555",
  ];

  try {
    const records = await prisma.product.findMany({
      where: {
        slug: { in: slugs },
      },
      select: {
        id: true,
        slug: true,
        name: true,
        category: true,
        collection: true,
        price: true,
        stockStatus: true,
        isPublished: true,
        isFeatured: true,
        images: {
          orderBy: { position: "asc" },
          select: {
            url: true,
            position: true,
            isPrimary: true,
          },
        },
        variants: {
          select: {
            size: true,
            price: true,
            stock: true,
            isActive: true,
          },
        },
        fragranceNotes: {
          orderBy: { position: "asc" },
          select: {
            type: true,
            name: true,
            position: true,
          },
        },
      },
      orderBy: { slug: "asc" },
    });

    console.log("\n========== IMPRESSION DATABASE INSPECTION ==========\n");
    console.log(`Expected products: ${slugs.length}`);
    console.log(`Existing products: ${records.length}`);
    console.log(`Missing products: ${slugs.length - records.length}`);

    console.dir(records, { depth: null });

    console.log("\n========== END INSPECTION ==========\n");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Inspection failed:", error);
  process.exitCode = 1;
});
