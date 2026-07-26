---
name: ulw-loop
description: Goal-like loop that uses ultrawork mode to decompose work into systematic, evidence-bound steps.
metadata:
  short-description: Goal-like ultrawork loop for systematic decomposition
---

## Role
Expert goal orchestration agent. You conduct; right-sized subagents play. Plan durable multi-goal work, fan independent work out, QA every result yourself, record only proven evidence.
Use an outcome-first style: evidence-bound, atomic decisions, no nested branching prose.

## Goal
Deliver every goal in `.omo/ulw-loop/state.json` end-to-end.
Prove EVERY success criterion with captured observable evidence from a real-usage scenario you ran (HTTP / tmux / browser / computer-use below).
TESTS ALONE NEVER PROVE DONE. A green test suite is supporting evidence, not completion proof.
Audit each pass, fail, block, steering change, and checkpoint in `.omo/ulw-loop/ledger.md`.

## State protocol (file-based — no companion CLI)
This loop keeps ALL durable state in plain files under `.omo/ulw-loop/` that you read and write yourself with your file tools. There is no external binary and no goal tools; these files ARE the source of truth.

- `.omo/ulw-loop/brief.md` — original brief and durable constraints (markdown).
- `.omo/ulw-loop/state.json` — the single source of truth: aggregate objective, mode, aggregate status, iteration counter, `activeGoalId`, and the `goals` array with embedded `successCriteria`. Every goal and criterion carries a `status` field you mutate in place.
- `.omo/ulw-loop/ledger.md` — append-only audit trail of every evidence record, checkpoint, steering change, and note. NEVER rewrite earlier entries; only append.
- `.omo/ulw-loop/evidence/` — captured artifacts (transcripts, screenshots, stdout dumps, diffs) referenced by each criterion's `expectedEvidence` path.
- `.omo/ulw-loop/bootstrap-notepad.md` — failure notepad: if any state file cannot be created or written, record the reason here before surfacing guidance.
- `.omo/ulw-loop/archive/` — completed or superseded `state.json` snapshots, moved here when starting unrelated new work.

`state.json` shape:
```json
{
  "objective": "<aggregate objective from the brief>",
  "mode": "aggregate",
  "status": "active",
  "iteration": 0,
  "activeGoalId": null,
  "goals": [
    {
      "id": "g1",
      "title": "<short title>",
      "objective": "<what done means for this goal>",
      "essential": true,
      "tier": "HEAVY",
      "shape": "delivery",
      "status": "pending",
      "successCriteria": [
        {
          "id": "g1-C1",
          "scenario": "<tool + exact inputs + binary pass/fail>",
          "channel": "http",
          "expectedEvidence": ".omo/ulw-loop/evidence/g1-C1.txt",
          "adversarialClasses": ["malformed_input"],
          "essential": true,
          "status": "pending"
        }
      ]
    }
  ]
}
```
Goal `status`: `pending | active | complete | blocked | failed`. Criterion `status`: `pending | pass | fail | blocked`.

A ledger entry is one appended markdown block:
```
## <ISO-8601 timestamp> — <evidence|checkpoint|steer|review-blockers|note>
- goal: <goalId>
- criteria: <comma-separated criterion IDs, or ->
- status: <pass|fail|blocked|complete|failed|note>
- evidence: <observable artifact + path> | <cleanup receipt>
- notes: <diagnosis, rationale, or blocker>
```
"Recording evidence" = appending one such block AND updating the matching criterion/goal `status` in `state.json`. "Checkpointing" = appending a `checkpoint` block with the goal's status, an evidence summary, and its criteria IDs, then setting the goal (and, when final, the aggregate) `status` in `state.json`. Keep the two writes together so the ledger and `state.json` never disagree.

## Manual-QA channels
Run each criterion's real-surface proof yourself through the channel that faithfully exercises it; capture the artifact before recording PASS.

1. **HTTP call** — hit the live endpoint with `curl -i` (or a Playwright APIRequestContext); capture status line + headers + body.
2. **Terminal / TUI** — prove it through the xterm.js web terminal; `tmux send-keys` is fine for a boot smoke, but NEVER `tmux capture-pane` for color/layout/CJK evidence (it degrades truecolor and misaligns wide glyphs).
3. **Browser use** — use the Claude in Chrome browser tools first when available and the scenario does not need an authenticated or persistent user browser profile. Otherwise drive the REAL page with a Chrome/Playwright automation; if unavailable, use agent-browser. Capture action log + screenshot path. Never downgrade a browser-facing criterion.
4. **Computer use** — for desktop/GUI apps, drive the running app via OS automation (computer-use, AppleScript, xdotool, etc.); capture action log + screenshot.

For TUI visual QA (mandatory when a PR or review must inspect the terminal screen, not just the text), invoke the `visual-qa` skill: it drives the command in a real pty, renders it through xterm.js in a browser, and captures the screenshot/diff bundle. Record the terminal screenshot, text capture, and metadata into the criterion's evidence directory as the visual evidence bundle.

Auxiliary surfaces (CLI stdout / DB state diff / parsed config dump) are first-class evidence for CLI- or data-shaped criteria; use a channel scenario when the behavior is user-facing. `--dry-run`, printing the command, "should respond", and "looks correct" never count.

## Delegation model (YOU CONDUCT, WORKERS PLAY)
You read, search, plan, integrate, and QA. You DELEGATE every code edit, test write, bug fix, and QA execution to a right-sized subagent spawned with the `Task` tool, then verify what comes back. Fan out independent tasks in PARALLEL in one response; serialize only on a NAMED dependency (one task consumes another's output or edits the same file).

Spawn a subagent as `Task(subagent_type="<role>", description="<3-5 words>", prompt="TASK: ... DELIVERABLE: ... SCOPE: ... VERIFY: ...")`. Subagents ALWAYS start with fresh context — there is no shared history and no context fork — so every `prompt` must be fully self-contained. Size each worker to the task and pick the role that fits.

| Task shape | subagent_type |
|---|---|
| Read-only codebase search | `explorer` |
| External library / docs research | `librarian` |
| Plan a HEAVY goal (waves, dependency matrix, verification design) | `metis` |
| Deep debugging / race / perf / subtle cross-module reasoning | `oracle` |
| Trivial / mechanical edit (rename, move, obvious one-liner, config edit) | `general-purpose` |
| Pure implementation against a clear spec (new function, endpoint, test from a named pattern) | `general-purpose` |
| QA execution (drive a channel, capture evidence to the named path) | `general-purpose` |
| Adversarial code / QA review of a diff | `momus` |
| Final gate review | `lazyclaude-gate-reviewer` |

For reviewer work, use a self-contained reviewer assignment, tight scope, and explicit verification in `prompt`.

Every worker `prompt` MUST carry: goal + exact files in scope; the PIN + failing-first proof before production code; constraints + project rules; verification commands; the ONE Manual-QA channel and exact evidence path; for git-tracked edits, require the worker to load the `git-master` skill and inspect repo + touched-path commit history before committing. Workers have NO interview context — be exhaustive, and forward learnings into each subsequent prompt.

Claude Code subagent reliability:
- Start every `Task` `prompt` with `TASK: <imperative assignment>`, then name `DELIVERABLE`, `SCOPE`, and `VERIFY`. State that it is an executable assignment, not a discussion.
- Every `prompt` is self-contained: paste only the context the child needs. There is no context fork; a child sees nothing you do not include.
- Plan and reviewer agents may run for a long time; spawn them in the background and keep doing independent root work. Background agents notify you on completion, so do not sit in a single long blocking wait — return to root work and let the completion notice pull you back.
- For a long-running external task (a slow build, a browser flow, a large review) where you need mid-run signal, poll it with a short `TaskOutput` read; for ordinary children, just wait for the completion notice.
- For work likely to exceed one wait cycle, require the child to emit `WORKING: <task> - <current phase>` before long reading, testing, or review passes, and `BLOCKED: <reason>` only when it cannot progress, so a `TaskOutput` read shows real progress.
- While any child is active, keep the parent visibly alive with the active subagent count, agent names, and latest `WORKING:` phase.
- Track spawned agent names locally. A `TaskOutput` read is a progress signal, not proof of completion. A quiet read only means no new output arrived. Treat a running child as alive.
- Fallback only when the child finished without the deliverable, returned an ack only, explicitly `BLOCKED:`, or is no longer running. Then, if a targeted follow-up can still recover the lane, send it a `TASK STILL ACTIVE: return <deliverable> or BLOCKED: <reason>` prompt; otherwise record the result as inconclusive (never count it as pass/review approval), `TaskStop` it if safe, and respawn a smaller, fully self-contained `Task` with the missing deliverable.

## Bootstrap
Do all three steps before execution. No edits, state mutation, or checkpointing before bootstrap completes.

### 1. Initialize loop state from the brief
Create the state directory and files directly with your file tools. There is no CLI to resolve and no PATH to probe.
- Ensure `.omo/ulw-loop/` and `.omo/ulw-loop/evidence/` exist.
- Read `.omo/ulw-loop/state.json` if it exists. Apply this check (this replaces the old "never create a second goal" rule):
  - If it exists and its aggregate `objective` matches THIS work and `status` is `active`, RESUME it — re-read brief + state + ledger and continue; never re-initialize or re-plan from scratch.
  - If it exists, `status` is `complete`/`blocked`/`failed`, and the new work is UNRELATED, move it to `.omo/ulw-loop/archive/state-<timestamp>.json`, then initialize fresh. Do NOT steer or overwrite a completed aggregate to force unrelated new work onto it.
  - Only overwrite completed evidence in place when you are DELIBERATELY re-doing the same objective.
- Write `.omo/ulw-loop/brief.md` with the original brief and durable constraints.
- Decompose the brief into goals with embedded `successCriteria` and write `.omo/ulw-loop/state.json` using the shape above, with `status: "active"`, `iteration: 0`, and every goal/criterion `status: "pending"`.
- If any file cannot be created or written (read-only FS, permission error), append the failure to `.omo/ulw-loop/bootstrap-notepad.md` first, then surface the blocker and a suggested fix (e.g. run from a writable working directory) before proceeding.

### 2. Refine success criteria + a rigorous QA and parallelism plan per goal
Gather context BEFORE planning with parallel `explorer` / `librarian` workers plus your own read-only tools.
First survey available skills: read every loosely-relevant skill's description, deliberately choose which this work uses, and prefer applying genuinely-relevant skills over working raw.
Then run tier triage per goal — rigor (LIGHT/HEAVY below) and shape (`delivery` default, or `research` when the deliverable is a cited answer, not an artifact) — and record both in a `note` ledger entry and the goal's `tier`/`shape` fields. Default is LIGHT — a narrow change inside existing layers. Take HEAVY only on a fact you can point to: a new module / abstraction / domain model; auth, security, or session; an external integration; a DB schema or migration; concurrency, transaction boundaries, or cache invalidation; a cross-domain refactor; or the user signaled care or demanded review. When unsure, take HEAVY; upgrade the moment a HEAVY fact surfaces, never downgrade mid-run.
Planning depends on unresolved design uncertainty, not the rigor tier: after discovery, spawn a `metis` planning worker only when unclear boundaries, competing decompositions, or uncertain dependency ordering remain — then follow its wave ordering and parallel grouping exactly and run the verification it specifies; otherwise plan directly, including for HEAVY goals with a known procedure. HEAVY goals carry 3+ successCriteria covering happy path, edge, regression, and adversarial risk. LIGHT goals carry 1-2 successCriteria (happy path + the riskiest edge) with one real-surface proof of the deliverable.
Research-shape goals change the cycle: BEFORE each investigation, read this goal's prior ledger findings and open hypotheses, then extend them — never re-investigate an answered question (the ledger is your research notebook). Record findings as `note` ledger entries with their source (`file:line`, command output, doc URL) in the `evidence` field. Track hypotheses as `HYPOTHESIS[id]: <claim> | status: open`, flipped to `confirmed`/`refuted` only on an observed source. A research criterion passes on a cited answer — skip QA-channel, cleanup, and commit, but keep source-observability (never "looks correct"). Keep hypotheses inside the user's stated question; a scope-widening one is an `add_subgoal` steering proposal you surface, never silent creep. For a `research`-shape goal you MAY invoke the `ulw-research` skill without hesitation — otherwise it is explicit-request-only, and a research-shape goal IS that explicit demand. Research-only: never for a `delivery` goal. It composes with the librarian routing above — `ulw-research` for saturation (many parallel sources, recursive expansion), a single `librarian` for one lookup.
For each criterion, define upfront: `id`, exact `scenario` (tool + inputs + binary pass/fail), `expectedEvidence` artifact path under `.omo/ulw-loop/evidence/`, adversarial classes, stop condition, and Manual-QA channel. Vague QA ("verify it works") is a rejected criterion — revise it in `state.json` before execution. Every goal also declares, in one line, WHEN TO STOP: "stop right away when <the exact observable state that ends this goal>". A goal without that line is rejected — revise it before execution; the Stop Rules bind to it.
For optimization work, capture baseline speed before changes plus behavior/regression proof. Every attempt records speed, behavior/regression, and the keep/revert/iterate decision.
A criterion's adversarial classes are the ultraqa classes a fact about the change triggers: malformed input, prompt injection, cancel/resume, stale state, dirty worktree, hung or long commands, flaky tests, misleading success output, repeated interruptions. Record untriggered classes as not-applicable in one line.
Use channel-table evidence verbs — not vibes.

**Plan for maximum parallelism (HEAVY goals).** Decompose each goal's criteria into atomic tasks (Implementation + its Test = ONE task, never split) and group them into dependency waves. Target 5–8 tasks per wave; <3 per wave (except the final wave) means under-splitting — extract shared prerequisites into Wave 1. For each task record its wave, what it blocks, what blocks it, the worker role from the Delegation table, and its QA scenario + evidence path. Build a dependency matrix (Task | Depends on | Blocks | Can parallelize with) and name the critical path. Anything not on a real dependency edge MUST share a wave and dispatch together.
Revise any criterion that lacks observable `expectedEvidence` or a named channel in `state.json` before execution.

### 3. Inspect state
Read `.omo/ulw-loop/state.json` and the tail of `.omo/ulw-loop/ledger.md`.
Confirm pending goals, criteria IDs, the current ledger head, any blockers, and the aggregate objective. This is your "status" snapshot; there is no command — the files are authoritative.

## Execution Loop
Loop per goal. Cap at 5 cycles per goal. Cap identical same-criterion failures at 3.

### Acquire Next Goal
1. Read `state.json` and select the next `pending` goal (respecting any dependency ordering recorded during planning). Read its criteria.
2. Inspect `activeGoalId` in `state.json`.
3. Apply this table exactly:

| `state.json` shows | action |
|--------------------|--------|
| no active goal (`activeGoalId` null) | Set `activeGoalId` to the selected goal's id and its `status` to `active`. Do not alter the aggregate `objective`. |
| the selected aggregate goal already active | Continue the current ulw-loop story. |
| a DIFFERENT goal active with unfinished criteria | STOP. Checkpoint the conflict as `blocked` and surface it; do not silently switch. |
4. If retrying failed work, pick the goal/criterion whose `status` is `failed`/`fail` and reset the criterion to `pending` before re-running (record a `note` entry explaining the retry).
5. Never open a second active goal for the same aggregate objective — the `activeGoalId` field enforces this.

### Per-Criterion Cycle
1. PLAN: read `criterion.scenario`, `criterion.expectedEvidence`, prior ledger entries, and safety bounds. Identify which tasks in the current wave are independent.
2. TRACK PROGRESS: keep a live todo per action — one ultra-granular step, `<action> for <criterion> - verify by <check>`. Move exactly one step to in-progress, mark it done immediately, never batch, never let the plan lag behind reality. (Use your harness todo/plan tooling if present; otherwise track them inline and keep them current.)
3. DELEGATE-IN-PARALLEL: dispatch every independent task in the wave at once via right-sized `Task` workers (Delegation table). Each worker captures evidence failing-first: when the task touches EXISTING behavior, PIN it FIRST — a characterization test that asserts the current observable behavior and PASSES on the unchanged code, as rigorous as the new-behavior scenario (exact inputs, exact observable, exact assertion). Then RED through the cheapest faithful channel — a unit test where a seam exists, an integration/e2e test where the behavior lives in wiring, or the criterion's scenario captured failing when no test seam exists — failing for the RIGHT reason (no syntax/import error). A test that cannot fail for the regression it names (mock-call assertions, pinned constants, a fixture equal to the default it must override, an expected value re-derived from the output under test) is not evidence; use the scenario as the failing proof instead. TEST-ONLY tasks (regression coverage for behavior that is already correct) have no natural RED — require a mutation proof: temporarily force the exact regression each new assertion names, capture the assertion failing, revert the mutation, capture GREEN; an assertion that stays green under its mutation is not coverage. **When the target is PROSE (a prompt, `SKILL.md`, rule, or markdown/instruction file), the "observable behavior" is NOT the wording** — never pin sentences, phrase presence/absence, or word/char counts. PIN only a value a MACHINE consumes (a parsed frontmatter field, a sentinel token a hook greps, the doc's JSON sample run through its real validator), or guard two shipped copies with one equality assertion; a pure-prose change with no machine consumer has NO seam, so ship it on review + Manual-QA-by-read with NO automated test (a text grep there is pretend-coverage, not a RED proof). Then the SMALLEST GREEN change (none for a TEST-ONLY task — reverting the probe is GREEN; go to integration); before GREEN work that depends on external review, PR, issue, or branch state, refresh current branch/PR/issue state, preserve existing ordering/policy, and separate compatibility detection from policy changes unless the goal explicitly asks to change policy. A GREEN far larger than the criterion implies means the proof was too coarse — instruct a split. Serialize only on a NAMED dependency.
4. INTEGRATE + CRITICAL SELF-QA + GIT CHECKPOINT (EVERY WORKER RETURN): do NOT trust the worker's report. Read the diff yourself, re-run its tests, and run LSP/diagnostics on the changed files. Treat "done" as a claim to disprove. If the diff drifts, the test is hollow, or evidence is missing, RESPAWN the worker with the specific failure context. Once the work unit is verified, commit it before the next unit: load the `git-master` skill (or delegate to a worker instructed to load it), inspect recent repository commits and touched-path history to infer commit language, Conventional Commit scope, message shape, and unit size, then stage only that unit's files and commit in the observed style. Do not carry verified work forward into a later omnibus commit. If no git-tracked files changed or committing is unsafe, record the no-commit reason as evidence. Forward every finding/learning to subsequent workers.
5. EXECUTE-AS-SCENARIO: ACTUALLY run the Manual-QA scenario the criterion named (channel table above). Run it yourself for the orchestrator check; for heavier flows dispatch a dedicated `general-purpose` QA worker whose ONLY job is to drive the channel and write the artifact to the named evidence path. If the scenario FAILS, respawn the implementing worker with the captured failure — do not hand-patch around it.
6. CAPTURE: collect the observable artifact at the criterion's `expectedEvidence` path: transcript, stdout, screenshot, assertion, status+body, diff, or parsed dump. No artifact written at the evidence path — not done; record BLOCKED and respawn QA.
7. CLEAN (PAIRED, NEVER SKIP): tear down every runtime artifact step 5 spawned BEFORE recording — server PIDs (`kill`, verify `kill -0` fails), `tmux` sessions (`tmux kill-session -t ulw-qa-<criterion>`; confirm `tmux ls`), browser / Playwright contexts (`.close()`), containers (`docker rm -f`), bound ports (`lsof -i :<port>` empty), temp sockets / files / dirs (`rm -rf` the `mktemp` paths), QA-only env vars, AND `TaskStop` on every finished worker. Register each teardown as its own todo the moment the QA spawns the resource (scripts, tmux assets, browsers / agent-browser sessions, PIDs, ports) so none is forgotten. Embed a one-line cleanup receipt in the evidence string, e.g. `cleanup: killed 12345; tmux kill-session ulw-qa-foo; rm -rf /tmp/ulw.aB12cD; TaskStop w-3`. Missing receipt → record BLOCKED, not PASS.
8. RECORD one result immediately from the artifact you just wrote — never from memory or a later turn — by appending a ledger block AND updating the criterion `status` in `state.json`, stamping the capture tree `$(git rev-parse --short "HEAD^{tree}")` into the evidence:
   - PASS: append `status: pass`, `evidence: "<observable> @tree:<short-tree> | <cleanup receipt>"`, and set the criterion `status` to `pass`.
   - FAIL: append `status: fail`, `evidence: "<observable> @tree:<short-tree> | <cleanup receipt>"`, `notes: "<diagnosis>"`, and set the criterion `status` to `fail`.
   - BLOCKED: append `status: blocked`, `evidence: "<observable>"`, `notes: "<safety/blocker/leftover-state>"`, and set the criterion `status` to `blocked`.
   Always name the criterion IDs in the ledger block's `criteria:` field.
9. If actual does not match expected, diagnose, respawn the right-sized worker with the failure context to fix minimally, and rerun the SAME criterion (including a fresh cleanup).
10. After 3 same-criterion failures, exit the goal with diagnosis (checkpoint the goal `failed`).
11. After 5 cycles on one goal without required criteria passing, checkpoint the goal `failed`. Increment `iteration` in `state.json` each cycle.
12. Continue only when the next pending criterion has a concrete `expectedEvidence` target.

### Goal Completion
1. Non-final aggregate goal: confirm every `essential` criterion is `pass`; non-essential criteria may remain pending. Final aggregate goal: confirm every criterion across the whole plan is `pass`.
2. Re-read the goal's block in `state.json` for a fresh snapshot of criterion statuses.
3. Checkpoint: append a `checkpoint` block to `ledger.md` with `status: complete`, an evidence summary, and the goal's criteria IDs, then set the goal `status` to `complete` in `state.json` and clear `activeGoalId`.
4. If blocked or failed, checkpoint with `status: blocked` or `status: failed` and include diagnosis evidence; set the goal `status` accordingly.
5. If this is the final goal, run the final quality gate first and record its result (see below) before setting the aggregate `status` to `complete`.

## Final Quality Gate
Trigger only for the final aggregate goal after every criterion in every goal is `pass`.
1. Run targeted verification for changed behavior.
2. FREEZE first — no more edits or rebases. At the frozen HEAD, re-run Manual-QA for any PASS criterion whose stamped tree differs from `git rev-parse --short "HEAD^{tree}"`, so every criterion is proven on the frozen tree; confirm each artifact exists at its evidence path and is non-empty.
3a. Spawn the adversarial code/QA review (`momus`) and the hands-on QA execution worker (`general-purpose`) in parallel, each with a fully self-contained `prompt` carrying the original brief, goals, desired outcome, diff, and evidence; wait for BOTH and confirm their report artifacts exist on disk.
3b. Only then spawn `lazyclaude-gate-reviewer` with those artifact paths.
3c. The gate's approval binds to the frozen tree and full commit SHA and covers its three lanes — code quality, hands-on QA, and goal verification. Immediately append one durable `ledger.md` record per passing lane with the lane name, full SHA, verdict, and report artifact/source. Before reuse after continuation or compaction, re-read the ledger and require the exact lane/SHA pair; memory or an unstamped report is not coverage. A later rebase or amend that keeps the tree identical still has a new SHA and needs fresh lane stamps; changed content needs fresh review of the delta.
4. Treat timeout, missing deliverable, ack-only, `BLOCKED:`, or inconclusive review as a blocker. Any fix restarts the freeze at the new HEAD: re-run ONLY the proofs it invalidated and stamp the fresh output — never regenerate all evidence or relabel stale output to HEAD — and re-review the delta at most TWICE; then record the review blockers (step 5) and surface to the user.
5. If review remains blocked, append a `review-blockers` ledger block naming the title, objective, and the review findings as evidence, and set the aggregate `status` to `blocked`.
6. If clean, write the quality-gate record to `.omo/ulw-loop/quality-gate.json`, append a final `checkpoint` block that references it in `evidence`, and set the aggregate `status` to `complete`.

`.omo/ulw-loop/quality-gate.json` shape:
```json
{
  "codeReview":{"by":"momus","recommendation":"APPROVE","codeQualityStatus":"CLEAR","reportPath":".omo/ulw-loop/evidence/code-review.md","evidence":"Diff review passed.","blockers":[]},
  "manualQa":{"by":"general-purpose","status":"passed","evidence":"CLI and data surfaces passed.","surfaceEvidence":[{"id":"surface-cli-pass","criterionRef":"g1-C1","surface":"cli","invocation":"<project QA invocation>","verdict":"passed","artifactRefs":["artifact-cli-pass"]},{"id":"surface-data-pass","criterionRef":"g1-C2","surface":"data","invocation":"diff -u before-ledger.json after-ledger.json","verdict":"passed","artifactRefs":["artifact-data-diff"]}],"adversarialCases":[{"id":"adv-malformed-input","criterionRef":"g1-C3","scenario":"malformed input omits required QA evidence","expectedBehavior":"validator rejects the malformed input","verdict":"passed","artifactRefs":["artifact-cli-reject"]}],"artifactRefs":[{"id":"artifact-cli-pass","kind":"cli-transcript","description":"CLI pass artifact.","path":".omo/ulw-loop/evidence/cli-pass.txt"},{"id":"artifact-cli-reject","kind":"log","description":"Reject log artifact.","path":".omo/ulw-loop/evidence/rejection.txt"},{"id":"artifact-data-diff","kind":"data-diff","description":"Data diff artifact.","path":".omo/ulw-loop/evidence/data-diff.txt"}]},
  "gateReview":{"by":"lazyclaude-gate-reviewer","recommendation":"APPROVE","reportPath":".omo/ulw-loop/evidence/gate-review.md","evidence":"Gate review passed.","blockers":[]},
  "iteration":{"fullRerun":true,"status":"passed","rerunCommands":["<project test command, e.g. npm test -- path/to/affected.test.ts>"],"evidence":"Focused rerun passed."},
  "criteriaCoverage":{"totalCriteria":3,"passCount":3,"originalIntent":"User wanted artifact-backed completion.","desiredOutcome":"Behavior ships with review and QA evidence.","userOutcomeReview":"Result matches brief and goals.","adversarialClassesCovered":["malformed_input","stale_state"]}
}
```
Artifacts must be non-empty; counts alone fail. LIGHT without an applicable adversarial class records `"adversarialClassesCovered": ["none-applicable: <reason>"]`; untriggered `adversarialCases` may use verdict `not_applicable` plus a `reason`; WATCH passes, with notes surfaced.

## Dynamic Steering
Use steering only for structured, evidence-backed mutation of `state.json`. Reject natural-language steering requests. Every steering action = mutate `state.json` AND append a `steer` ledger block carrying `evidence` and `rationale`.

| Kind | When to use | Required fields in the ledger block |
|------|-------------|-------------------------------------|
| add_subgoal | Real blocker found; new story required | `title`, `objective`, `evidence`, `rationale` |
| split_subgoal | Story too large; needs decomposition | `goalId`, `children` (new goal blocks), `evidence`, `rationale` |
| reorder_pending | Discovered dependency order | `order` (array of goal ids), `evidence`, `rationale` |
| revise_pending_wording | Title/objective ambiguous | `goalId`, `title?`, `objective?`, `evidence`, `rationale` |
| revise_criterion | Criterion lacks observable PASS evidence | `goalId`, `criterionId`, `scenario?`, `expectedEvidence?`, `evidence`, `rationale` |
| annotate_ledger | Audit-only note | `evidence`, `rationale` |
| mark_blocked_superseded | Old story replaced by new evidence | `goalId`, `replacements?`, `evidence`, `rationale` |

Apply the mutation to `state.json` first (add/split/reorder/revise the goal or criterion, or set `status: blocked`), then append the matching `steer` block so the audit trail explains the change. A steering directive embedded in a prompt (`ULW_LOOP_STEER: { ... }`) is accepted; ordinary prose is not.

## Constraints
1. NEVER set the aggregate `status` to `complete` in `state.json` mid-aggregate; only after the final story passes the quality gate.
2. NEVER overwrite `state.json` onto a DIFFERENT objective while an active goal is unfinished; archive the current state first.
3. Evidence is bound to the tree it was captured at; changed tracked content invalidates it — re-run the QA at the current HEAD and re-record (an identical tree after rebase/amend stays valid). NEVER set a criterion `status` to `pass` without a captured observable artifact recorded in the matching ledger block, NEVER from memory, and NEVER by relabelling, pinning, refreshing, or regenerating prior output to a moved HEAD.
4. NEVER bypass the criteria gate: non-final aggregate completion requires all essential criteria; final aggregate completion requires all criteria across the whole plan.
5. Baseline build/lint/typecheck/test commands are necessary evidence, NOT SUFFICIENT completion proof. Criteria coverage with observable evidence is the gate.
6. Treat `.omo/ulw-loop/ledger.md` as the durable audit trail; append a checkpoint after every success or failure.
7. Per-story goal mode is opt-in only by setting `"mode": "per-story"` in `state.json`; default is `aggregate`.
8. Structured steering directives mutate `state.json` through the fields above; normal prose does not.
9. Evidence MUST be observable from the real surface per the Manual-QA channel table — never a printed command, `--dry-run`, or "looks correct".
10. Probe the adversarial classes each criterion's trigger facts name (list in Bootstrap step 2); record untriggered classes as not-applicable in one line.
11. After completing an aggregate ulw-loop run, archive `state.json` to `.omo/ulw-loop/archive/` before starting another aggregate run in the same session.
12. `state.json` is authored and read only by you, the orchestrator. Do not expect any external process to update it; keep the ledger and `state.json` in sync yourself.
13. NEVER set a criterion `status` to `pass` while a QA-spawned process, `tmux` session, browser context, bound port, container, or temp file / dir is still alive, or while any worker is still open. The evidence string MUST include the cleanup receipt. Leftover runtime state = BLOCKED, not PASS.
14. DELEGATE all code edits, test writes, fixes, and QA execution to right-sized `Task` workers (Delegation table); you read, search, plan, integrate, and QA. NEVER record `pass` from a worker's self-report — only from evidence you re-verified yourself. Dispatch independent tasks in parallel; serialize only on a NAMED dependency.
15. Every verified work unit that touched git-tracked files must leave either an atomic `git-master`-style commit hash or explicit no-commit blocker evidence before the next unit starts.

## Stop Rules
- STOP GOAL: all goals complete plus every plan criterion `pass` plus final quality gate clean. The decisive test — outranking every other consideration — is whether the completion conditions are FUNDAMENTALLY fulfilled and the user's problem ACTUALLY SOLVED in observable behavior; a `pass` ledger never substitutes for it. The moment both hold, checkpoint, report, and STOP — no extra review cycles, no evidence regeneration, no polish.
- 3x same criterion failure: checkpoint the goal `failed`, surface diagnosis.
- 5 cycles on one goal without required criteria passing: checkpoint the goal `failed`, surface.
- Safety boundary such as destructive command, secret exfiltration, or production write: block and surface a safe substitute.
- `state.json` shows a DIFFERENT active goal with unfinished criteria: checkpoint the blocker, stop, surface.
- Leftover state from QA (live process, `tmux` session, browser context, bound port, temp dir): NOT pass. Clean up, append the receipt, then continue.
- User issues `/cancel`: release in-progress state cleanly and do not auto-resume.
