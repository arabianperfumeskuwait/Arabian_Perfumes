
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function main() {
  // Import Prisma only after environment variables are loaded.
  const { prisma } = await import("../src/lib/prisma");

  const product = await prisma.product.findUnique({
    where: { slug: "blush-bomb" },
    select: { id: true, name: true },
  });

  if (!product) {
    throw new Error("Blush Bomb was not found in Neon.");
  }

  const images = [
    {
      url: "/images/optimized/christmas-blush-bomb.webp",
      alt: "Blush Bomb Christmas product image",
      position: 0,
      isPrimary: true,
    },
    {
      url: "/images/optimized/Blush bomb 1.webp",
      alt: "Blush Bomb product",
      position: 1,
      isPrimary: false,
    },
    {
      url: "/images/optimized/Blush bomb main.webp",
      alt: "Blush Bomb main image",
      position: 2,
      isPrimary: false,
    },
    {
      url: "/images/optimized/Blush Bomb Ingredients.webp",
      alt: "Blush Bomb ingredients",
      position: 3,
      isPrimary: false,
    },
  ];

  try {
    await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({
        where: { productId: product.id },
      });

      await tx.productImage.createMany({
        data: images.map((image) => ({
          ...image,
          productId: product.id,
        })),
      });
    });

    console.log("Blush Bomb images updated successfully.");
    console.log("Total images:", images.length);
    console.log("Primary image:", images[0].url);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Image sync failed:", error);
  process.exitCode = 1;
});
