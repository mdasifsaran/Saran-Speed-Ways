import { randomBytes } from "node:crypto";
import { writeFileSync, existsSync } from "node:fs";
if (!existsSync(".env"))
  writeFileSync(
    ".env",
    `DATABASE_URL="postgresql://${process.env.USER}@127.0.0.1:5433/saran?schema=public"\nNEXTAUTH_URL="http://localhost:3000"\nNEXTAUTH_SECRET="${randomBytes(32).toString("hex")}"\n`,
  );
