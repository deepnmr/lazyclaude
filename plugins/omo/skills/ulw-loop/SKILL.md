---
name: ulw-loop
description: Goal-like loop that uses ultrawork mode to decompose work into systematic, evidence-bound steps.
metadata:
  short-description: Goal-like ultrawork loop for systematic decomposition
---

# ulw-loop

Use this skill when the user asks for `ulw-loop`, `ulw`, durable goal execution, evidence-led work, manual QA, or checkpointed long-running delivery.

This skill is intentionally compact. The full workflow lives in `references/full-workflow.md`. Read only the sections needed for the current phase, then execute them exactly.

## Required First Steps

1. Open `references/full-workflow.md`.
2. Read through **State protocol**, **Bootstrap** (including its tier triage), **Execution Loop**, the **Manual-QA channels** table, and the **Stop Rules** before initializing state or recording evidence.
3. If the task has code edits, tests, QA, or commit work, follow the full workflow's delegation and evidence rules. Tests alone never prove done.

## Non-Negotiables

- Keep all durable state in the files under `.omo/ulw-loop/` (`state.json`, `ledger.md`, `evidence/`); read and write them yourself. There is no companion CLI and no goal tools — these files ARE the source of truth.
- `state.json` is the single source of truth for the active goal. Before starting new work, check it: resume if its aggregate objective matches and is still `active`; archive it first before starting an UNRELATED objective. Never open a second active goal for the same objective.
- After any compaction or context loss, re-read `brief.md` + `state.json` + `ledger.md` FIRST, then resume; never re-plan from scratch or repeat completed work.
- If `state.json` shows the aggregate is already complete and the new work is unrelated, archive it to `.omo/ulw-loop/archive/` and initialize fresh state. Overwrite completed evidence only when deliberately re-doing the same objective.
- Every success criterion needs observable evidence from a real surface: a channel (terminal/TUI via the xterm.js web terminal, HTTP, browser, computer-use) or, for CLI- or data-shaped criteria, an auxiliary surface (CLI stdout, DB diff, parsed config dump).
- Evidence is bound to the tree it was captured at (`git rev-parse --short "HEAD^{tree}"`); it goes stale only when tracked content changes — a rebase or amend that keeps the tree identical keeps it valid. When the tree differs, re-run at the current HEAD and re-record, never relabel or regenerate. Record (append a ledger block + update the criterion `status` in `state.json`) only after cleanup receipts exist.
- Delegate code edits, test writes, fixes, and QA execution to right-sized subagents spawned with the `Task` tool when the workflow requires it.
- Every `Task` `prompt` starts with `TASK:`, then names `DELIVERABLE`, `SCOPE`, and `VERIFY`; put the role instructions in the chosen `subagent_type` plus the `prompt`. Prompts are always fully self-contained — subagents start with fresh context and share no history.
- Plan and reviewer agents may run for a long time; spawn them in the background, keep doing independent root work, and let the completion notice pull you back. For a long external task, poll with a short `TaskOutput` read; never sit in one long blocking wait.
- For work likely to exceed one wait cycle, require the child to send `WORKING: <task> - <current phase>` before long reading, testing, or review passes, and `BLOCKED: <reason>` only when it cannot progress.
- Track spawned agent names locally. A `TaskOutput` read is a progress signal, not proof of completion. A quiet read only means no new output arrived. Treat a running child as alive.
- While children run, surface the active subagent count, agent names, and latest `WORKING:` phase.
- Fallback only when the child finished without the deliverable, returned an ack only, explicitly `BLOCKED:`, or is no longer running. Then record inconclusive and respawn a smaller, fully self-contained `Task` with the missing deliverable.
- Use the `git-master` skill for git-tracked edits: inspect recent and touched-path commit history, then commit each verified work unit atomically in the repository's observed language, scope, and message style with only that unit's files staged.

## Delegation Quick Reference

Spawn workers with `Task(subagent_type="<role>", description="<3-5 words>", prompt="TASK: ... DELIVERABLE: ... SCOPE: ... VERIFY: ...")`. Match the task shape to an available role:

| Workflow intent | subagent_type |
| --- | --- |
| Plan a HEAVY goal (waves, dependency matrix) | `metis` |
| Read-only codebase search | `explorer` |
| External library / docs research | `librarian` |
| Deep debugging / race / perf / subtle reasoning | `oracle` |
| Implementation or QA execution worker | `general-purpose` |
| Adversarial code / QA review of a diff | `momus` |
| Final gate review | `lazyclaude-gate-reviewer` |
| Wait for a long background result | `TaskOutput(...)` |
| Clean up a finished worker | `TaskStop(...)` |

When a task should apply a specific skill (e.g. `git-master`, `visual-qa`, `ulw-research`), name that skill in the worker's `prompt` and tell it to load it.
