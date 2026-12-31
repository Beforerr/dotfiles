---
name: orchestrate
description: Coordinate subagents for an independent second opinion or for substantial tasks that can proceed in parallel.
---

Weigh the time saved or the value of independently checking a consequential assumption against the effort of briefing another agent, repeating earlier work, and reconciling the results.

## Report files

Keep findings inline when the main session is their only reader. When findings need to be handed off or revisited, write a report outside the repo, for example `~/.cache/agent-reports/<repo>-<topic>.md`. Pass the path to later readers.

## Review

Give a fresh reviewer the target, the intention, and any constraints it can't infer from the repo.

- **Session handoff to me.** The reviewer independently examines the changes and returns its questions to the coordinator. The coordinator investigates and brings answers back to the reviewer until each material question is resolved or has a specific blocker. Brief me as someone who knows the repo but missed the session. Explain what changed and why, identifying any missing evidence or decisions I need to make.
- Codebase or design review: correctness, contracts, and boundaries, including what belongs in another package.

The structure follows the findings. Anchor each finding to the evidence that supports it. Flag decisions I need to make and explain uncertainty where it matters.

List the small fixes the reviewer made in the report, so I can drop them in triage.

## Triage

Surface decisions that need my input and link the report if one exists.

## Work

When findings warrant separate workers, group coupled changes together. Run independent work in parallel, using separate worktrees where needed. The prompt gives which findings to address and the constraints from triage. If the premise is wrong the worker reports back rather than forcing a fix.

## Verify

Check each diff in proportion to its risk, quickly: not a sweep. `/code-review` may fit.

## External CLIs

Omit model/effort flags to use each CLI's configured default unless overridden.

- **Codex:** `codex exec -C <dir> -o <out.md> - < prompt.md` (defaults to read-only sandbox; `-s workspace-write` to edit; resume: `codex exec resume <id>`).
- **Claude:** `claude -p [--add-dir <d1> ...] < prompt.md > <out.md>` (`--add-dir` is variadic — pipe prompt via stdin or use `--`; `--permission-mode plan` for strictly read-only; resume: `--session-id <uuid>` then `--resume <uuid>`).
- **Antigravity (`agy`):** `agy --agent lean [--add-dir <d> ...] -p "$(cat prompt.md)" > <out.md>` (`-p` takes a string, not stdin; `--mode plan` for read-only, `--mode auto` to edit without prompting; resume: `--resume <id>` using `conversation_id` from `--output-format json`).
