
import { defineConfig } from "prisma/config";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

export default defineConfig({
  schema: "prisma/schema.prisma",

  migrations: {
    path: "prisma/migrations",
  },

  datasource: {
    // Direct Neon connection for Prisma CLI operations.
    // An empty fallback allows prisma generate to run
    // without requiring a database connection.
    url: process.env.DIRECT_URL ?? "",
  },
});
