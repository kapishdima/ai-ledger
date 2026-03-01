interface Wallet {
  id: string
  name: string
  balance: number
  initial_balance: number
  currency: string
  updated_at: string
  created_at: string
}

interface Transaction {
  id: string
  provider: string
  model: string
  cost: number
  input_tokens?: number | null
  output_tokens?: number | null
  session_id?: string | null
  created_at: string
}

export function formatCurrency(amount: number): string {
  const sign = amount < 0 ? '-' : ''
  return `${sign}$${Math.abs(amount).toFixed(2)}`
}

export function formatProgressBar(spent: number, initial: number): string {
  if (initial === 0) return '░░░░░░░░░░░░░░░░░░░░'

  const percentage = (spent / initial) * 100
  const filledCount = Math.min(20, Math.max(0, Math.round((percentage / 100) * 20)))
  const emptyCount = 20 - filledCount

  return '█'.repeat(filledCount) + '░'.repeat(emptyCount)
}

export function formatBalanceTable(wallets: Wallet[]): string {
  if (wallets.length === 0) {
    return 'No wallets configured. Run: ai-ledger setup'
  }

  const header = ['Provider', 'Balance', 'Spent', 'Progress']
  const rows: string[][] = []

  for (const wallet of wallets) {
    const spent = wallet.initial_balance - wallet.balance
    const progressBar = formatProgressBar(spent, wallet.initial_balance)

    rows.push([
      wallet.name,
      formatCurrency(wallet.balance),
      formatCurrency(spent),
      progressBar,
    ])
  }

  const colWidths = header.map((h, i) => {
    const maxContentWidth = Math.max(
      h.length,
      ...rows.map(row => row[i]?.length || 0)
    )
    return maxContentWidth + 2
  })

  let table = '┌'
  for (let i = 0; i < header.length; i++) {
    table += '─'.repeat(colWidths[i] ?? 0)
    if (i < header.length - 1) table += '┬'
  }
  table += '┐\n'

  table += '│'
  for (let i = 0; i < header.length; i++) {
    const padding = ' '.repeat(Math.floor(((colWidths[i] ?? 0) - (header[i]?.length || 0)) / 2))
    table += padding + (header[i] || '') + padding
    if ((colWidths[i] ?? 0) - (header[i]?.length || 0) - padding.length * 2 > 0) {
      table += ' '
    }
    table += '│'
  }
  table += '\n'

  table += '├'
  for (let i = 0; i < header.length; i++) {
    table += '─'.repeat(colWidths[i] ?? 0)
    if (i < header.length - 1) table += '┼'
  }
  table += '┤\n'

  for (const row of rows) {
    table += '│'
    for (let i = 0; i < row.length; i++) {
      const cell = row[i] || ''
      table += ' ' + cell.padEnd((colWidths[i] ?? 0) - 1)
      table += '│'
    }
    table += '\n'
  }

  table += '└'
  for (let i = 0; i < header.length; i++) {
    table += '─'.repeat(colWidths[i] ?? 0)
    if (i < header.length - 1) table += '┴'
  }
  table += '┘'

  return table
}

export function formatTransactionHistory(txs: Transaction[]): string {
  if (txs.length === 0) {
    return 'No transactions recorded yet.'
  }

  const header = ['Date', 'Provider', 'Model', 'Cost', 'Tokens In', 'Tokens Out']
  const rows: string[][] = txs.map(tx => [
    new Date(tx.created_at).toLocaleString(),
    tx.provider,
    tx.model,
    formatCurrency(tx.cost),
    tx.input_tokens?.toString() ?? '-',
    tx.output_tokens?.toString() ?? '-',
  ])

  const colWidths = header.map((h, i) => {
    const maxContentWidth = Math.max(
      h.length,
      ...rows.map(row => row[i]?.length || 0)
    )
    return maxContentWidth + 2
  })

  let table = '┌'
  for (let i = 0; i < header.length; i++) {
    table += '─'.repeat(colWidths[i] ?? 0)
    if (i < header.length - 1) table += '┬'
  }
  table += '┐\n'

  table += '│'
  for (let i = 0; i < header.length; i++) {
    const padding = ' '.repeat(Math.floor(((colWidths[i] ?? 0) - (header[i]?.length || 0)) / 2))
    table += padding + (header[i] || '') + padding
    if ((colWidths[i] ?? 0) - (header[i]?.length || 0) - padding.length * 2 > 0) {
      table += ' '
    }
    table += '│'
  }
  table += '\n'

  table += '├'
  for (let i = 0; i < header.length; i++) {
    table += '─'.repeat(colWidths[i] ?? 0)
    if (i < header.length - 1) table += '┼'
  }
  table += '┤\n'

  for (const row of rows) {
    table += '│'
    for (let i = 0; i < row.length; i++) {
      const cell = row[i] || ''
      table += ' ' + cell.padEnd((colWidths[i] ?? 0) - 1)
      table += '│'
    }
    table += '\n'
  }

  table += '└'
  for (let i = 0; i < header.length; i++) {
    table += '─'.repeat(colWidths[i] ?? 0)
    if (i < header.length - 1) table += '┴'
  }
  table += '┘'

  return table
}

export function formatLedgerSetInstructions(providers: string[]): string {
  if (providers.length === 0) {
    return 'No AI providers detected. Please set API keys in environment variables.'
  }

  const lines = [
    `Found ${providers.length} AI provider(s):`,
    '',
    ...providers.map(provider => {
      return `  ai-ledger set ${provider} <amount>    - Set balance`
    }),
    '',
    'Example: ai-ledger set openai 50.00',
  ]

  return lines.join('\n')
}
