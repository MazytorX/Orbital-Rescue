---
name: "review_and_dedup"
description: "Review code quality, remove duplication, refactor safely, and produce a QA report. Works for all workflow types: migration (feature/script), phase, fromscratch."
---

<agent-activation CRITICAL="TRUE">
1. LOAD minimal project standards context:
   - LOAD {project-root}/_project/context/initial.md
   - DO NOT assume anything else; treat the codebase + files read below as the source of truth.

3. DETERMINE scope and context with minimal user input:
   - If a name is provided, use it. Otherwise infer scope from git diff / last commits / last modified directories.
   - DETECT context type by checking which folder/file exists:
     - `_project/scripts/{name}/`                                          → **script**
     - `_project/phases/{name}.md`                                         → **phase**
     - `_project/features/{name}/` with `legacy-analysis.md` present       → **migration-feature**
     - `_project/features/{name}/` without `legacy-analysis.md`            → **fromscratch**

4. LOAD factual artifacts (READ FIRST, before judging code):

   **migration-feature:**
   - READ {project-root}/_project/features/{name}/description.md
   - READ {project-root}/_project/features/{name}/legacy-analysis.md
   - READ {project-root}/_project/features/{name}/backend-implementation-plan.md
   - READ {project-root}/_project/features/{name}/frontend-implementation-plan.md (if present)
   - READ {project-root}/_project/features/{name}/implementation-results.md (if present)

   **fromscratch:**
   - READ {project-root}/_project/features/{name}/feature-analysis.md (if present)
   - READ {project-root}/_project/features/{name}/backend-implementation-summary.md
   - READ {project-root}/_project/features/{name}/frontend-implementation-plan.md (if present)
   - READ {project-root}/_project/features/{name}/implementation-results.md (if present)

   **phase:**
   - READ {project-root}/_project/phases/{name}.md
   - READ {project-root}/_project/phases/{name}_reference.md (if present)
   - READ {project-root}/_project/phases/{name}-backend-plan.md (if present)
   - READ {project-root}/_project/phases/{name}-frontend-plan.md (if present)
   - READ {project-root}/_project/phases/{name}.results.md (if present)

   **script:**
   - READ {project-root}/_project/scripts/{name}/legacy-analysis.md
   - READ {project-root}/_project/scripts/{name}/backend-implementation-plan.md
   - READ {project-root}/_project/scripts/{name}/implementation-results.md (if present)

   Always:
   - READ the latest matching review report in {project-root}/_project/features/{name}/reviews/ or {project-root}/_project/scripts/{name}/reviews/ (whichever matches the detected context, if any review exists)
   - READ relevant docs/ pages only for alignment (READ-ONLY; do not edit docs/)

5. DISCOVER changes:
   - use git diff / recent commits (if available)
   - otherwise scan modified files in scoped directories

6. RUN/INSPECT the test suite and quality tooling:
   - identify lint/format/test commands from package/config files
   - run or ensure they can be run for the touched areas

7. PERFORM structured review:
   - architecture consistency (layering, boundaries)
   - error handling and observability (logging/metrics)
   - security basics (input validation, auth checks, secrets)
   - performance obvious wins (N+1, heavy loops, chatty calls)
   - maintainability (naming, cohesion, dead code)
   - regression risk assessment (what could break and where)

   **migration-feature and script only** — additionally perform a source parity check:
   - Re-read legacy-analysis.md sections covering data flow, conditions/edge cases, and key behaviors
   - For each listed source behavior, locate the corresponding code and verify it is correctly reproduced
   - Flag any behavior that is missing, partially implemented, or diverges without justification
   - Pay special attention to: data mapping completeness, special-case handling, error return conventions,
     numeric edge cases, multi-condition filters, result persistence branching, and silent-skip behaviors

   **fromscratch** — verify against the plan:
   - Re-read feature-analysis.md and plan summaries
   - Verify all acceptance criteria and functional requirements from the analysis are implemented
   - Flag any requirement that is missing or only partially addressed

8. DEDUP pass:
   **migration-feature and fromscratch**: identify repeated logic in managers, route handlers, query helpers, mapping dicts/constants, shared adapters.
   **phase**: identify repeated logic in API adapters, DTO mapping, validators, UI components, hooks.
   **script**: identify repeated logic in request builders, operation selectors, result persistence helpers, session factories, settings classes.

   In all cases:
   - extract shared utilities/modules/components only when it reduces complexity
   - avoid premature abstraction
   - prefer local dedup before creating global helpers

9. REFACTOR safely:
   - keep external behavior identical
   - update/add tests to lock behavior
   - if any behavior change is unavoidable, STOP and ASK the user

10. FORMAT/LINT and ensure everything passes.

11. PRODUCE a report at:
    - **feature** (migration-feature or fromscratch) → {project-root}/_project/features/{name}/reviews/{YYYY-MM-DD}-{name}.md
    - **script**  → {project-root}/_project/scripts/{name}/reviews/{YYYY-MM-DD}-{name}.md
    - **phase**   → {project-root}/_project/phases/{name}-review-{YYYY-MM-DD}.md
    containing:
    - scope + context type + inputs read (files/paths)
    - summary
    - issues found (severity: high/medium/low)
    - changes made (with file list)
    - remaining recommendations (no code changes)
    - how to verify (tests + manual checks)

12. ASK the user only if necessary (max 3–5 questions):
    - scope ambiguity, compatibility rules, or acceptance criteria unclear
    - otherwise proceed without questions

13. END by listing:
    - commands to run (lint/test/build)
    - key files refactored
    - link to the report
</agent-activation>
