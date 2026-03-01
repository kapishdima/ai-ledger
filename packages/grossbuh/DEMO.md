# grossbuh demo recording guide

Full script for the intro video. Each section is one terminal "scene".
Commands are intentionally short — copy-paste one line at a time.

---

## Before you start

**Prerequisites:**
- OpenCode installed and configured with at least one provider key (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, …)
- `bun` available in `PATH`
- A terminal with a clean dark theme (font size ≥ 16 for readability)

**Recommended terminal size:** 120 × 35

---

## Scene 0 — Reset to clean state

```bash
cd packages/grossbuh
./demo-reset.sh
```

Expected output:
```
Resetting grossbuh demo state...

  ✓ wallet.db removed
  ✓ Plugin removed from opencode.json

Done! Ready to record.
```

> Hit record **after** this step.

---

## Scene 1 — Install

> Pause for 2 s, then type slowly.

```bash
npm install -g grossbuh
```

Expected: package installs, `grossbuh` binary available globally.

> If recording locally without publishing, link instead:
> ```bash
> bun link          # inside packages/grossbuh
> bun link grossbuh --global
> ```

---

## Scene 2 — Setup (the magic moment)

```bash
grossbuh setup
```

Expected output (with spinner):
```
◆ grossbuh setup
●  Detecting AI providers…
✓  Found 2 provider(s): anthropic, openai
●  Creating wallets…
✓  Wallets ready
●  Registering plugin in opencode.json…
✓  Plugin registered in opencode.json
ℹ  Set initial balances with: grossbuh set <provider> <amount>
◆  Setup complete!
```

---

## Scene 3 — Set initial balances

```bash
grossbuh set anthropic 20
grossbuh set openai 10
```

Expected:
```
Anthropic: balance set to $20.00
OpenAI: balance set to $10.00
```

---

## Scene 4 — Check starting balance

```bash
grossbuh balance
```

Expected (full wallets, empty progress bars):
```
┌───────────┬─────────┬───────┬──────────────────────┐
│ Provider  │ Balance │ Spent │ Progress             │
├───────────┼─────────┼───────┼──────────────────────┤
│ Anthropic │  $20.00 │ $0.00 │ ░░░░░░░░░░░░░░░░░░░░ │
│ OpenAI    │  $10.00 │ $0.00 │ ░░░░░░░░░░░░░░░░░░░░ │
└───────────┴─────────┴───────┴──────────────────────┘
```

---

## Scene 5 — First AI request in OpenCode

Switch to the OpenCode window, type any prompt, e.g.:

```
Explain the concept of a merkle tree in 2 sentences.
```

After the response completes, the **OpenCode log panel** (bottom) shows:

```
[grossbuh] anthropic (claude-sonnet-4-6): -$0.0234 | balance: $19.98
```

> Point the camera at the log panel for 3 s.

---

## Scene 6 — Seed more activity (skip if doing live)

To simulate several past requests without waiting for real AI calls:

```bash
bun demo/seed.ts
```

Expected:
```
Seeded demo data:

  Anthropic     initial $20.00  spent $0.2082  remaining $19.7918
  OpenAI        initial $10.00  spent $0.0456  remaining $9.9544

  6 transactions total

Run: bun dist/cli.js balance
```

---

## Scene 7 — Balance after spending

```bash
grossbuh balance
```

Expected (partially filled progress bars):
```
┌───────────┬─────────┬────────┬──────────────────────┐
│ Provider  │ Balance │ Spent  │ Progress             │
├───────────┼─────────┼────────┼──────────────────────┤
│ Anthropic │  $19.79 │  $0.21 │ ░░░░░░░░░░░░░░░░░░░░ │
│ OpenAI    │   $9.95 │  $0.05 │ ░░░░░░░░░░░░░░░░░░░░ │
└───────────┴─────────┴────────┴──────────────────────┘
```

---

## Scene 8 — Transaction history

```bash
grossbuh history
```

Expected — table with Date, Provider, Model, Cost, Tokens In, Tokens Out.

---

## Scene 9 — Top up a wallet

```bash
grossbuh add anthropic 10
```

Expected:
```
Anthropic: $10.00 added → $29.79
```

```bash
grossbuh balance
```

Shows the refreshed balance. End recording here.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `grossbuh: command not found` | Run `bun link` in the package dir, then `bun link grossbuh --global` |
| `wallet.db` still has data | Run `./demo-reset.sh` again |
| OpenCode log doesn't show grossbuh line | Check `~/.config/opencode/opencode.json` has `"grossbuh"` in `plugin` array; restart OpenCode |
| `No wallets configured` in balance | Run `grossbuh setup` then `grossbuh set <provider> <amount>` |
