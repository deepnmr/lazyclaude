import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { spawnSync } from "node:child_process"
import { describe, it } from "node:test"

const root = new URL("..", import.meta.url).pathname
const packageJsonPath = join(root, "package.json")
const packageLockPath = join(root, "package-lock.json")
const publishWorkflowPath = join(root, ".github", "workflows", "npm-publish.yml")
const binPath = join(root, "bin", "lazyclaude-ai.js")
const releaseVersion = "0.1.0"

describe("lazyclaude-ai npm package", () => {
  it("maps the package name and bin to lazyclaude-ai", () => {
    // given
    assert.equal(existsSync(packageJsonPath), true, "root package.json must exist")

    // when
    const manifest = JSON.parse(readFileSync(packageJsonPath, "utf8"))

    // then
    assert.equal(manifest.name, "lazyclaude-ai")
    assert.equal(manifest.version, releaseVersion)
    assert.equal(manifest.bin?.["lazyclaude-ai"], "bin/lazyclaude-ai.js")
    assert.equal(manifest.private, undefined)
  })

  it("keeps publish metadata aligned with the release version", () => {
    // given
    assert.equal(existsSync(packageJsonPath), true, "root package.json must exist")
    assert.equal(existsSync(packageLockPath), true, "package-lock.json must exist")
    assert.equal(existsSync(publishWorkflowPath), true, "npm publish workflow must exist")

    // when
    const manifest = JSON.parse(readFileSync(packageJsonPath, "utf8"))
    const lockfile = JSON.parse(readFileSync(packageLockPath, "utf8"))
    const publishWorkflow = readFileSync(publishWorkflowPath, "utf8")

    // then
    assert.equal(manifest.version, releaseVersion)
    assert.equal(lockfile.version, releaseVersion)
    assert.equal(lockfile.packages?.[""]?.version, releaseVersion)
    assert.match(publishWorkflow, new RegExp(`default: "${releaseVersion}"`))
  })

  it("dry-runs install through the Claude Code plugin marketplace", () => {
    // given
    assert.equal(existsSync(binPath), true, "lazyclaude-ai bin must exist")

    // when
    const result = spawnSync(process.execPath, [binPath, "--dry-run", "install"], {
      cwd: root,
      encoding: "utf8",
    })

    // then
    assert.equal(result.status, 0, result.stderr)
    assert.deepEqual(result.stdout.trim().split("\n"), [
      "claude plugin marketplace add deepnmr/lazyclaude",
      "claude plugin install omo@sisyphuslabs",
    ])
  })

  it("dry-runs uninstall through the Claude Code plugin marketplace", () => {
    // when
    const result = spawnSync(process.execPath, [binPath, "--dry-run", "uninstall"], {
      cwd: root,
      encoding: "utf8",
    })

    // then
    assert.equal(result.status, 0, result.stderr)
    assert.deepEqual(result.stdout.trim().split("\n"), [
      "claude plugin uninstall omo@sisyphuslabs",
      "claude plugin marketplace remove sisyphuslabs",
    ])
  })

  it("dry-runs doctor as read-only Claude Code state checks", () => {
    // when
    const result = spawnSync(process.execPath, [binPath, "--dry-run", "doctor"], {
      cwd: root,
      encoding: "utf8",
    })

    // then
    assert.equal(result.status, 0, result.stderr)
    assert.deepEqual(result.stdout.trim().split("\n"), [
      "claude --version",
      "claude plugin marketplace list",
      "claude plugin list",
    ])
  })

  it("forwards unknown commands to claude plugin", () => {
    // when
    const result = spawnSync(process.execPath, [binPath, "--dry-run", "update", "omo"], {
      cwd: root,
      encoding: "utf8",
    })

    // then
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout.trim(), "claude plugin update omo")
  })
})
