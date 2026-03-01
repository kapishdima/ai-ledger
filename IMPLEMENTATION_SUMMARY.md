# AI Ledger - Реализация MVP

## Детали реализации

### Структура пакета
```
packages/ai-ledger/
├── package.json              # Зависимости и скрипты
├── tsconfig.json             # TypeScript конфигурация
├── drizzle.config.ts         # Drizzle ORM конфигурация
├── index.ts                  # Точка входа плагина
├── lib/
│   ├── db.ts                 # Drizzle schema и CRUD функции
│   ├── providers.ts          # Обнаружение провайдеров
│   └── format.ts             # Форматирование вывода
└── README.md                 # Документация
```

### Функциональность

#### Команды
1. **/ledger_init** - Обнаруживает настроенные провайдеры
2. **/ledger_balance** - Показывает балансы всех провайдеров
3. **/ledger_set** - Устанавливает начальный баланс
4. **/ledger_add** - Добавляет средства к балансу

#### Автоматическое отслеживание
- Хук `chat.message` отслеживает все AI-запросы
- Автоматически списывает стоимость с баланса
- Сохраняет транзакции в БД
- Логирует транзакции через `app.log()`

#### База данных
- **Путь**: `~/.config/opencode/ai-ledger/wallet.db`
- **Таблицы**: wallets, transactions
- **Хранение**: SQLite + Drizzle ORM

### Технические детали

#### Supported Providers
- OpenAI (OPENAI_API_KEY)
- Anthropic (ANTHROPIC_API_KEY)
- Kimi/Moonshot (MOONSHOT_API_KEY)
- MiniMax (MINIMAX_API_KEY)

#### Валюта
- Все балансы в USD
- 2 знака после запятой

#### Безопасность
- Баланс не может уйти в минус
- Автоматическое создание кошелька при первом popолнении

### Настройка разработки

```bash
cd packages/ai-ledger
bun install
bun run check-types  # Проверка типов
bun run build          # Сборка
```

### Тестирование

#### Ручное тестирование
1. Установите API ключи в environment variables
2. Запустите `/ledger_init` для обнаружения провайдеров
3. Установите балансы: `/ledger_set openai 50.00`
4. Проверьте балансы: `/ledger_balance`
5. Сделайте AI-запрос, чтобы увидеть автоматическое списание

#### Проверка БД
```bash
sqlite3 ~/.config/opencode/ai-ledger/wallet.db "SELECT * FROM wallets;"
sqlite3 ~/.config/opencode/ai-ledger/wallet.db "SELECT * FROM transactions;"
```

### Известные проблемы

1. **TypeScript ошибки**: Некоторые типы Drizzle ORM требуют дополнительной настройки
2. **app.log API**: Нужно убедиться в правильном формате логов
3. **Версии зависимостей**: Некоторые типы могут отличаться между версиями `@opencode-ai/plugin`

### TODO для production

- [ ] Исправить оставшиеся TypeScript ошибки
- [ ] Добавить unit тесты
- [ ] Добавить интеграционные тесты с mock данными
- [ ] Добавить обработку ошибок сети
- [ ] Добавить валидацию входных данных
- [ ] Добавить документацию API
- [ ] Оптимизировать производительность для больших объемов данных

### Файлы

- `packages/ai-ledger/index.ts` (223 строки) - Основная логика плагина
- `packages/ai-ledger/lib/db.ts` (175 строк) - Работа с БД
- `packages/ai-ledger/lib/providers.ts` (21 строка) - Обнаружение провайдеров
- `packages/ai-ledger/lib/format.ts` (103 строки) - Форматирование вывода
- `packages/ai-ledger/README.md` - Документация

**Итого**: 6 файлов, ~600 строк кода
