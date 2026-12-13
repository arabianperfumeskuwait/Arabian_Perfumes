
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

import cuid from "cuid";

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
};

type IdRow = {
  id: string;
};

type CountRow = {
  count: bigint;
};

const CONFIRMATION =
  process.env.CONFIRM_REGENERATE_ALL_PRODUCT_IDS === "YES";

async function main() {
  // Load Prisma only after environment variables have been loaded.
  const { prisma } = await import("../src/lib/prisma");

  try {
    await prisma.$transaction(
      async (tx) => {
        // Prevent concurrent modifications during ID regeneration.
        await tx.$executeRaw`
          LOCK TABLE
            "Product",
            "ProductImage",
            "ProductVariant",
            "FragranceNote",
            "WishlistItem"
          IN ACCESS EXCLUSIVE MODE
        `;

        // Ensure every foreign key referencing Product supports cascading updates.
        const productForeignKeys = await tx.$queryRaw<
          Array<{
            tableName: string;
            updateRule: string;
          }>
        >`
          SELECT
            conrelid::regclass::text AS "tableName",
            confupdtype::text AS "updateRule"
          FROM pg_constraint
          WHERE contype = 'f'
            AND confrelid = '"Product"'::regclass
        `;

        const unsafeForeignKeys = productForeignKeys.filter(
          (fk) => fk.updateRule !== "c",
        );

        if (unsafeForeignKeys.length > 0) {
          throw new Error(
            "Some Product foreign keys do not use ON UPDATE CASCADE: " +
              JSON.stringify(unsafeForeignKeys),
          );
        }

        // Ensure no other tables reference the child-table primary keys.
        const childForeignKeys = await tx.$queryRaw<
          Array<{ tableName: string; referencedTable: string }>
        >`
          SELECT
            conrelid::regclass::text AS "tableName",
            confrelid::regclass::text AS "referencedTable"
          FROM pg_constraint
          WHERE contype = 'f'
            AND confrelid IN (
              '"ProductImage"'::regclass,
              '"ProductVariant"'::regclass,
              '"FragranceNote"'::regclass
            )
        `;

        if (childForeignKeys.length > 0) {
          throw new Error(
            "Other tables reference child-table IDs. Review these relationships first: " +
              JSON.stringify(childForeignKeys),
          );
        }

        const before = {
          products: await tx.$queryRaw<CountRow[]>`
            SELECT COUNT(*) AS count FROM "Product"
          `,
          images: await tx.$queryRaw<CountRow[]>`
            SELECT COUNT(*) AS count FROM "ProductImage"
          `,
          variants: await tx.$queryRaw<CountRow[]>`
            SELECT COUNT(*) AS count FROM "ProductVariant"
          `,
          notes: await tx.$queryRaw<CountRow[]>`
            SELECT COUNT(*) AS count FROM "FragranceNote"
          `,
          wishlist: await tx.$queryRaw<CountRow[]>`
            SELECT COUNT(*) AS count FROM "WishlistItem"
          `,
        };

        const products = await tx.$queryRaw<ProductRow[]>`
          SELECT id, slug, name, subtitle
          FROM "Product"
          ORDER BY
            COALESCE(subtitle, ''),
            name,
            slug
          FOR UPDATE
        `;

        const images = await tx.$queryRaw<IdRow[]>`
          SELECT id FROM "ProductImage" ORDER BY id FOR UPDATE
        `;

        const variants = await tx.$queryRaw<IdRow[]>`
          SELECT id FROM "ProductVariant" ORDER BY id FOR UPDATE
        `;

        const notes = await tx.$queryRaw<IdRow[]>`
          SELECT id FROM "FragranceNote" ORDER BY id FOR UPDATE
        `;

        console.log("Records selected for regeneration:", {
          products: products.length,
          images: images.length,
          variants: variants.length,
          fragranceNotes: notes.length,
          wishlistItems: Number(before.wishlist[0].count),
        });

        if (!CONFIRMATION) {
          console.log(
            "PREVIEW ONLY: no IDs were changed. Set " +
              "CONFIRM_REGENERATE_ALL_PRODUCT_IDS=YES to execute.",
          );
          return;
        }

        // Regenerate every ProductImage primary key.
        for (const image of images) {
          await tx.$executeRaw`
            UPDATE "ProductImage"
            SET id = ${cuid()}
            WHERE id = ${image.id}
          `;
        }

        // Regenerate every ProductVariant primary key.
        for (const variant of variants) {
          await tx.$executeRaw`
            UPDATE "ProductVariant"
            SET id = ${cuid()}
            WHERE id = ${variant.id}
          `;
        }

        // Regenerate every FragranceNote primary key.
        for (const note of notes) {
          await tx.$executeRaw`
            UPDATE "FragranceNote"
            SET id = ${cuid()}
            WHERE id = ${note.id}
          `;
        }

        // Regenerate Product primary keys.
        // PostgreSQL cascades productId changes into related records,
        // including WishlistItem, through ON UPDATE CASCADE.
        for (const product of products) {
          await tx.$executeRaw`
            UPDATE "Product"
            SET id = ${cuid()}
            WHERE id = ${product.id}
          `;

          console.log(
            `Updated product: ${product.name} (${product.subtitle ?? "No subtitle"})`,
          );
        }

        // Verify that no records were lost.
        const after = {
          products: await tx.$queryRaw<CountRow[]>`
            SELECT COUNT(*) AS count FROM "Product"
          `,
          images: await tx.$queryRaw<CountRow[]>`
            SELECT COUNT(*) AS count FROM "ProductImage"
          `,
          variants: await tx.$queryRaw<CountRow[]>`
            SELECT COUNT(*) AS count FROM "ProductVariant"
          `,
          notes: await tx.$queryRaw<CountRow[]>`
            SELECT COUNT(*) AS count FROM "FragranceNote"
          `,
          wishlist: await tx.$queryRaw<CountRow[]>`
            SELECT COUNT(*) AS count FROM "WishlistItem"
          `,
        };

        const sameCounts =
          before.products[0].count === after.products[0].count &&
          before.images[0].count === after.images[0].count &&
          before.variants[0].count === after.variants[0].count &&
          before.notes[0].count === after.notes[0].count &&
          before.wishlist[0].count === after.wishlist[0].count;

        if (!sameCounts) {
          throw new Error(
            "Record-count verification failed. Transaction will roll back.",
          );
        }

        // Verify that every child record still has a valid Product.
        const orphanChecks = await tx.$queryRaw<
          Array<{ tableName: string; orphanCount: bigint }>
        >`
          SELECT
            'ProductImage' AS "tableName",
            COUNT(*) AS "orphanCount"
          FROM "ProductImage" i
          LEFT JOIN "Product" p ON p.id = i."productId"
          WHERE p.id IS NULL

          UNION ALL

          SELECT
            'ProductVariant',
            COUNT(*)
          FROM "ProductVariant" v
          LEFT JOIN "Product" p ON p.id = v."productId"
          WHERE p.id IS NULL

          UNION ALL

          SELECT
            'FragranceNote',
            COUNT(*)
          FROM "FragranceNote" n
          LEFT JOIN "Product" p ON p.id = n."productId"
          WHERE p.id IS NULL

          UNION ALL

          SELECT
            'WishlistItem',
            COUNT(*)
          FROM "WishlistItem" w
          LEFT JOIN "Product" p ON p.id = w."productId"
          WHERE p.id IS NULL
        `;

        const orphaned = orphanChecks.filter(
          (row) => Number(row.orphanCount) !== 0,
        );

        if (orphaned.length > 0) {
          throw new Error(
            "Relationship verification failed. Transaction will roll back: " +
              JSON.stringify(
                orphaned.map((row) => ({
                  table: row.tableName,
                  orphanCount: Number(row.orphanCount),
                })),
              ),
          );
        }

        console.log("Final record counts:", {
          products: Number(after.products[0].count),
          images: Number(after.images[0].count),
          variants: Number(after.variants[0].count),
          fragranceNotes: Number(after.notes[0].count),
          wishlistItems: Number(after.wishlist[0].count),
        });

        console.log("All ID and relationship checks passed.");
      },
      {
        isolationLevel: "Serializable",
        maxWait: 15000,
        timeout: 120000,
      },
    );

    console.log(
      CONFIRMATION
        ? "ID regeneration completed successfully."
        : "Preview completed. Database was not modified.",
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("ID regeneration failed:", error);
  process.exitCode = 1;
});
