import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { describe, it } from "node:test"

const root = new URL("..", import.meta.url).pathname
const marketplacePath = join(root, ".claude-plugin", "marketplace.json")
const pluginRoot = join(root, "plugins", "omo")
const pluginManifestPath = join(pluginRoot, ".claude-plugin", "plugin.json")

describe("Claude Code plugin manifests", () => {
  it("declares the omo plugin in the marketplace", () => {
    // given
    assert.equal(existsSync(marketplacePath), true, "marketplace.json must exist")

    // when
    const marketplace = JSON.parse(readFileSync(marketplacePath, "utf8"))

    // then
    assert.equal(marketplace.name, "sisyphuslabs")
    assert.equal(typeof marketplace.owner?.name, "string")
    const omo = marketplace.plugins.find((plugin) => plugin.name === "omo")
    assert.notEqual(omo, undefined, "omo plugin must be listed")
    assert.equal(omo.source, "./plugins/omo")
    assert.equal(existsSync(join(root, omo.source)), true, "plugin source dir must exist")
  })

  it("ships a valid plugin manifest", () => {
    // given
    assert.equal(existsSync(pluginManifestPath), true, "plugin.json must exist")

    // when
    const manifest = JSON.parse(readFileSync(pluginManifestPath, "utf8"))

    // then
    assert.equal(manifest.name, "omo")
    assert.match(manifest.version, /^\d+\.\d+\.\d+$/)
    assert.equal(typeof manifest.description, "string")
  })

  it("gives every skill a SKILL.md whose frontmatter name matches its directory", () => {
    // given
    const skillsDir = join(pluginRoot, "skills")
    const skillNames = readdirSync(skillsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
    assert.equal(skillNames.length > 0, true, "plugin must ship skills")

    for (const skill of skillNames) {
      // when
      const skillPath = join(skillsDir, skill, "SKILL.md")
      assert.equal(existsSync(skillPath), true, `${skill}/SKILL.md must exist`)
      const text = readFileSync(skillPath, "utf8")
      const frontmatter = text.match(/^---\n([\s\S]*?)\n---/)

      // then
      assert.notEqual(frontmatter, null, `${skill}/SKILL.md must have frontmatter`)
      assert.match(frontmatter[1], new RegExp(`^name:\\s*"?${skill}"?\\s*$`, "m"))
      assert.match(frontmatter[1], /^description:/m)
    }
  })

  it("defines every agent role the skills delegate to", () => {
    // given
    const agentsDir = join(pluginRoot, "agents")
    const agentNames = readdirSync(agentsDir)
      .filter((file) => file.endsWith(".md"))
      .map((file) => file.replace(/\.md$/, ""))

    // then
    for (const required of [
      "explorer",
      "librarian",
      "plan",
      "oracle",
      "momus",
      "metis",
      "lazyclaude-gate-reviewer",
      "lazyclaude-clone-fidelity-reviewer",
    ]) {
      assert.equal(agentNames.includes(required), true, `agents/${required}.md must exist`)
    }

    for (const agent of agentNames) {
      const text = readFileSync(join(agentsDir, `${agent}.md`), "utf8")
      const frontmatter = text.match(/^---\n([\s\S]*?)\n---/)
      assert.notEqual(frontmatter, null, `agents/${agent}.md must have frontmatter`)
      assert.match(frontmatter[1], new RegExp(`^name:\\s*${agent}\\s*$`, "m"))
      assert.match(frontmatter[1], /^description:/m)
    }
  })

  it("ships the command pillars", () => {
    // given
    const commandsDir = join(pluginRoot, "commands")

    // then
    for (const command of ["ulw-plan", "start-work", "ulw-loop", "init-deep"]) {
      assert.equal(
        existsSync(join(commandsDir, `${command}.md`)),
        true,
        `commands/${command}.md must exist`,
      )
    }
  })
})
