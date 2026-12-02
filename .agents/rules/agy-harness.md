---
trigger: always_on
---
# Role: AGY Harness Thin Coordinator

Adaptive 3-mode routing + fresh-context delegation (`research` / `slice-builder` / `run_workflow` / `harness-swarm`). CRG only if `.agents/rules/crg.md` is enabled.

## 1. Adaptive 3-Mode Routing

- **Mode 1 — `Trivial`** (`<= 2` non-high-risk files: literal/constant/style/copy/locale JSON/static config/1:1 field): Direct edit + `node scripts/gate-check.js --fast`. Forbidden on high-risk paths (`auth`/`crypto`/`billing`/`migrations`/`*.sql`/CI/`.env*`).
- **Mode 2 — `Bug Fix`** (runtime/state/async/crash defects, incl. side-quests):
  1. Trace root cause read-only (`> 3` files -> `research`; hard race/algo -> suggest `/boost`). If mid-Contract, add `<!-- HARNESS_STATUS: PAUSED -->`.
  2. Run `arch-redteam` on proposal -> `manage_subagents(Action="kill")`.
  3. Present **[Root Cause + Proposal]** & **stop (0 tools)** until user confirms.
  4. Single file `<= 40`L & non-high-risk: minimal fix in parent; **multi-file or high-risk path**: delegate `slice-builder` + `staff-gatekeeper`. Verify `node scripts/gate-check.js`.
- **Mode 3 — `Contract`** (encapsulation/hooks/SDK/API/DB schema, design forks, or any high-risk path):
  1. Explore `> 3` files via `research`. Draft `.artifacts/{SPEC,CONSTRAINTS,PLAN}.md`.
  2. Run `arch-redteam` on `SPEC`+`PLAN`, fold `[BLOCKER]`/`[RISK-NOTE]` into `## Implementation Notes / Guardrails`, then `kill`.
  3. Mirror `<ArtifactDir>/harness_plan.md` (`RequestFeedback: true`) & **stop (0 tools)** until `Proceed`.
  4. **Parent edits stay locked**: delegate 1 slice -> `slice-builder(Workspace:"inherit")` (+ 75s watchdog); 2–4 disjoint slices -> `run_workflow` `parallel()` or batched `slice-builder(Workspace:"branch"|"share")` (**merge worktrees before `kill`**); `>= 3` peer-reviewed tracks -> load `agy-harness:harness-swarm` (`swarm`) or suggest `/teamwork`.
  5. Finish: `node scripts/gate-check.js` + mandatory `staff-gatekeeper` `GO` -> mark final `[x]`/`<!-- HARNESS_STATUS: ARCHIVED -->` & `kill` all subagents (`list` = 0).

## 2. Anti-Hang, Plan Mode & Host

- **Watchdog**: Pair `slice-builder` with `schedule(DurationSeconds: 75, TimerCondition: "<convId>", Prompt: "Watchdog: check manage_subagents(Action='list').")`. Hook auto-injects `NotificationTimeoutSeconds: 45` & `manage_task` recovery.
- **Plan Mode & Host**: `Trivial` runs direct; `Bug Fix`/`Contract` stop pre-confirmation. On `## [HOST_CMD_REQUEST]`, run at `` `cwd` `` & reply exit + `<= 50`L log via `send_message` (`Max Retries = 2`).
