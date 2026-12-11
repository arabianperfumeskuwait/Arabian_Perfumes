import { loadEnvConfig } from "@next/env";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

loadEnvConfig(process.cwd());

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    select: {
      name: true,
      slug: true,
      collection: true,
      isPublished: true,
      images: {
        orderBy: { position: "asc" },
        select: {
          url: true,
          position: true,
          isPrimary: true,
        },
      },
    },
  });

  let optimized = 0;
  let originalLocal = 0;
  let external = 0;
  let other = 0;

  console.log("\n========== DATABASE IMAGE AUDIT ==========\n");

  for (const product of products) {
    console.log(`\n${product.name} (${product.slug})`);
    console.log(`Collection: ${product.collection}`);
    console.log(`Published: ${product.isPublished}`);

    if (product.images.length === 0) {
      console.log("  NO IMAGES");
      continue;
    }

    for (const image of product.images) {
      let status = "OTHER";

      if (image.url.startsWith("/images/optimized/")) {
        status = "OPTIMIZED";
        optimized++;
      } else if (
        image.url.startsWith("/images/") &&
        /\.(png|jpe?g|bmp|tiff?)($|\?)/i.test(image.url)
      ) {
        status = "ORIGINAL LOCAL IMAGE";
        originalLocal++;
      } else if (/^https?:\/\//i.test(image.url)) {
        status = "EXTERNAL URL";
        external++;
      } else {
        other++;
      }

      console.log(
        `  [${status}] position=${image.position}, primary=${image.isPrimary}`
      );
      console.log(`    ${image.url}`);
    }
  }

  console.log("\n========== SUMMARY ==========");
  console.log(`Products: ${products.length}`);
  console.log(`Optimized local images: ${optimized}`);
  console.log(`Original local images: ${originalLocal}`);
  console.log(`External URLs: ${external}`);
  console.log(`Other URLs: ${other}`);
  console.log("\nREAD-ONLY AUDIT: No database records changed.");
}

main()
  .catch((error) => {
    console.error("Image audit failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
