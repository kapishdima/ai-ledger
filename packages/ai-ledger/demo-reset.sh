#!/usr/bin/env bash
# demo-reset.sh — wipe all ai-ledger state for a clean demo start.
# Usage: ./demo-reset.sh
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
bun "$SCRIPT_DIR/demo/reset.ts"
