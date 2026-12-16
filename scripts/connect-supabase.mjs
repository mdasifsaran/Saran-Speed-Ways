import {
  readFileSync,
  writeFileSync,
  existsSync,
  copyFileSync,
  chmodSync,
} from "node:fs";
import { parseEnv } from "node:util";
import { resolve } from "node:path";
import { PrismaClient } from "@prisma/client";

const root = resolve(import.meta.dirname, "..");
const privateFile = resolve(root, ".env.supabase");
const targetFile = resolve(root, ".env");
const expectedProject = "ieuqpistcsamyolocpnj";
const host = "aws-1-eu-west-1.pooler.supabase.com";

if (!existsSync(privateFile)) {
  console.error(
    "Create .env.supabase with SUPABASE_DB_PASSWORD before connecting.",
  );
  process.exit(1);
}
const config = parseEnv(readFileSync(privateFile, "utf8"));
const password = config.SUPABASE_DB_PASSWORD;
if (!password || password === "YOUR_DATABASE_PASSWORD") {
  console.error(
    "Supabase connection is ready to configure. Add your database password to SUPABASE_DB_PASSWORD in .env.supabase, then run npm run db:connect:supabase.",
  );
  process.exit(1);
}
const url = new URL(`postgresql://${host}:5432/postgres`);
url.username = `postgres.${expectedProject}`;
url.password = password;
url.searchParams.set("sslmode", "require");
url.searchParams.set("connection_limit", "2");
url.searchParams.set("pool_timeout", "20");
url.searchParams.set("connect_timeout", "15");
const client = new PrismaClient({
  datasources: { db: { url: url.toString() } },
});
try {
  await client.$queryRaw`SELECT 1 AS connected`;
  const [tables] = await client.$queryRaw`
    SELECT count(*)::int AS count FROM pg_tables WHERE schemaname = 'public'
  `;
  if (!process.argv.includes("--check")) {
    const original = existsSync(targetFile)
      ? readFileSync(targetFile, "utf8")
      : "";
    if (existsSync(targetFile)) {
      const backup = resolve(root, `.env.before-supabase-${Date.now()}`);
      copyFileSync(targetFile, backup);
      chmodSync(backup, 0o600);
    }
    const line = `DATABASE_URL=${JSON.stringify(url.toString())}`;
    const updated = /^\s*(?:export\s+)?DATABASE_URL\s*=.*$/m.test(original)
      ? original.replace(/^\s*(?:export\s+)?DATABASE_URL\s*=.*$/gm, () => line)
      : original.trimEnd() + "\n" + line + "\n";
    writeFileSync(targetFile, updated, { mode: 0o600 });
    chmodSync(targetFile, 0o600);
  }
  console.log(
    `Connected to Supabase project ${expectedProject} over TLS. Public tables: ${tables.count}.`,
  );
  console.log(
    process.argv.includes("--check")
      ? "Connection verified; no configuration changed."
      : "Project .env updated. Restart the development server to use Supabase. No tables or user records were changed.",
  );
} catch (error) {
  // Prisma errors can contain connection metadata. Never print the supplied URL/password.
  const code =
    typeof error?.errorCode === "string"
      ? error.errorCode
      : "CONNECTION_FAILED";
  console.error(
    `Supabase connection failed (${code}). Check the database password and network access. Project .env was not changed.`,
  );
  process.exitCode = 1;
} finally {
  await client.$disconnect();
}
