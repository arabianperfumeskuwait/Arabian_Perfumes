
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function main() {
  const { prisma } = await import("../src/lib/prisma");

  try {
    const product = await prisma.product.findUnique({
      where: { slug: "oud-absolute" },
      select: {
        id: true,
        name: true,
        images: {
          where: { isPrimary: true },
          select: { url: true },
          take: 1,
        },
      },
    });

    if (!product) {
      throw new Error("Oud Absolute was not found in Neon.");
    }

    const primaryImage = product.images[0];

    if (!primaryImage) {
      throw new Error("No primary image found. Update cancelled.");
    }

    const images = [
      {
        url: primaryImage.url,
        alt: "Oud Absolute primary image",
        position: 0,
        isPrimary: true,
      },
      {
        url: "/images/optimized/Oud Absolute 2.webp",
        alt: "Oud Absolute gallery image 2",
        position: 1,
        isPrimary: false,
      },
      {
        url: "/images/optimized/Oud Absolute 3.webp",
        alt: "Oud Absolute gallery image 3",
        position: 2,
        isPrimary: false,
      },
      {
        url: "/images/optimized/Oud Absolute 4.webp",
        alt: "Oud Absolute gallery image 4",
        position: 3,
        isPrimary: false,
      },
    ];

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

    console.log("Oud Absolute images updated successfully.");
    console.log(JSON.stringify(images, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Image update failed:", error);
  process.exitCode = 1;
});
