
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function main() {
  // Load Prisma only after .env.local has been loaded.
  const { prisma } = await import("../src/lib/prisma");

  try {
    const product = await prisma.product.findUnique({
      where: { slug: "blush-bomb" },
      select: {
        id: true,
        name: true,
        price: true,
        images: {
          select: {
            url: true,
            position: true,
            isPrimary: true,
          },
          orderBy: { position: "asc" },
        },
      },
    });

    console.log(JSON.stringify(product, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Prisma read test failed:", error);
  process.exitCode = 1;
});
