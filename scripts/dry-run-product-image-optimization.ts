import { loadEnvConfig } from "@next/env";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import fs from "node:fs";
import path from "node:path";

loadEnvConfig(process.cwd());

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const optimizedRoot = path.join(
  process.cwd(),
  "public",
  "images",
  "optimized"
);

function collectFiles(directory: string, base = directory): Set<string> {
  const results = new Set<string>();

  if (!fs.existsSync(directory)) return results;

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      for (const file of collectFiles(fullPath, base)) {
        results.add(file);
      }
    } else if (entry.isFile()) {
      results.add(
        path.relative(base, fullPath).split(path.sep).join("/")
      );
    }
  }

  return results;
}

async function main() {
  if (!fs.existsSync(optimizedRoot)) {
    throw new Error(`Optimized directory not found: ${optimizedRoot}`);
  }

  const availableFiles = collectFiles(optimizedRoot);

  const images = await prisma.productImage.findMany({
    orderBy: [
      { product: { name: "asc" } },
      { position: "asc" },
    ],
    select: {
      id: true,
      url: true,
      position: true,
      isPrimary: true,
      product: {
        select: {
          name: true,
          slug: true,
        },
      },
    },
  });

  let matched = 0;
  let missing = 0;
  let unsupported = 0;

  const matches: {
    id: string;
    product: string;
    original: string;
    optimized: string;
  }[] = [];

  console.log("\n========== IMAGE OPTIMIZATION DRY RUN ==========\n");

  for (const image of images) {
    if (!image.url.startsWith("/images/")) {
      unsupported++;
      console.log(`[UNSUPPORTED] ${image.product.name}: ${image.url}`);
      continue;
    }

    const relativeSource = image.url.slice("/images/".length);

    if (!/\.(png|jpe?g|bmp|tiff?)$/i.test(relativeSource)) {
      unsupported++;
      console.log(`[UNSUPPORTED FORMAT] ${image.product.name}: ${image.url}`);
      continue;
    }

    const relativeOptimized = relativeSource.replace(
      /\.(png|jpe?g|bmp|tiff?)$/i,
      ".webp"
    );

    if (availableFiles.has(relativeOptimized)) {
      matched++;

      const optimizedUrl = `/images/optimized/${relativeOptimized}`;

      matches.push({
        id: image.id,
        product: image.product.name,
        original: image.url,
        optimized: optimizedUrl,
      });

      console.log(
        `[MATCH] ${image.product.name} | position=${image.position} | primary=${image.isPrimary}`
      );
      console.log(`  FROM: ${image.url}`);
      console.log(`  TO:   ${optimizedUrl}`);
    } else {
      missing++;
      console.log(`[MISSING] ${image.product.name}: ${image.url}`);
      console.log(`  EXPECTED: /images/optimized/${relativeOptimized}`);
    }
  }

  console.log("\n========== DRY RUN SUMMARY ==========");
  console.log(`Database image records: ${images.length}`);
  console.log(`Exact optimized matches: ${matched}`);
  console.log(`Missing optimized files: ${missing}`);
  console.log(`Unsupported paths/formats: ${unsupported}`);
  console.log("\nDATABASE CHANGES: NONE");

  fs.writeFileSync(
    path.join(process.cwd(), "scripts", "image-optimization-dry-run.json"),
    JSON.stringify(matches, null, 2),
    "utf8"
  );

  console.log("\nMatch report saved to:");
  console.log("scripts/image-optimization-dry-run.json");
}

main()
  .catch((error) => {
    console.error("Dry run failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
