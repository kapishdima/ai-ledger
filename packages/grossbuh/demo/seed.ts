/**
 * demo/seed.ts — populate the DB with realistic fake transactions.
 * Simulates "several AI requests already happened" without needing
 * a live OpenCode session.
 *
 * Run: bun demo/seed.ts
 */
import {
  initializeDatabase,
  upsertWallet,
  setWalletBalance,
  insertTransaction,
  updateWallet,
  getWallet,
} from "../lib/db.js"

// ─── Config ───────────────────────────────────────────────────────────────────

const WALLETS = [
  { id: "anthropic", name: "Anthropic", currency: "USD", initial: 20.0 },
  { id: "openai",    name: "OpenAI",    currency: "USD", initial: 10.0 },
]

// Fake transactions spread over the last 24 h
const now = Date.now()
const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString()

const TRANSACTIONS = [
  {
    provider: "anthropic", model: "claude-sonnet-4-6",
    cost: 0.0234, input_tokens: 1_200, output_tokens: 820,
    created_at: hoursAgo(22),
  },
  {
    provider: "anthropic", model: "claude-sonnet-4-6",
    cost: 0.0156, input_tokens: 780, output_tokens: 610,
    created_at: hoursAgo(18),
  },
  {
    provider: "openai", model: "gpt-4o",
    cost: 0.0189, input_tokens: 900, output_tokens: 720,
    created_at: hoursAgo(15),
  },
  {
    provider: "anthropic", model: "claude-opus-4-6",
    cost: 0.1280, input_tokens: 3_400, output_tokens: 2_100,
    created_at: hoursAgo(10),
  },
  {
    provider: "openai", model: "gpt-4o",
    cost: 0.0267, input_tokens: 1_300, output_tokens: 940,
    created_at: hoursAgo(6),
  },
  {
    provider: "anthropic", model: "claude-sonnet-4-6",
    cost: 0.0412, input_tokens: 2_100, output_tokens: 1_380,
    created_at: hoursAgo(2),
  },
]

// ─── Main ─────────────────────────────────────────────────────────────────────

await initializeDatabase()

// Create wallets and set initial balances
for (const w of WALLETS) {
  await upsertWallet({ id: w.id, name: w.name, currency: w.currency })
  await setWalletBalance(w.id, w.initial)
}

// Insert transactions and deduct from wallet balances
for (const tx of TRANSACTIONS) {
  await insertTransaction({
    id: crypto.randomUUID(),
    provider: tx.provider,
    model: tx.model,
    cost: tx.cost,
    input_tokens: tx.input_tokens,
    output_tokens: tx.output_tokens,
    session_id: "demo-session",
    created_at: tx.created_at,
    synced: 0,
  })

  const wallet = await getWallet(tx.provider)
  if (wallet) {
    await updateWallet({ id: tx.provider, balance: wallet.balance - tx.cost })
  }
}

// Print summary
const totals: Record<string, number> = {}
for (const tx of TRANSACTIONS) {
  totals[tx.provider] = (totals[tx.provider] ?? 0) + tx.cost
}

console.log("Seeded demo data:\n")
for (const w of WALLETS) {
  const spent = totals[w.id] ?? 0
  const remaining = w.initial - spent
  console.log(
    `  ${w.name.padEnd(12)} initial $${w.initial.toFixed(2)}  spent $${spent.toFixed(4)}  remaining $${remaining.toFixed(4)}`
  )
}
console.log(`\n  ${TRANSACTIONS.length} transactions total`)
console.log("\nRun: bun dist/cli.js balance")
