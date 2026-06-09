// Connection URLs for Migrate and CLI: https://pris.ly/d/config-datasource
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

/**
 * Migrations need a real Postgres connection (not always compatible with poolers).
 * - Neon: set DATABASE_URL_UNPOOLED in `.env` (direct host, no `-pooler`) and prefer it here.
 * - Local Prisma Postgres (`prisma dev`): if you see P1001 on `localhost:51214`, ensure
 *   `npx prisma dev` is running so both ports are up, or point DATABASE_URL at a normal Postgres.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url:
      process.env.DATABASE_URL_UNPOOLED?.trim() ||
      env("DATABASE_URL"),
  },
});
