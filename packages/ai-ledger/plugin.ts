import type { Plugin } from "@opencode-ai/plugin"
import {
  initializeDatabase,
  getWallet,
  getAllWallets,
  deductBalance,
  insertTransaction,
  getSpendByPeriod,
} from "./lib/db.js"

// Current turn — cleared on session.idle
type TurnState = {
  turnCost: number
  lastBalance: number
  providerID: string
}
const turns = new Map<string, TurnState>()

const BAR_WIDTH = 18

function buildBar(spent: number, initial: number): string {
  if (initial <= 0) return "░".repeat(BAR_WIDTH)
  const filled = Math.min(BAR_WIDTH, Math.max(0, Math.round((spent / initial) * BAR_WIDTH)))
  return "█".repeat(filled) + "░".repeat(BAR_WIDTH - filled)
}

function formatChatSummary(
  wallets: Awaited<ReturnType<typeof getAllWallets>>,
  turnCost: number,
  providerID: string,
  spend: { today: number; month: number },
): string {
  // Only show wallets that have been configured (initial_balance > 0)
  const active = wallets.filter(w => w.initial_balance > 0)

  const nameW = active.length > 0 ? Math.max(8, ...active.map(w => w.name.length)) : 8
  const divW  = nameW + BAR_WIDTH + 26

  const header  = `─── ai-ledger · turn: -$${turnCost.toFixed(4)} (${providerID})`
  const periods = `    today: -$${spend.today.toFixed(4)}  ·  month: -$${spend.month.toFixed(4)}`
  const divider = "─".repeat(Math.max(divW, header.length))

  if (active.length === 0) return [header, periods].join("\n")

  const rows = active.map(w => {
    const spent = w.initial_balance - w.balance
    const pct   = Math.min(100, (spent / w.initial_balance) * 100)
    const bar   = buildBar(spent, w.initial_balance)
    const warn  = w.balance < 0 || w.balance / w.initial_balance < 0.1
    const flag  = warn ? " ⚠" : "  "
    const name  = w.name.padEnd(nameW)
    const bal   = `$${w.balance.toFixed(2)}`.padStart(9)
    const pctS  = `${pct.toFixed(1)}%`.padStart(6)
    return `${flag} ${name}  ${bal}  ${bar}  ${pctS}`
  })

  return [header, periods, divider, ...rows].join("\n")
}

export default (async (input) => {
  await initializeDatabase()

  async function flushTurn(sessionID: string, state: TurnState) {
    turns.delete(sessionID)

    const [wallets, spend] = await Promise.all([getAllWallets(), getSpendByPeriod()])
    const text = formatChatSummary(wallets, state.turnCost, state.providerID, spend)

    try {
      await input.client.session.prompt({
        path: { id: sessionID },
        query: { directory: input.directory },
        body: {
          noReply: true,
          parts: [{ type: "text", text }],
        },
      })
    } catch {
      // silently ignore — plugin shouldn't crash the session
    }
  }

  return {
    event: async ({ event }: { event: any }) => {
      if (event.type === "session.idle") {
        const sessionID = event.properties?.sessionID
        const state = turns.get(sessionID)
        if (state) await flushTurn(sessionID, state)
        return
      }

      if (event.type !== "message.updated") return

      const msg = event.properties?.info
      if (!msg?.finish) return
      if (msg.role !== "assistant") return
      if (!msg.cost || msg.cost === 0) return

      const wallet = await getWallet(msg.providerID)
      if (!wallet) return

      const newBalance = await deductBalance(msg.providerID, msg.cost)

      await insertTransaction({
        id: crypto.randomUUID(),
        provider: msg.providerID,
        model: msg.modelID,
        cost: msg.cost,
        input_tokens: msg.tokens?.input,
        output_tokens: msg.tokens?.output,
        session_id: msg.sessionID,
        created_at: new Date().toISOString(),
        synced: 0,
      })

      // Accumulate turn cost
      const existingTurn = turns.get(msg.sessionID)
      const turnCost = (existingTurn?.turnCost ?? 0) + msg.cost
      turns.set(msg.sessionID, { turnCost, lastBalance: newBalance, providerID: msg.providerID })
    },
  }
}) satisfies Plugin
