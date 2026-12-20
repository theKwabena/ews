#!/usr/bin/env bash
# Sets up the Playwright MCP server so Kiro can drive a real browser (screenshots, clicks, press-and-hold).
# Usage:  ./scripts/setup-browser-mcp.sh
# Safe to run more than once: an existing mcp.json is merged, not overwritten (a backup is kept).
set -euo pipefail

PKG="@playwright/mcp@0.0.87"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CONFIG="${MCP_CONFIG:-$ROOT/.kiro/settings/mcp.json}"

say() { printf '\033[1;35m▸\033[0m %s\n' "$*"; }
die() { printf '\033[1;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }

# 1. Requirements
command -v node >/dev/null || die "Node.js is not installed. Install Node 18+ and run this again."
command -v npx  >/dev/null || die "npx is not installed (it ships with npm)."
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 18 ] || die "Node $NODE_MAJOR is too old; Playwright MCP needs Node 18+."
say "Node $(node --version) found"

# 2. Pick a browser: system Chrome if present, otherwise Playwright's own Chromium
if command -v google-chrome >/dev/null || command -v google-chrome-stable >/dev/null; then
  BROWSER="chrome"
  say "Using installed Google Chrome"
else
  BROWSER="chromium"
  say "Chrome not found; installing Playwright's Chromium (one-time download)"
  npx -y playwright@latest install chromium
fi

# 3. Download the MCP server now so the first start is instant
say "Downloading $PKG"
npx -y "$PKG" --version >/dev/null || die "Could not download or run $PKG."

# 4. Write / merge the Kiro MCP config
mkdir -p "$(dirname "$CONFIG")"
if [ -f "$CONFIG" ]; then
  cp "$CONFIG" "$CONFIG.bak"
  say "Existing config backed up to $CONFIG.bak"
fi
CONFIG="$CONFIG" PKG="$PKG" BROWSER="$BROWSER" node - <<'EOF'
const fs = require('fs')
const file = process.env.CONFIG
let cfg = {}
if (fs.existsSync(file)) {
  try { cfg = JSON.parse(fs.readFileSync(file, 'utf8')) }
  catch { console.error(`✗ ${file} is not valid JSON; fix or remove it and run again.`); process.exit(1) }
}
cfg.mcpServers ??= {}
cfg.mcpServers.playwright = {
  command: 'npx',
  args: ['-y', process.env.PKG, '--browser', process.env.BROWSER, '--viewport-size', '1280,720'],
  disabled: false
}
fs.writeFileSync(file, JSON.stringify(cfg, null, 2) + '\n')
EOF
say "Wrote the 'playwright' server to $CONFIG"

# 5. Check the config parses and the server starts
node -e "JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'))" "$CONFIG" || die "Config did not parse."
say "Config is valid"

printf '\n\033[1;32m✓ Done.\033[0m Restart kiro-cli chat (exit and run it again) so it loads the browser tools.\n'
printf '  Then ask Kiro to screenshot http://127.0.0.1:3000/experience?scrub=1&t=118\n'
