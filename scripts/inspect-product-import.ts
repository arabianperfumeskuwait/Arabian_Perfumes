
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  const { prisma } = await import("../src/lib/prisma");

  try {
    const products = await prisma.product.findMany({
      where: {
        slug: {
          in: [
            "essence-elixir",
            "addiction",
            "oud-al-amiri",
            "arabian-signature",
          ],
        },
      },
      select: {
        slug: true,
        name: true,
        category: true,
        collection: true,
        price: true,
        stockStatus: true,
        isPublished: true,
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

    console.dir(products, { depth: null });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
