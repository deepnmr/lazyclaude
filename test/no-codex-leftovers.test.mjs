import { execFileSync } from "node:child_process"
import { readFileSync, statSync } from "node:fs"
import test from "node:test"
import assert from "node:assert/strict"

const BANNED_TOKENS = [
  "lazycodex",
  "spawn_agent",
  "multi_agent_v1",
  "multi_agent_v2",
  "fork_context",
  "fork_turns",
  "~/.codex",
  "CODEX_HOME",
]

// Files that intentionally keep upstream/factual Codex references.
const IGNORED_SUFFIXES = ["ATTRIBUTION.md", "programming/references/go/backend-stack.md"]

// README credits the upstream Codex edition by name on purpose.
const TOKEN_ALLOWLIST = new Map([["README.md", new Set(["lazycodex"])]])

function trackedFiles() {
  return execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8",
  })
    .split("\n")
    .filter((file) => file.length > 0)
    .filter((file) => !IGNORED_SUFFIXES.some((suffix) => file.endsWith(suffix)))
    .filter((file) => !file.startsWith("test/"))
}

function isBinary(buffer) {
  return buffer.includes(0)
}

test("tracked files carry no Codex-era tokens from the upstream port", () => {
  const offenders = []

  for (const file of trackedFiles()) {
    const stat = statSync(file, { throwIfNoEntry: false })
    if (!stat?.isFile()) continue

    const buffer = readFileSync(file)
    if (isBinary(buffer)) continue

    // Links back to the upstream Codex edition are intentional.
    const text = buffer
      .toString("utf8")
      .toLowerCase()
      .replaceAll("github.com/code-yeongyu/lazycodex", "")
    const allowed = TOKEN_ALLOWLIST.get(file)
    for (const token of BANNED_TOKENS) {
      if (allowed?.has(token)) continue
      if (text.includes(token.toLowerCase())) offenders.push(`${file}: ${token}`)
    }
  }

  assert.deepEqual(offenders, [], `Codex-era leftovers: ${offenders.join(", ")}`)
})
