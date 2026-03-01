/**
 * demo/reset.ts — wipe all ai-ledger state for a clean demo start.
 * Run: bun demo/reset.ts
 */
import fs from "node:fs"
import path from "node:path"
import os from "node:os"

const DB_PATH = path.join(os.homedir(), ".config", "opencode", "ai-ledger", "wallet.db")
const CONFIG_PATH = path.join(os.homedir(), ".config", "opencode", "opencode.json")

console.log("Resetting ai-ledger demo state...\n")

// 1. Remove wallet database
if (fs.existsSync(DB_PATH)) {
  fs.rmSync(DB_PATH)
  console.log("  ✓ wallet.db removed")
} else {
  console.log("  · wallet.db not found (already clean)")
}

// 2. Remove plugin from opencode.json
if (fs.existsSync(CONFIG_PATH)) {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"))
  const before = config.plugin ?? []
  config.plugin = before.filter((p: string) => p !== "@kapishdima/ai-ledger")
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2))
  if (before.length !== config.plugin.length) {
    console.log("  ✓ Plugin removed from opencode.json")
  } else {
    console.log("  · Plugin was not in opencode.json (already clean)")
  }
} else {
  console.log("  · opencode.json not found (skipping)")
}

console.log("\nDone! Ready to record.")
