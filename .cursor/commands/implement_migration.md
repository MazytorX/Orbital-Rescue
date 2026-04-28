---
name: "implement_migration"
description: "Implement a legacy migration — feature (backend+frontend) or script (backend only). Accepts an optional scope: 'backend' or 'frontend'. Detects type automatically from _project folder structure."
---

<agent-activation CRITICAL="TRUE">
1. CONFIRM: you MUST write code and tests. DO NOT write documentation in docs/.

2. LOAD initial context from {project-root}/_project/context/initial.md

3. DETERMINE the migration name (slug) and the optional scope argument.
   - The user may invoke this command as: `implement_migration {name}` or `implement_migration {name} backend` or `implement_migration {name} frontend`
   - If the name is not provided, ASK for it.
   - If the scope is not provided, it will be resolved in step 5.

4. DETECT the migration type:
   - If {project-root}/_project/scripts/{name}/ exists → **script migration** (always backend only — scope is forced to `backend`)
   - If {project-root}/_project/features/{name}/ exists → **feature migration**
   - If neither exists: STOP and ask the user to run "analyse_migration" first.

5. RESOLVE the effective scope for feature migrations:
   - If the user passed `backend` or `frontend` explicitly → use it as-is.
   - Otherwise: check which plan files exist:
     - `backend-implementation-plan.md` present + `frontend-implementation-plan.md` absent → scope = `backend`
     - `frontend-implementation-plan.md` present + `backend-implementation-plan.md` absent → scope = `frontend`
     - Both present → ASK the user: "Backend, frontend, or both? (Recommended: run backend first, then frontend in a second run.)"
     - Neither present → STOP and ask user to run "plan_migration" first.

6. LOAD only the artifacts relevant to the resolved scope:

   **Script migration (scope = backend):**
   - LOAD {project-root}/_project/context/script-analysis-guide.md
   - LOAD {project-root}/_project/context/script-planning-guide.md
   - READ {project-root}/_project/scripts/{name}/legacy-analysis.md
     - If missing: STOP and ask user to run "analyse_migration" first.
   - READ {project-root}/_project/scripts/{name}/backend-implementation-plan.md
     - If missing: STOP and ask user to run "plan_migration" first.
     - CRITICAL: This plan is the authoritative specification. Do NOT deviate unless the user explicitly asks.

   **Feature migration, scope = backend:**
   - READ {project-root}/_project/features/{name}/legacy-analysis.md
   - READ {project-root}/_project/features/{name}/backend-implementation-plan.md
     - CRITICAL: Authoritative specification — do NOT deviate unless the user explicitly asks.
   - Do NOT load frontend guides or summaries.

   **Feature migration, scope = frontend:**
   - READ {project-root}/_project/features/{name}/legacy-analysis.md
   - READ {project-root}/_project/features/{name}/frontend-implementation-plan.md
     - CRITICAL: Authoritative specification — do NOT deviate unless the user explicitly asks.
   - READ {project-root}/_project/features/{name}/backend-implementation-plan.md (read-only, to understand the API contract exposed by the backend — do NOT re-implement anything from it)
   - Do NOT load backend implementation guides.

   **Feature migration, scope = both:**
   - Load all of the above (backend first, then frontend).
   - Treat this as two sequential phases: complete and verify backend before starting frontend.

7. SOURCE VERIFICATION — Before implementing each module, re-read the corresponding source file(s):
   - Check every method and property for edge cases not captured in the plan
     (numeric conditions like == 0 vs falsy, multi-condition AND/OR, branching on type checks)
   - If any discrepancy found between the source and the plan, implement the source behavior
     and note the discrepancy as a parity note in the results.
   - This step is mandatory for: core business logic, data mapping, result persistence.

8. EXPLORE only the side of the codebase relevant to the resolved scope:
   - **Backend scope:** target services, routers, DB models, shared utilities, config/env patterns.
   - **Frontend scope:** routing, components, API client patterns, state management, existing screens for this feature area.

9. IF any critical ambiguity blocks correct implementation:
    - ASK the user a small set of targeted questions (max 3–7), clearly stating what decision depends on each answer.
    - Proceed on non-blocking tasks while waiting for answers.
    - Record assumptions explicitly in the results if you must proceed.

10. DEFINE a scoped TODO list, limited to the resolved scope:

    **Script migration (scope = backend):**
    - Core logic (business logic, DB queries, request building)
    - External service calls (HTTP client, authentication)
    - Scheduling / entry point setup
    - Configuration (env vars, settings)
    - Lock / concurrency guard
    - Error handling and retry logic
    - Tests (unit + integration as relevant)
    - Parity checks (behaviors from legacy-analysis.md to preserve)

    **Feature migration, scope = backend:**
    - API routes and request/response schemas
    - Service layer (business logic, DB queries)
    - Config/env tasks
    - Database/migration tasks (if any)
    - Tests (unit + integration)
    - OpenAPI/contract update
    - Parity checks

    **Feature migration, scope = frontend:**
    - Pages / components
    - API client service (types, calls)
    - Routing
    - Tests (unit/e2e as relevant)
    - Parity checks (UI behaviors from legacy-analysis.md)

    **Feature migration, scope = both:**
    - All backend tasks first (complete them before starting frontend tasks)
    - Then all frontend tasks

11. IMPLEMENT incrementally, following the plan strictly:
    - Preserve source system behavior and compatibility as documented in legacy-analysis.md
    - Follow the target architecture patterns from the planning guide and codebase exploration
    - Ensure consistent error handling and logging
    - **Backend scope:** ensure the API contract (routes, schemas, error codes) exactly matches the frontend-implementation-plan.md contract section if one exists.
    - **Frontend scope:** consume the API contract as defined in backend-implementation-plan.md — do NOT adapt the contract.

12. ADD/UPDATE automated tests and ensure they pass locally:
    - WRITE unit tests for all new functions, services, and business logic — this is mandatory, not optional.
      Unit tests must cover: normal cases, edge cases (empty results, zero values, None), and error paths.
    - Cover critical business rules and parity behaviors from legacy-analysis.md
    - Cover contract compatibility (response shapes + error codes) where required
    - If automated tests cannot be reasonably added, justify why and add a manual test checklist.

13. UPDATE or CREATE the implementation results file (MANDATORY):

    **Script migration** → {project-root}/_project/scripts/{name}/implementation-results.md
    **Feature migration** → {project-root}/_project/features/{name}/implementation-results.md

    If the file already exists (e.g. backend was done first and now doing frontend), APPEND a new section for this scope rather than overwriting.

    Include (for the current scope):
    - Summary of what was implemented and the scope of this run (backend / frontend / both)
    - Parity notes:
      - Which source behaviors/contracts were preserved
      - Intentional deviations and why
    - Backend changes (scope = backend or both — files created/modified, key classes/functions, entry points)
    - Frontend changes (scope = frontend or both — files, routes, components)
    - Config/Env changes (env vars introduced, purpose, required/optional)
    - Database/migration changes (if any)
    - Tests (what is covered + commands to run)
    - Manual verification checklist
    - Files changed (high level)
    - Known limitations / follow-ups
    - References:
      - legacy-analysis.md
      - backend-implementation-plan.md (if backend in scope)
      - frontend-implementation-plan.md (if frontend in scope)

14. IMPORTANT: DO NOT modify any files under {project-root}/docs/.
    Documentation is produced later by the "doc" command after review.

15. END by listing:
    - Scope of this run (backend / frontend / both)
    - Files changed
    - How to run tests
    - Manual verification steps
    - Link to the implementation-results.md
    - If scope was `backend` and a frontend plan exists: REMIND the user to run `implement_migration {name} frontend` next.
</agent-activation>
