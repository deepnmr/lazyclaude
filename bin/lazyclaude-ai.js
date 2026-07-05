#!/usr/bin/env node

import { spawnSync } from "node:child_process"

const MARKETPLACE_REPO = "deepnmr/lazyclaude"
const MARKETPLACE_NAME = "sisyphuslabs"
const PLUGIN_SPEC = `omo@${MARKETPLACE_NAME}`

const args = process.argv.slice(2)
const dryRun = args[0] === "--dry-run"
const forwardedArgs = dryRun ? args.slice(1) : args
const command = forwardedArgs[0]

function commandPlans() {
  switch (command) {
    case "install":
      return [
        ["claude", "plugin", "marketplace", "add", MARKETPLACE_REPO],
        ["claude", "plugin", "install", PLUGIN_SPEC, ...forwardedArgs.slice(1)],
      ]
    case "uninstall":
      return [
        ["claude", "plugin", "uninstall", PLUGIN_SPEC],
        ["claude", "plugin", "marketplace", "remove", MARKETPLACE_NAME],
      ]
    case "doctor":
      return [
        ["claude", "--version"],
        ["claude", "plugin", "marketplace", "list"],
        ["claude", "plugin", "list"],
      ]
    case undefined:
    case "help":
    case "--help":
    case "-h":
      return null
    default:
      return [["claude", "plugin", ...forwardedArgs]]
  }
}

const plans = commandPlans()

if (plans === null) {
  console.log(`lazyclaude-ai — Claude Code install alias for the LazyClaude plugin marketplace

Usage:
  npx lazyclaude-ai install      Add the ${MARKETPLACE_NAME} marketplace and install ${PLUGIN_SPEC}
  npx lazyclaude-ai uninstall    Remove ${PLUGIN_SPEC} and the ${MARKETPLACE_NAME} marketplace
  npx lazyclaude-ai doctor       Print Claude Code, marketplace, and plugin state
  npx lazyclaude-ai <args...>    Forward anything else to \`claude plugin <args...>\`

Flags:
  --dry-run                      Print the commands without running them`)
  process.exit(0)
}

if (dryRun) {
  for (const plan of plans) console.log(plan.join(" "))
  process.exit(0)
}

for (const [bin, ...rest] of plans) {
  const result = spawnSync(bin, rest, { stdio: "inherit" })

  if (result.error) {
    console.error(
      result.error.code === "ENOENT"
        ? `${bin}: command not found. Install Claude Code first: https://claude.com/claude-code`
        : result.error.message,
    )
    process.exit(1)
  }

  if (result.status !== 0) process.exit(result.status ?? 1)
}

process.exit(0)
