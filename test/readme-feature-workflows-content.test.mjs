import { readFileSync } from "node:fs"
import test from "node:test"
import assert from "node:assert/strict"

const README = readFileSync("README.md", "utf8")
const HANGUL_PATTERN = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/u

test("README documents built-in LazyClaude workflows without Hangul", () => {
  const requiredSnippets = [
    "Use the built-in workflows",
    "/omo:init-deep",
    "project memory",
    "/omo:ulw-plan",
    "/omo:start-work",
    "/omo:ulw-loop",
    "review-work",
    "remove-ai-slops",
    "subagent_type",
    "lazyclaude-ai doctor",
    "lazyclaude-ai uninstall",
    "claude plugin marketplace add",
  ]

  for (const snippet of requiredSnippets) {
    assert.match(README, new RegExp(snippet.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
  }

  assert.doesNotMatch(README, HANGUL_PATTERN)
})
