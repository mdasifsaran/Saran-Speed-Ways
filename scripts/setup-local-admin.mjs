import { readFileSync, appendFileSync, chmodSync } from "node:fs";
import { randomBytes } from "node:crypto";
const env = readFileSync(".env", "utf8");
if (!env.includes("ADMIN_EMAIL=")) {
  appendFileSync(
    ".env",
    `ADMIN_EMAIL="admin@saran.local"\nADMIN_PASSWORD="${randomBytes(24).toString("base64url")}"\n`,
  );
  chmodSync(".env", 0o600);
}
console.log(
  "Local administrator configuration stored in .env. Credentials were not printed.",
);
