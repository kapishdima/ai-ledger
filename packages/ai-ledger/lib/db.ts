import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { sql, eq, desc, gte } from "drizzle-orm";
import { sqliteTable, text, real, integer } from "drizzle-orm/sqlite-core";
import path from "node:path";
import os from "node:os";
import fs from "node:fs";

export const wallets = sqliteTable("wallets", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  balance: real("balance").notNull().default(0),
  initial_balance: real("initial_balance").notNull().default(0),
  currency: text("currency").notNull().default("USD"),
  updated_at: text("updated_at").notNull(),
  created_at: text("created_at").notNull(),
});

export const transactions = sqliteTable("transactions", {
  id: text("id").primaryKey(),
  provider: text("provider").notNull(),
  model: text("model").notNull(),
  cost: real("cost").notNull(),
  input_tokens: integer("input_tokens"),
  output_tokens: integer("output_tokens"),
  session_id: text("session_id"),
  created_at: text("created_at").notNull(),
  synced: integer("synced").default(0),
});

const dbPath = path.join(
  os.homedir(),
  ".config",
  "opencode",
  "ai-ledger",
  "wallet.db",
);

let dbInstance: ReturnType<typeof drizzle> | null = null;

export function getDb(): ReturnType<typeof drizzle> {
  if (!dbInstance) {
    const dbDir = path.dirname(dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    const sqliteDb = new Database(dbPath);
    dbInstance = drizzle(sqliteDb);
  }
  return dbInstance;
}

export async function initializeDatabase(): Promise<void> {
  const db = getDb();

  db.run(sql`
    CREATE TABLE IF NOT EXISTS wallets (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      balance REAL NOT NULL DEFAULT 0,
      initial_balance REAL NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'USD',
      updated_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  db.run(sql`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      cost REAL NOT NULL,
      input_tokens INTEGER,
      output_tokens INTEGER,
      session_id TEXT,
      created_at TEXT NOT NULL,
      synced INTEGER DEFAULT 0
    )
  `);
}

export async function insertWallet(data: {
  id: string;
  name: string;
  balance: number;
  initial_balance: number;
  currency: string;
}): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();

  await db.insert(wallets).values({
    id: data.id,
    name: data.name,
    balance: data.balance,
    initial_balance: data.initial_balance,
    currency: data.currency,
    updated_at: now,
    created_at: now,
  });
}

export async function updateWallet(data: {
  id: string;
  balance: number;
}): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();

  await db
    .update(wallets)
    .set({
      balance: data.balance,
      updated_at: now,
    })
    .where(eq(wallets.id, data.id));
}

export async function getWallet(provider: string): Promise<{
  id: string;
  name: string;
  balance: number;
  initial_balance: number;
  currency: string;
  updated_at: string;
  created_at: string;
} | null> {
  const db = getDb();

  const result = await db
    .select()
    .from(wallets)
    .where(eq(wallets.id, provider))
    .limit(1);

  return result[0] || null;
}

export async function getAllWallets(): Promise<
  {
    id: string;
    name: string;
    balance: number;
    initial_balance: number;
    currency: string;
    updated_at: string;
    created_at: string;
  }[]
> {
  const db = getDb();

  return await db.select().from(wallets).orderBy(wallets.name);
}

export async function insertTransaction(data: {
  id: string;
  provider: string;
  model: string;
  cost: number;
  input_tokens?: number;
  output_tokens?: number;
  session_id?: string;
  created_at: string;
  synced: number;
}): Promise<void> {
  const db = getDb();

  await db.insert(transactions).values({
    id: data.id,
    provider: data.provider,
    model: data.model,
    cost: data.cost,
    input_tokens: data.input_tokens,
    output_tokens: data.output_tokens,
    session_id: data.session_id,
    created_at: data.created_at,
    synced: data.synced,
  });
}

export async function deductBalance(
  provider: string,
  cost: number,
): Promise<number> {
  const db = getDb();

  const wallet = await getWallet(provider);
  if (!wallet) {
    throw new Error(`Wallet for provider '${provider}' not found`);
  }

  const newBalance = wallet.balance - cost;
  await updateWallet({ id: provider, balance: newBalance });

  return newBalance;
}

export async function upsertWallet(data: {
  id: string;
  name: string;
  currency: string;
}): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();

  db.run(sql`
    INSERT INTO wallets (id, name, balance, initial_balance, currency, updated_at, created_at)
    VALUES (${data.id}, ${data.name}, 0, 0, ${data.currency}, ${now}, ${now})
    ON CONFLICT(id) DO NOTHING
  `);
}

export async function addBalance(id: string, amount: number): Promise<number> {
  const wallet = await getWallet(id);
  if (!wallet) throw new Error(`Wallet '${id}' not found`);
  const newBalance = wallet.balance + amount;
  const newInitial = wallet.initial_balance + amount;
  const now = new Date().toISOString();
  const db = getDb();
  await db
    .update(wallets)
    .set({ balance: newBalance, initial_balance: newInitial, updated_at: now })
    .where(eq(wallets.id, id));
  return newBalance;
}

export async function setWalletBalance(
  id: string,
  amount: number,
): Promise<void> {
  const db = getDb();
  const now = new Date().toISOString();

  await db
    .update(wallets)
    .set({
      balance: amount,
      initial_balance: amount,
      updated_at: now,
    })
    .where(eq(wallets.id, id));
}

export async function getAllTransactions(limit = 50): Promise<
  {
    id: string;
    provider: string;
    model: string;
    cost: number;
    input_tokens: number | null;
    output_tokens: number | null;
    session_id: string | null;
    created_at: string;
  }[]
> {
  const db = getDb();

  return await db
    .select()
    .from(transactions)
    .orderBy(desc(transactions.created_at))
    .limit(limit);
}

export async function walletExists(provider: string): Promise<boolean> {
  const wallet = await getWallet(provider);
  return wallet !== null;
}

export async function getSpendByPeriod(): Promise<{ today: number; month: number }> {
  const db = getDb();
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [todayRow] = await db
    .select({ total: sql<number>`COALESCE(SUM(${transactions.cost}), 0)` })
    .from(transactions)
    .where(gte(transactions.created_at, todayStart));

  const [monthRow] = await db
    .select({ total: sql<number>`COALESCE(SUM(${transactions.cost}), 0)` })
    .from(transactions)
    .where(gte(transactions.created_at, monthStart));

  return {
    today: todayRow?.total ?? 0,
    month: monthRow?.total ?? 0,
  };
}
