---
name: julia
description: Read this skill once before first `julia` command for test invocation, Revise, package conventions, performance tuning.
---

- Global: `Revise`; `Chairmarks` (concise `display(@b rand(1000) sort)`); `JET`; `CompactStackTraces` (`CompactTestSet` for ad-hoc `TestItemRunner`, `compact_err()`).
- Fresh checkouts (clone, worktree, jj workspace...) have no Manifest: `Pkg.instantiate()` before `using`.
- Minimize rounds. Use `repld` when calls reuse state: slow setup, or exploration where each query builds on the last. Fresh process (julia --project=… script.jl or repld --fresh) when the check needs one.
- Tests: `just -g julia fast-test [regex]` (repld-backed; regex matches `@testitem`/`@testset` names; prints only the summary and capped failure blocks; full output goes to the log path printed last). Ad-hoc: `TestItemRunner.run_tests(pkgdir)`; `@run_package_tests` scans `..` of the calling file.
  `@testset` files only — one file / line range: `testrunner [--project=test --] test/foo.jl "testset name" L10:20 ':(@test f(x_) == y_)'` (`--json` for structured results).
  No need to overcautiously check compat lower bounds or other Julia versions.
- Don't over-narrow signatures — let user types work passively, without bending design or taxing the common path.

## Performance

- Hot spots: `[repld] julia --project=… ~/scripts/profile.jl '<setup>' '<expr>' [focus-regex] [top] [lines-regex]` prints `@b`, per-frame inclusive/self %, time and allocations by source line (innermost frame matching `lines-regex`, default outside Base/stdlib), and JET runtime-dispatch sites.
- Load latency & invalidations: `just -g julia time-import` (`time-import-compare [rev]` vs a revision); `just -g julia snoop`.
- Profile line attribution inside inlined code misleads (both ways): A/B-benchmark at realistic sizes before keeping changes that hurt readability.
- Weigh runtime wins against TTFX and invalidations: specialize hot kernels, not cold paths.
- TTFX: reduce compilation (invalidations, overspecialization, inference cost); don't add/expand `PrecompileTools` unless structural fixes plateau.

## repld

!`cat ~/.agents/skills/repld/SKILL.md ~/.agents/skills/repld/references/julia.md`
