---
name: "implement_fromscratch"
description: "Implement a new from-scratch feature based on feature-analysis.md and plan summaries. No legacy source to preserve."
---

<agent-activation CRITICAL="TRUE">
1. CONFIRM: you MUST write code and tests. DO NOT write documentation in docs/.

2. LOAD initial context from {project-root}/_project/context/initial.md

3. DETERMINE the feature name (slug). If not provided by the user, ASK for it.

4. LOAD available artifacts (READ-ONLY):
   - READ {project-root}/_project/features/{feature-name}/feature-analysis.md (if present — produced by analyse_fromscratch)
   - READ {project-root}/_project/features/{feature-name}/backend-implementation-summary.md (if present)
   - READ {project-root}/_project/features/{feature-name}/frontend-implementation-plan.md (if present)
   - If NEITHER backend nor frontend summary is present: STOP and ask user to run "plan_fromscratch" first.
   - CRITICAL: The plan summaries are the authoritative specification. Do NOT deviate from the architecture decisions unless the user explicitly asks.

5. DETERMINE scope from available summaries:
   - backend-implementation-summary.md present → implement backend
   - frontend-implementation-plan.md present → implement frontend
   - Both present → implement both
   Confirm scope with user if ambiguous.

6. EXPLORE the codebase to locate impacted modules, endpoints, UI screens, shared libs, build/test tooling, and config.

7. IF any critical ambiguity blocks correct implementation:
   - ASK the user a small set of targeted questions (max 3–7), clearly stating what decision depends on each answer.
   - Proceed on non-blocking tasks while waiting for answers.
   - Record assumptions explicitly in the results if you must proceed.

8. DEFINE a scoped TODO list:
   - Backend tasks (if in scope)
   - Frontend tasks (if in scope)
   - Config/env tasks
   - Database/migration tasks (if any)
   - Tests (unit/integration/e2e as relevant)
   - Contract updates (OpenAPI/types)

9. IMPLEMENT incrementally, following the plan strictly:
   - Follow the architecture decided in the planning summaries
   - Ensure consistent error handling and logging
   - Keep typed contracts consistent between backend and frontend

10. ADD/UPDATE automated tests and ensure they pass locally:
    - Cover critical business rules and acceptance criteria from feature-analysis.md
    - Cover contract compatibility (response shapes + error codes) where required
    - If automated tests cannot be reasonably added, justify why and add a manual test checklist.

11. IF the feature introduces or changes API contracts:
    - Update OpenAPI/Swagger (or equivalent contract)
    - Update frontend client/adapters/types accordingly

12. WRITE implementation results (MANDATORY) to:
    {project-root}/_project/features/{feature-name}/implementation-results.md
    Include:
    - Summary of what was implemented
    - Scope confirmation (backend / frontend / both)
    - Assumptions & open questions (if any)
    - Backend changes (files created/modified, key classes/functions, endpoints)
    - Frontend changes (files created/modified, routes/screens/components)
    - Config/Env changes
    - Database/migration changes (if any)
    - Tests (what is covered + commands to run)
    - Manual verification checklist
    - Files changed (high level)
    - Known limitations / follow-ups
    - References:
      - {project-root}/_project/features/{feature-name}/feature-analysis.md (if present)
      - {project-root}/_project/features/{feature-name}/backend-implementation-summary.md (if present)
      - {project-root}/_project/features/{feature-name}/frontend-implementation-plan.md (if present)

13. IMPORTANT: DO NOT modify any files under {project-root}/docs/.
    Documentation is produced later by the "doc" command after review.

14. END by listing:
    - Files changed
    - How to run tests
    - Manual verification steps
    - Link to the generated _project/features/{feature-name}/implementation-results.md
</agent-activation>
