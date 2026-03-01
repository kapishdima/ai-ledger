#!/usr/bin/env bun
import fs from "node:fs"
import path from "node:path"
import os from "node:os"
import { spinner, intro, outro, log, text, isCancel, note } from "@clack/prompts"
import {
  initializeDatabase,
  getAllWallets,
  getWallet,
  upsertWallet,
  setWalletBalance,
  addBalance,
  getAllTransactions,
} from "./lib/db.js"
import { formatCurrency } from "./lib/format.js"
import {
  detectProviders,
  getProviderName,
  getProviderCurrency,
} from "./lib/providers.js"

// ─── ANSI colors ──────────────────────────────────────────────────────────────

const R = "\x1b[0m"
const bold = (s: string) => `\x1b[1m${s}${R}`
const dim = (s: string) => `\x1b[2m${s}${R}`
const green = (s: string) => `\x1b[32m${s}${R}`
const yellow = (s: string) => `\x1b[33m${s}${R}`
const red = (s: string) => `\x1b[31m${s}${R}`
const cyan = (s: string) => `\x1b[36m${s}${R}`
const gray = (s: string) => `\x1b[90m${s}${R}`

function colorBalance(balance: number, initial: number): string {
  const ratio = initial > 0 ? balance / initial : 1
  const str = formatCurrency(balance)
  if (balance < 0) return bold(red(str))
  if (ratio < 0.1) return bold(yellow(str))
  return bold(green(str))
}

function colorBar(spent: number, initial: number, width = 20): string {
  if (initial <= 0) return gray("░".repeat(width))
  const filled = Math.min(width, Math.max(0, Math.round((spent / initial) * width)))
  const empty = width - filled
  const bar = "█".repeat(filled) + "░".repeat(empty)
  const pct = Math.min(100, Math.round((spent / initial) * 100))
  if (pct > 90) return red(bar)
  if (pct > 70) return yellow(bar)
  return green(bar)
}

// ─── Styled balance table ─────────────────────────────────────────────────────

function printBalanceTable(wallets: any[]) {
  if (wallets.length === 0) {
    log.warn("No wallets configured. Run: " + cyan("ai-ledger setup"))
    return
  }

  const rows = wallets.map(w => {
    const spent = w.initial_balance - w.balance
    const pct = w.initial_balance > 0
      ? Math.min(100, Math.round((spent / w.initial_balance) * 100))
      : 0
    const bar = colorBar(spent, w.initial_balance)
    return {
      name: w.name,
      balance: colorBalance(w.balance, w.initial_balance),
      spent: dim(formatCurrency(spent)),
      bar,
      pct: dim(`${pct}%`),
    }
  })

  const nameW = Math.max(8, ...wallets.map(w => w.name.length)) + 2
  const sep = gray("─".repeat(nameW + 44))

  console.log()
  console.log(`  ${bold(cyan("Provider".padEnd(nameW)))}${bold(cyan("Balance".padStart(10)))}  ${bold(cyan("Spent".padStart(8)))}  ${bold(cyan("Usage"))}`)
  console.log(`  ${sep}`)

  for (const r of rows) {
    const rawBalance = r.balance.replace(/\x1b\[[0-9;]*m/g, "")
    const rawSpent = r.spent.replace(/\x1b\[[0-9;]*m/g, "")
    const balPad = 10 + (r.balance.length - rawBalance.length)
    const spentPad = 8 + (r.spent.length - rawSpent.length)
    console.log(`  ${r.name.padEnd(nameW)}${r.balance.padStart(balPad)}  ${r.spent.padStart(spentPad)}  ${r.bar} ${r.pct}`)
  }

  console.log()
}

// ─── Styled history table ─────────────────────────────────────────────────────

function printHistoryTable(txs: any[]) {
  if (txs.length === 0) {
    log.warn("No transactions recorded yet.")
    return
  }

  console.log()
  const header = `  ${bold(cyan("Date".padEnd(22)))}${bold(cyan("Provider".padEnd(14)))}${bold(cyan("Model".padEnd(22)))}${bold(cyan("Cost".padStart(8)))}  ${bold(cyan("In".padStart(8)))}  ${bold(cyan("Out".padStart(8)))}`
  console.log(header)
  console.log(`  ${gray("─".repeat(90))}`)

  for (const tx of txs) {
    const date = dim(new Date(tx.created_at).toLocaleString().padEnd(22))
    const provider = tx.provider.padEnd(14)
    const model = dim(tx.model.padEnd(22))
    const cost = yellow(formatCurrency(tx.cost).padStart(8))
    const inTok = gray((tx.input_tokens?.toString() ?? "-").padStart(8))
    const outTok = gray((tx.output_tokens?.toString() ?? "-").padStart(8))
    console.log(`  ${date}${provider}${model}${cost}  ${inTok}  ${outTok}`)
  }

  console.log()
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function expandHome(p: string): string {
  if (p.startsWith("~")) return path.join(os.homedir(), p.slice(1))
  return p
}

async function detectProvidersFromOpenCode(): Promise<string[]> {
  try {
    const res = await fetch("http://127.0.0.1:4096/provider", {
      signal: AbortSignal.timeout(500),
    })
    if (res.ok) {
      const data: any = await res.json()
      const all: any[] = data.all ?? data
      const ids = all
        .filter((p: any) => p.source === "api")
        .map((p: any) => p.id as string)
      if (ids.length > 0) return ids
    }
  } catch {}
  return detectProviders()
}

function getProviderInfo(id: string): { name: string; currency: string } {
  return { name: getProviderName(id), currency: getProviderCurrency(id) }
}

// ─── Commands ─────────────────────────────────────────────────────────────────

async function cmdSetup() {
  intro(bold("ai-ledger") + "  " + dim("balance tracker for OpenCode"))

  const s = spinner()
  s.start("Detecting AI providers…")

  let providers: string[]
  try {
    providers = await detectProvidersFromOpenCode()
  } catch {
    providers = detectProviders()
  }

  s.stop(
    providers.length > 0
      ? green(`✓`) + ` Found ${bold(String(providers.length))} provider(s): ${providers.map(p => cyan(p)).join(", ")}`
      : "No providers detected"
  )

  if (providers.length === 0) {
    log.warn("Set at least one API key (OPENAI_API_KEY, ANTHROPIC_API_KEY, …) and re-run setup.")
    outro(red("Setup incomplete"))
    return
  }

  await initializeDatabase()

  s.start("Creating wallets…")
  for (const id of providers) {
    const { name, currency } = getProviderInfo(id)
    await upsertWallet({ id, name, currency })
  }
  s.stop(green("✓") + " Wallets created")

  // Ask for initial balances
  note(
    providers.map(p => `  ${cyan(p.padEnd(20))} ${dim("→ set balance below")}`).join("\n"),
    "Set initial balances"
  )

  for (const id of providers) {
    const name = getProviderName(id)
    const result = await text({
      message: `${bold(name)} balance (USD):`,
      placeholder: "0.00  — press Enter to skip",
      validate: (v) => {
        if (!v.trim()) return
        if (isNaN(parseFloat(v)) || parseFloat(v) < 0) return "Enter a positive number"
      },
    })

    if (isCancel(result)) {
      outro(yellow("Cancelled"))
      process.exit(0)
    }

    const amount = parseFloat((result as string).trim())
    if (!isNaN(amount) && amount > 0) {
      await setWalletBalance(id, amount)
      log.success(`${name}: ${bold(green("$" + amount.toFixed(2)))}`)
    } else {
      log.info(`${name}: skipped ${dim("— ai-ledger set " + id + " <amount>")}`)
    }
  }

  // Register plugin in opencode.json
  const configPath = expandHome("~/.config/opencode/opencode.json")
  if (fs.existsSync(configPath)) {
    s.start("Registering plugin in opencode.json…")
    try {
      const config = JSON.parse(fs.readFileSync(configPath, "utf8"))
      const existing: string[] = config.plugin ?? []
      config.plugin = [...new Set([...existing, "@kapishdima/ai-ledger"])]
      fs.writeFileSync(configPath, JSON.stringify(config, null, 2))
      s.stop(green("✓") + " Plugin registered in opencode.json")
    } catch (err: any) {
      s.stop(yellow("⚠") + `  Could not update opencode.json: ${err.message}`)
    }
  } else {
    log.warn(`opencode.json not found. Add ${cyan('"@kapishdima/ai-ledger"')} to the plugin array manually.`)
  }

  outro(green("✓") + "  " + bold("Setup complete!") + "  Restart OpenCode to activate the plugin.")
}

async function cmdBalance() {
  await initializeDatabase()
  const wallets = await getAllWallets()
  printBalanceTable(wallets)
}

async function cmdSet(provider: string, amount: number) {
  if (!provider) {
    log.error("Usage: " + cyan("ai-ledger set <provider> <amount>"))
    process.exit(1)
  }
  if (isNaN(amount) || amount < 0) {
    log.error("Amount must be a non-negative number")
    process.exit(1)
  }

  await initializeDatabase()

  const allWallets = await getAllWallets()
  const known = allWallets.find(w => w.id === provider)

  if (!known) {
    log.error(`Provider ${bold(red(provider))} not found.`)
    if (allWallets.length > 0) {
      log.info(`Known providers: ${allWallets.map(w => cyan(w.id)).join(", ")}`)
    } else {
      log.info(`No providers configured. Run: ${cyan("ai-ledger setup")}`)
    }
    process.exit(1)
  }

  await setWalletBalance(provider, amount)
  log.success(`${bold(known.name)}: balance set to ${bold(green(formatCurrency(amount)))}`)
}

async function cmdAdd(provider: string, amount: number) {
  if (!provider) {
    log.error("Usage: " + cyan("ai-ledger add <provider> <amount>"))
    process.exit(1)
  }
  if (isNaN(amount) || amount <= 0) {
    log.error("Amount must be a positive number")
    process.exit(1)
  }

  await initializeDatabase()

  const wallet = await getWallet(provider)
  if (!wallet) {
    const allWallets = await getAllWallets()
    log.error(`Provider ${bold(red(provider))} not found.`)
    if (allWallets.length > 0) {
      log.info(`Known providers: ${allWallets.map(w => cyan(w.id)).join(", ")}`)
    } else {
      log.info(`No providers configured. Run: ${cyan("ai-ledger setup")}`)
    }
    process.exit(1)
  }

  const newBalance = await addBalance(provider, amount)
  log.success(
    `${bold(wallet.name)}: ${bold(green("+" + formatCurrency(amount)))}  →  ${bold(green(formatCurrency(newBalance)))}`
  )
}

async function cmdHistory(limit = 50) {
  await initializeDatabase()
  const txs = await getAllTransactions(limit)
  printHistoryTable(txs)
}

function cmdHelp() {
  console.log()
  console.log(`  ${bold(cyan("ai-ledger"))}  ${dim("— AI provider balance tracker for OpenCode")}`)
  console.log()
  console.log(`  ${bold("Commands:")}`)
  console.log(`    ${cyan("setup")}                    Detect providers, set balances, register plugin`)
  console.log(`    ${cyan("balance")}                  Show current balances with progress bars`)
  console.log(`    ${cyan("set")}  ${dim("<provider> <amt>")}    Reset wallet balance`)
  console.log(`    ${cyan("add")}  ${dim("<provider> <amt>")}    Add funds to a wallet`)
  console.log(`    ${cyan("history")} ${dim("[limit]")}           Show recent transactions (default: 50)`)
  console.log(`    ${cyan("help")}                     Show this help`)
  console.log()
  console.log(`  ${bold("Examples:")}`)
  console.log(`    ${dim("$")} ai-ledger setup`)
  console.log(`    ${dim("$")} ai-ledger balance`)
  console.log(`    ${dim("$")} ai-ledger set anthropic 20`)
  console.log(`    ${dim("$")} ai-ledger add openai 10`)
  console.log(`    ${dim("$")} ai-ledger history 20`)
  console.log()
}

// ─── Entry point ──────────────────────────────────────────────────────────────

const args = process.argv.slice(2)
const cmd = args[0]

switch (cmd) {
  case "setup":
    await cmdSetup()
    break

  case "balance":
  case undefined:
    await cmdBalance()
    break

  case "set":
    await cmdSet(args[1] ?? "", parseFloat(args[2] ?? ""))
    break

  case "add":
    await cmdAdd(args[1] ?? "", parseFloat(args[2] ?? ""))
    break

  case "history":
    await cmdHistory(args[1] ? parseInt(args[1]) : 50)
    break

  case "--help":
  case "-h":
  case "help":
    cmdHelp()
    break

  default:
    log.error(`Unknown command: ${bold(cmd ?? "")}`)
    cmdHelp()
    process.exit(1)
}
