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

type ImageMatch = {
  id: string;
  product: string;
  original: string;
  optimized: string;
};

async function main() {
  const reportPath = path.join(
    process.cwd(),
    "scripts",
    "image-optimization-dry-run.json"
  );

  if (!fs.existsSync(reportPath)) {
    throw new Error("Dry-run report not found. Run the dry run again.");
  }

  const matches = JSON.parse(
    fs.readFileSync(reportPath, "utf8")
  ) as ImageMatch[];

  if (matches.length !== 58) {
    throw new Error(
      `Expected 58 verified matches, found ${matches.length}. Update cancelled.`
    );
  }

  if (process.env.CONFIRM_IMAGE_URL_UPDATE !== "YES") {
    throw new Error(
      'Update not authorized. Set CONFIRM_IMAGE_URL_UPDATE="YES" to proceed.'
    );
  }

  const ids = matches.map((item) => item.id);

  if (new Set(ids).size !== ids.length) {
    throw new Error("Duplicate image IDs found. Update cancelled.");
  }

  console.log("\n========== PRE-UPDATE VALIDATION ==========\n");

  for (const match of matches) {
    const optimizedFile = path.join(
      process.cwd(),
      "public",
      match.optimized.replace(/^\/+/, "")
    );

    if (!fs.existsSync(optimizedFile)) {
      throw new Error(
        `Optimized file missing for ${match.product}: ${match.optimized}`
      );
    }
  }

  const currentImages = await prisma.productImage.findMany({
    where: { id: { in: ids } },
    select: { id: true, url: true },
  });

  if (currentImages.length !== matches.length) {
    throw new Error(
      `Database record count changed. Expected ${matches.length}, found ${currentImages.length}.`
    );
  }

  const currentById = new Map(
    currentImages.map((image) => [image.id, image.url])
  );

  for (const match of matches) {
    if (currentById.get(match.id) !== match.original) {
      throw new Error(
        `Original URL changed for ${match.product}. Update cancelled: ${match.original}`
      );
    }
  }

  console.log("Verified database records:", currentImages.length);
  console.log("Verified optimized files:", matches.length);
  console.log("All original URLs still match.");
  console.log("\nStarting database transaction...\n");

  await prisma.$transaction(async (tx) => {
    for (const match of matches) {
      await tx.productImage.update({
        where: { id: match.id },
        data: { url: match.optimized },
      });
    }

    const updatedImages = await tx.productImage.findMany({
      where: { id: { in: ids } },
      select: { id: true, url: true },
    });

    const updatedById = new Map(
      updatedImages.map((image) => [image.id, image.url])
    );

    for (const match of matches) {
      if (updatedById.get(match.id) !== match.optimized) {
        throw new Error(
          `Verification failed for ${match.product}. Transaction will roll back.`
        );
      }
    }
  }, {
    maxWait: 10000,
    timeout: 60000,
  });

  console.log("\n========== UPDATE SUCCESSFUL ==========");
  console.log(`Updated image URLs: ${matches.length}`);
  console.log("Verification: All updated URLs match.");
  console.log("Product records: Unchanged.");
  console.log("Image positions: Unchanged.");
  console.log("Primary image flags: Unchanged.");
}

main()
  .catch((error) => {
    console.error("\nIMAGE UPDATE FAILED:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

