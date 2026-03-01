import type { Config } from "drizzle-kit";
import path from "node:path";
import os from "node:os";

const dbPath = path.join(
  os.homedir(),
  ".config",
  "opencode",
  "ai-ledger",
  "wallet.db",
);

export default {
  schema: "./lib/db.ts",
  out: "./drizzle",
  dialect: "sqlite",
  driver: "drizzle-driver-bun",
  dbCredentials: {
    path: dbPath,
  },
} satisfies Config;
