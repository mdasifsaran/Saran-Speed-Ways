import { createHash, randomUUID } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

// For a new, empty Supabase public schema only. Use Prisma migrate deploy thereafter.
const root = resolve(import.meta.dirname, "..");
const directory = resolve(root, "prisma/migrations");
const migrations = readdirSync(directory, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();
const statements = [
  "-- SARAN SPEED WAYS: fresh Supabase database bootstrap. Contains no user data or secrets.",
  "-- Run the entire file once in the project's SQL Editor as postgres.",
  "BEGIN;",
  "SET LOCAL search_path TO public;",
  `DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public') THEN
      RAISE EXCEPTION 'Public schema is not empty. Use reviewed Prisma migrations instead.';
    END IF;
  END $$;`,
  `CREATE TABLE public._prisma_migrations (
    id VARCHAR(36) PRIMARY KEY NOT NULL,
    checksum VARCHAR(64) NOT NULL,
    finished_at TIMESTAMPTZ,
    migration_name VARCHAR(255) NOT NULL,
    logs TEXT,
    rolled_back_at TIMESTAMPTZ,
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    applied_steps_count INTEGER NOT NULL DEFAULT 0
  );`,
];
for (const name of migrations) {
  if (!/^\d+_[a-z0-9_]+$/.test(name))
    throw new Error("Unexpected migration name");
  const sql = readFileSync(resolve(directory, name, "migration.sql"), "utf8");
  const checksum = createHash("sha256").update(sql).digest("hex");
  statements.push(
    `-- Migration: ${name}`,
    sql,
    `INSERT INTO public._prisma_migrations (id, checksum, migration_name, finished_at, applied_steps_count)
     VALUES ('${randomUUID()}', '${checksum}', '${name}', now(), 1);`,
  );
}
statements.push(
  "ALTER TABLE public._prisma_migrations ENABLE ROW LEVEL SECURITY;",
  "REVOKE ALL ON TABLE public._prisma_migrations FROM PUBLIC, anon, authenticated;",
  "COMMIT;",
  "SELECT count(*) AS protected_tables FROM pg_tables WHERE schemaname = 'public' AND rowsecurity;",
);
const output = resolve(root, "supabase/bootstrap.sql");
writeFileSync(output, statements.join("\n\n") + "\n");
console.log(`Prepared ${migrations.length} migrations: ${output}`);
