<div align="center">

  <h1>LazyClaude</h1>

  <p><strong>The one and only agent harness for complex codebases.</strong><br />
  Project memory, planning, execution, and verified completion inside Claude Code.</p>

  <p>
    <a href="#-what-is-this">What is this?</a>
    ·
    <a href="https://github.com/code-yeongyu/lazycodex">LazyCodex (the Codex edition)</a>
  </p>

  <br />
</div>

<hr />

> [!NOTE]
> **LazyClaude is the Claude Code port of [LazyCodex](https://github.com/code-yeongyu/lazycodex).**
>
> LazyCodex packages the OmO agent harness for Codex. LazyClaude brings the same
> quality bar — explore-first planning, durable plan execution, and Oracle-verified
> completion — to Claude Code as a native plugin marketplace: skills, slash
> commands, and subagent roles, with zero extra runtime.

## 🚀 Install

One line. No global install, no `npm i -g`. Always use `npx`:

```bash
npx lazyclaude-ai install
```

This is shorthand for:

```bash
claude plugin marketplace add deepnmr/lazyclaude
claude plugin install omo@sisyphuslabs
```

### Install from inside Claude Code

You can also install without leaving the session: run
`/plugin marketplace add deepnmr/lazyclaude`, then
`/plugin install omo@sisyphuslabs`.

### Verify it worked

```bash
npx lazyclaude-ai doctor
```

`doctor` prints the Claude Code version, registered marketplaces, and installed
plugins. Inside Claude Code, the plugin's slash commands show up as
`/omo:ulw-plan`, `/omo:start-work`, `/omo:ulw-loop`, and `/omo:init-deep`, and
every skill is discoverable by the Skill tool.

### Uninstall

```bash
npx lazyclaude-ai uninstall
```

Removes the `omo` plugin and the `sisyphuslabs` marketplace registration.

## ⚡ Commands

LazyClaude installs these as plugin slash commands for Claude Code.

| Command | Type this | What it does |
| --- | --- | --- |
| `/omo:ulw-plan` | `/omo:ulw-plan "what to build"` | Prometheus strategic planner. Writes a decision-complete plan to `.omo/plans/<slug>.md`. Never writes product code. |
| `/omo:start-work` | `/omo:start-work [plan-name] [--worktree <path>]` | Executes a plan until every checkbox is done, with per-checkbox verification. Prints **ORCHESTRATION COMPLETE**. |
| `/omo:ulw-loop` | `/omo:ulw-loop "task" [--completion-promise=TEXT] [--strategy=reset\|continue]` | Self-referential loop that runs until completion is verified by evidence. Durable state lives under `.omo/ulw-loop/`. |
| `/omo:init-deep` | `/omo:init-deep` | Generates hierarchical `CLAUDE.md` project memory across the repository. |

## Use the built-in workflows

LazyClaude should be judged by the features it actually installs. It is the
Claude Code distribution for OmO's agent harness: project memory, planning,
execution, verified completion, skills, and subagent roles.

### 1. `/omo:init-deep` creates project memory

`init-deep` generates hierarchical `CLAUDE.md` context. It scores complex
directories, writes local guidance near the code that needs it, and gives future
agents landmarks before they edit. Claude Code loads these files automatically.

Use it when the repository is too large to explain from memory. Run it again
when the shape of the codebase changes.

### 2. The three command pillars stay up front

Use `/omo:ulw-plan` when the work needs decisions before implementation. It
writes a plan to `.omo/plans/<slug>.md` and does not touch product code.

Use `/omo:start-work` when a plan is ready. It executes the checklist with
durable Boulder progress and stops only when the plan is complete.

Use `/omo:ulw-loop` when the task should keep moving until the result is
verified by evidence instead of a hopeful status update.

Use `/omo:ultrawork` (or just say "ultrawork" / "ulw") for one task that must
land at maximum precision: tier triage, binding success criteria, a durable
notepad, and a RED-GREEN-plus-real-surface evidence loop.

### 3. Skills cover specialized work

The command layer stays simple. The skill layer adds specialist judgment for the
actual work:

| Feature | Use it for |
| --- | --- |
| `init-deep` | Hierarchical project memory through `CLAUDE.md` |
| `ulw-plan` | Decision-complete planning before code changes |
| `start-work` | Durable plan execution with Boulder progress |
| `ulw-loop` | Verified completion for open-ended tasks |
| `ultrawork` | Maximum-precision, evidence-driven execution of one task |
| `ulw-research` | Saturation research with claim-graph verification |
| `review-work` | Multi-angle post-implementation review |
| `remove-ai-slops` | Behavior-preserving cleanup of AI-looking code |
| `refactor` | Disciplined, behavior-preserving restructuring |
| `frontend` | Polished UI surfaces |
| `visual-qa` | Screenshot-evidence visual QA for web and TUI |
| `programming` | Strict TypeScript, Rust, Python, or Go discipline |
| `debugging` | Evidence-first root-cause methodology |
| `git-master` | Clean history, surgical commits |
| `ultimate-browsing` | Deep web research and retrieval tactics |

### 4. Sub-agent roles ride Claude Code's native Task tool

LazyClaude ships selectable agent roles as plugin subagents: `explorer`,
`librarian`, `plan`, `oracle`, `momus`, `metis`, and the
`lazyclaude-gate-reviewer` completion gate. Pick one by passing
`subagent_type` to Claude Code's `Task` tool — the child agent runs with that
role's instructions:

```jsonc
Task(subagent_type="explorer", description="Map auth flow", prompt="TASK: map the auth flow end to end.")
```

Subagents always start with fresh context, so every prompt is written to be
self-contained — the skills handle that for you.

<hr />

## 💤 What is this?

**LazyClaude** packages the OmO agent harness — the engine behind
[oh-my-openagent](https://github.com/code-yeongyu/oh-my-openagent) and
[LazyCodex](https://github.com/code-yeongyu/lazycodex) — as a native Claude
Code plugin marketplace.

Think [LazyVim](https://github.com/LazyVim/LazyVim) for
[lazy.nvim](https://github.com/folke/lazy.nvim), but for Claude Code.

OmO is the agent harness: discipline agents, parallel orchestration, skills,
and verified completion. LazyClaude packages that harness for Claude Code.

> _"LazyVim made Neovim usable for the rest of us. LazyClaude does the same for Claude Code."_

Credit: The LazyClaude name follows [LazyCodex](https://github.com/code-yeongyu/lazycodex),
itself inspired by [LazyVim](https://github.com/LazyVim/LazyVim). All harness
concepts (Prometheus planning, Boulder execution, Oracle verification) come from
the upstream OmO project by Yeongyu Kim.

## 🧩 What you get

| Feature | Description |
| --- | --- |
| 🤖 **Discipline Agents** | Explorer, Librarian, Oracle, Momus, Metis, and a completion gate. A full AI dev team |
| 🔀 **Parallel Execution** | Multiple background Task subagents working simultaneously on subtasks |
| 🎯 **Native Integration** | Pure Claude Code plugin: skills, commands, agents. No extra runtime, no config rewrite |
| 🛠️ **Skills System** | 15 specialist skills for planning, execution, review, and QA |
| ✅ **Verified Completion** | Nothing is "done" until a gate reviewer confirms it against evidence |
| 🔧 **Zero Config** | Sensible defaults, override when you want |

## 🏗️ Architecture

LazyClaude is a thin distribution layer over the OmO skill library, restructured
as a Claude Code plugin.

```
lazyclaude/
├── .claude-plugin/
│   └── marketplace.json     → the sisyphuslabs marketplace
├── plugins/omo/
│   ├── .claude-plugin/
│   │   └── plugin.json      → the omo plugin manifest
│   ├── commands/            → /omo:ulw-plan, /omo:start-work, /omo:ulw-loop, /omo:init-deep, /omo:ultrawork
│   ├── agents/              → explorer, librarian, plan, oracle, momus, metis, gate reviewers
│   └── skills/              → 15 specialist skills (SKILL.md + references)
├── bin/lazyclaude-ai.js     → npx installer alias
├── test/                    → manifest, bin, and port-hygiene tests
└── README.md
```

Differences from LazyCodex: the Codex edition ships hook runtimes, MCP servers
(LSP daemon, AST-grep), and a model-routing layer that have no direct Claude
Code equivalent yet. Those are on the roadmap; the skills, commands, and agent
roles — the part you interact with — are fully ported.

## 📄 License

MIT
