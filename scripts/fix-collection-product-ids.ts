
import { loadEnvConfig } from "@next/env";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma/client";
import type { Prisma } from "../src/generated/prisma/client";
import cuid from "cuid";

loadEnvConfig(process.cwd());

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured.");
}

const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

type ChildRecord = {
  id: string;
  productId: string;
};

const tables = [
  "ProductImage",
  "ProductVariant",
  "FragranceNote",
] as const;

type ChildTable = (typeof tables)[number];

async function getRecords(
  tx: Prisma.TransactionClient,
  table: ChildTable
): Promise<ChildRecord[]> {
  switch (table) {
    case "ProductImage":
      return tx.$queryRaw<ChildRecord[]>`
        SELECT c."id", c."productId"
        FROM "ProductImage" c
        INNER JOIN "Product" p
          ON p."id" = c."productId"
        WHERE p."collection" = 'collection'
      `;

    case "ProductVariant":
      return tx.$queryRaw<ChildRecord[]>`
        SELECT c."id", c."productId"
        FROM "ProductVariant" c
        INNER JOIN "Product" p
          ON p."id" = c."productId"
        WHERE p."collection" = 'collection'
      `;

    case "FragranceNote":
      return tx.$queryRaw<ChildRecord[]>`
        SELECT c."id", c."productId"
        FROM "FragranceNote" c
        INNER JOIN "Product" p
          ON p."id" = c."productId"
        WHERE p."collection" = 'collection'
      `;
  }
}

async function updateRecord(
  tx: Prisma.TransactionClient,
  table: ChildTable,
  oldId: string,
  newId: string
) {
  switch (table) {
    case "ProductImage":
      return tx.$executeRaw`
        UPDATE "ProductImage"
        SET "id" = ${newId}
        WHERE "id" = ${oldId}
      `;

    case "ProductVariant":
      return tx.$executeRaw`
        UPDATE "ProductVariant"
        SET "id" = ${newId}
        WHERE "id" = ${oldId}
      `;

    case "FragranceNote":
      return tx.$executeRaw`
        UPDATE "FragranceNote"
        SET "id" = ${newId}
        WHERE "id" = ${oldId}
      `;
  }
}

async function main() {
  console.log("Starting Collection child ID migration...\n");

  const totals: Record<string, number> = {};

  await prisma.$transaction(async (tx) => {
    for (const table of tables) {
      const records = await getRecords(tx, table);

      let updatedCount = 0;

      console.log(`\nProcessing ${table}: ${records.length} records`);

      for (const record of records) {
        // Avoid changing IDs that already use CUID format.
        if (/^c[a-z0-9]{20,}$/.test(record.id)) {
          console.log(`Already CUID: ${record.id}`);
          continue;
        }

        const newId = cuid();

        const affected = await updateRecord(
          tx,
          table,
          record.id,
          newId
        );

        if (affected !== 1) {
          throw new Error(
            `Expected 1 updated row in ${table}, got ${affected}`
          );
        }

        updatedCount++;

        console.log(`${record.id} -> ${newId}`);
      }

      totals[table] = updatedCount;
    }
  });

  console.log("\nMigration completed successfully.");
  console.table(totals);
}

main()
  .catch((error) => {
    console.error("Migration failed. Transaction rolled back:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
