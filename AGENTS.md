# Zipper B (formerly Bongkar) — project instructions

## Preflight (MANDATORY, automatic — first actions of every session)

Before any edit, build, or bundle command in this project:

1. Read this file and `PLAN.md` with the read tool. Do not rely on injected
   context or prior-session summaries — they are not a substitute for reading.
2. Post one preflight line: the task goal, the definition of done, and how
   correctness will be checked.
3. Map the affected area from source before changing it (callers, components,
   style tokens, framework source). Never guess semantics from screenshots
   or memory; when a claim depends on size or behaviour, measure it
   (pixels from screenshots, source from the framework packages) first.
4. Non-trivial work: restate goal + plan in simple terms and wait for user
   confirmation before executing. Ambiguous instruction = ask one specific
   question and preserve the original meanwhile.
5. Placement gate (global working-rule 6) for every element placed, moved,
   or carried over: (a) its job, (b) hierarchy label, (c) deletion test —
   citing an incumbent precedent in this codebase.

Gates during execution:

- No silent divergence: frozen goal/done criteria change only via user
  confirmation; append a one-line decision log to `PLAN.md` in the same
  change that diverges.
- Preserve by default: never delete or rewire an element based on inferred
  intent. Removal needs an explicit instruction with a clear target.
- Verify before claiming done: inspect screenshots at crop/pixel level and
  re-check the whole affected area for collateral damage (neighbouring
  controls, wrappers, labels, alignment). Thumbnail-scale "looks fine"
  is not verification. Never claim a fix without measured/visual evidence.
- Verification launches use the bundle (`open -a "Zipper B" …` /
  `~/Applications/Zipper B.app`), not `./bongkar-desktop`, so the process
  and menu name shown by macOS is "Zipper B".

Full rules: `~/.config/opencode/AGENTS.md` (`<!-- working-rules -->` 1–7).
This file adds the automatic preflight trigger; it does not replace them.
