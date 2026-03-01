# OpenCode Plugin — AI Wallet

## Контекст

OpenCode плагин для отслеживания балансов и расходов по AI-провайдерам прямо в чате.

**Итерация 1 (MVP):** всё хранится локально (SQLite).
**Итерация 2:** опциональный логин через сайт → синхронизация с удалённой БД, платные фичи (история, аналитика).

---

## Пользовательский Flow

```
1. УСТАНОВКА
   Добавить в ~/.config/opencode/opencode.json:
   { "plugin": ["opencode-ai-wallet"] }
   → OpenCode сам скачивает через Bun при следующем запуске

2. ПЕРВЫЙ ЗАПУСК — /wallet_init
   - Плагин определяет подключённые провайдеры через process.env:
     OPENAI_API_KEY    → openai
     ANTHROPIC_API_KEY → anthropic
     MOONSHOT_API_KEY  → kimi
     MINIMAX_API_KEY   → minimax
   - Возвращает инструкции для установки баланса каждого провайдера
   - Это делается один раз

3. УСТАНОВКА НАЧАЛЬНОГО БАЛАНСА
   /wallet_set openai 45.20
   /wallet_set anthropic 20.00
   /wallet_set kimi 500 CNY

4. АВТОМАТИЧЕСКАЯ РАБОТА
   → Каждый запрос через OpenCode:
     хук message.updated → cost списывается → баланс обновляется в БД

5. ПРОСМОТР БАЛАНСОВ — /balance
   ┌──────────────┬──────────────────────────────┬───────────┐
   │ Provider     │ Balance                      │ Spent     │
   ├──────────────┼──────────────────────────────┼───────────┤
   │ OpenAI       │ ████████████░░░░░░░░  $42.86 │ -$2.34    │
   │ Anthropic    │ ██████████████████░░  $18.80 │ -$1.20    │
   │ Kimi         │ ████████████████████  ¥487.6 │ -¥12.4    │
   │ MiniMax      │ ██████████░░░░░░░░░░  ¥97.30 │ -¥2.70    │
   └──────────────┴──────────────────────────────┴───────────┘

6. ПОПОЛНЕНИЕ СЧЁТА — /wallet_add
   /wallet_add openai 20
   → OpenAI: $42.86 + $20.00 = $62.86
```

---

## Зависимости

```json
{
  "dependencies": {
    "@opencode-ai/plugin": "latest",
    "drizzle-orm": "^0.38"
  },
  "devDependencies": {
    "drizzle-kit": "^0.30",
    "bun-types": "latest"
  }
}
```

- **Drizzle ORM** + `bun:sqlite` (встроен в Bun) — нативная поддержка, без адаптеров, 7.4kb
- **TUI — без внешних зависимостей**: чистый Unicode (OpenCode может стрипать ANSI в chat output)
  - Таблицы: `┌─┬─┐│├─┤└─┘`
  - Прогресс-бары: `█░`
  - Уведомления: `ctx.client.app.log()` после каждого запроса

---

## Структура проекта

```
opencode-ai-wallet/
├── package.json
├── tsconfig.json
├── drizzle.config.ts
├── index.ts              ← точка входа плагина
└── lib/
    ├── db.ts             ← Drizzle schema + queries (bun:sqlite)
    ├── providers.ts      ← detectProviders() через process.env
    └── format.ts         ← Unicode таблицы и прогресс-бары
```

**Локальные данные:** `~/.config/opencode/ai-wallet/wallet.db`

---

## Схема БД (SQLite)

Спроектирована под будущий remote sync:

```typescript
// wallets — кошельки провайдеров
const wallets = sqliteTable('wallets', {
  id:             text('id').primaryKey(),        // 'openai', 'anthropic', 'kimi', 'minimax'
  name:           text('name').notNull(),
  balance:        real('balance').notNull().default(0),
  initialBalance: real('initial_balance').notNull().default(0),
  currency:       text('currency').notNull().default('USD'),
  updatedAt:      text('updated_at').notNull(),
  createdAt:      text('created_at').notNull(),
})

// transactions — каждый запрос через OpenCode
const transactions = sqliteTable('transactions', {
  id:           text('id').primaryKey(),          // UUID, для remote sync
  provider:     text('provider').notNull(),
  model:        text('model').notNull(),
  cost:         real('cost').notNull(),
  inputTokens:  integer('input_tokens'),
  outputTokens: integer('output_tokens'),
  sessionId:    text('session_id'),
  createdAt:    text('created_at').notNull(),
  synced:       integer('synced').default(0),     // 0/1, для будущей синхронизации
})
```

---

## Инструменты плагина

| Команда | Описание |
|---------|----------|
| `/wallet_init` | Первый запуск: определяет провайдеры, инструктирует по настройке |
| `/balance` | Таблица текущих балансов всех кошельков |
| `/wallet_set <provider> <amount> [currency]` | Установить точный баланс (первый раз или ресинхронизация) |
| `/wallet_add <provider> <amount>` | Пополнить кошелёк |
| `/spending [today\|week\|month]` | История расходов по провайдерам и моделям |

---

## Хук `message.updated`

```typescript
"message.updated": async (event) => {
  if (event.role !== "assistant" || !event.cost) return

  // 1. Записать транзакцию
  db.insertTransaction({
    id: crypto.randomUUID(),
    provider: event.provider,
    model: event.model,
    cost: event.cost,
    inputTokens: event.tokens?.input,
    outputTokens: event.tokens?.output,
    sessionId: event.sessionId,
    createdAt: new Date().toISOString(),
  })

  // 2. Вычесть из баланса
  const newBalance = db.deductBalance(event.provider, event.cost)

  // 3. Уведомление в OpenCode
  ctx.client.app.log({
    level: "info",
    message: `${event.provider}: -$${event.cost.toFixed(4)} | balance: $${newBalance.toFixed(2)}`
  })
}
```

---

## Определение провайдеров (`lib/providers.ts`)

```typescript
const PROVIDER_ENV = {
  openai:    { envVar: 'OPENAI_API_KEY',    name: 'OpenAI',    currency: 'USD' },
  anthropic: { envVar: 'ANTHROPIC_API_KEY', name: 'Anthropic', currency: 'USD' },
  kimi:      { envVar: 'MOONSHOT_API_KEY',  name: 'Kimi',      currency: 'CNY' },
  minimax:   { envVar: 'MINIMAX_API_KEY',   name: 'MiniMax',   currency: 'CNY' },
}

export function detectProviders(): string[] {
  return Object.entries(PROVIDER_ENV)
    .filter(([_, { envVar }]) => !!process.env[envVar])
    .map(([id]) => id)
}
```

---

## Задачи реализации

- [ ] **Task 1**: Инициализация проекта (package.json, tsconfig.json, drizzle.config.ts)
- [ ] **Task 2**: `lib/db.ts` — Drizzle schema + CRUD функции
- [ ] **Task 3**: `lib/providers.ts` — detectProviders()
- [ ] **Task 4**: `lib/format.ts` — Unicode таблицы, прогресс-бары
- [ ] **Task 5**: `index.ts` — хук message.updated + 5 инструментов
- [ ] **Task 6**: Публикация на npm + README

---

## Для Итерации 2 (remote sync + auth)

- `synced` поле в `transactions` — флаг синхронизации
- UUID `id` в transactions — готово для remote DB
- Опциональный логин через сайт (OAuth/email)
- Если залогинен → sync в облако, если нет → всё локально
- Платные фичи: история изменений балансов, аналитика расходов

---

## Верификация

```bash
cd opencode-ai-wallet && bun install

# Локальное тестирование
npm link
# Добавить в ~/.config/opencode/opencode.json:
# { "plugin": ["opencode-ai-wallet"] }

# В OpenCode:
/wallet_init
/wallet_set openai 45.20
/wallet_set anthropic 20.00
/balance

# После нескольких запросов:
/balance        ← баланс уменьшился
/spending today ← расходы за сегодня

# Проверить БД напрямую:
sqlite3 ~/.config/opencode/ai-wallet/wallet.db "SELECT * FROM transactions;"
```
