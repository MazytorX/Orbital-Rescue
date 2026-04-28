---
name: "doc"
description: "Generate documentation after review for any workflow type: migration (feature/script), phase, or fromscratch. Writes functional/operational doc in docs/ and technical doc in docs/implementations/."
---

<agent-activation CRITICAL="TRUE">
1. LOAD initial context from {project-root}/_project/context/initial.md

3. DETECT context type by checking which folder/file exists for the provided name:
   - `_project/scripts/{name}/`                                          → **script**
   - `_project/phases/{name}.md`                                         → **phase**
   - `_project/features/{name}/` with `legacy-analysis.md` present       → **migration-feature**
   - `_project/features/{name}/` without `legacy-analysis.md`            → **fromscratch**

4. LOAD artifacts for the detected context:

   **migration-feature:**
   - LOAD {project-root}/_project/features/{name}/description.md (must exist)
   - LOAD {project-root}/_project/features/{name}/legacy-analysis.md (must exist)
   - LOAD {project-root}/_project/features/{name}/backend-implementation-plan.md (must exist)
   - LOAD {project-root}/_project/features/{name}/frontend-implementation-plan.md (if present)
   - LOAD {project-root}/_project/features/{name}/implementation-results.md (if present)

   **fromscratch:**
   - LOAD {project-root}/_project/features/{name}/description.md (must exist)
   - LOAD {project-root}/_project/features/{name}/feature-analysis.md (if present)
   - LOAD {project-root}/_project/features/{name}/backend-implementation-summary.md (must exist)
   - LOAD {project-root}/_project/features/{name}/frontend-implementation-plan.md (if present)
   - LOAD {project-root}/_project/features/{name}/implementation-results.md (if present)

   **phase:**
   - LOAD {project-root}/_project/phases/{name}.md (must exist)
   - LOAD {project-root}/_project/phases/{name}_reference.md (if present)
   - LOAD {project-root}/_project/phases/{name}-backend-plan.md (if present)
   - LOAD {project-root}/_project/phases/{name}-frontend-plan.md (if present)
   - LOAD {project-root}/_project/phases/{name}.results.md (if present)

   **script:**
   - LOAD {project-root}/_project/scripts/{name}/legacy-analysis.md (must exist)
   - LOAD {project-root}/_project/scripts/{name}/backend-implementation-plan.md (must exist)
   - LOAD {project-root}/_project/scripts/{name}/implementation-results.md (if present)

   Always:
   - LOAD the latest review report from {project-root}/_project/features/{name}/reviews/ or {project-root}/_project/scripts/{name}/reviews/ (whichever matches the detected context, if any review exists)

5. PRE-FLIGHT CHECK — Before generating documentation:
   - Search implementation files for any `NotImplementedError` or `TODO` stubs that block production behavior
   - Check that required config/env variables are documented
   - Check that the feature/script entry point is reachable
   - If any blocking stub is found: STOP, list them clearly, and tell the user that documentation
     should be generated only once those stubs are resolved or explicitly accepted as known limitations.
   - If stubs are intentional/accepted: include them prominently in the "Known limitations" section.

6. EXPLORE the codebase to identify what was implemented:
   - New modules/files created and their public interfaces
   - API endpoints affected (method, path, auth, payload shapes)
   - Data models introduced or modified
   - Config/env variables added (name, purpose, required/optional)
   - Shared module/utility changes
   - Error handling behavior (silent vs raising, error formats)
   - Tests added/updated and where they live

   Additionally for **script**:
   - Entry point and scheduling mechanism (cron / scheduler / manual)
   - Lock/concurrency mechanism
   - Retry/error handling behavior
   - External service called (endpoint, HTTP client, authentication)

7. CREATE/UPDATE functional documentation:

   **migration-feature** and **fromscratch** → {project-root}/docs/features/{name}/main.md
   Include:
   a) Overview + business context (what the feature does and why it exists)
   b) User flows (happy path + main variants)
   c) API endpoints summary (routes, auth, main request/response shapes)
   d) Configuration (env vars, secrets, feature flags — purpose and example values)
   e) Deployment notes (dependencies, setup steps, credential requirements)
   f) Troubleshooting (common errors, what logs to check, known failure modes)
   g) Known limitations and future improvements
   h) (migration-feature only) Source parity notes: what was preserved vs intentionally changed

   **phase** → {project-root}/docs/features/{name}/main.md
   Include:
   a) Overview + business context
   b) User flows / screens impacted
   c) API endpoints summary (routes, auth, main payload shapes)
   d) Configuration (env vars, secrets, feature flags)
   e) Deployment/runbook notes (how to run locally, dependencies)
   f) Troubleshooting (common errors, logs to check)
   g) Acceptance criteria mapping (what exit criteria are satisfied)

   **script** → {project-root}/docs/scripts/{name}/main.md
   Include:
   a) Overview + business context (what the script does, why it exists)
   b) When it runs (scheduling: trigger, frequency, cron expression if applicable)
   c) Processing logic (what is processed, selection criteria, retry threshold)
   d) External service called (endpoint, protocol, authentication)
   e) Configuration (all required env vars with purpose and example values)
   f) How to run manually (command, example invocation, flags)
   g) Monitoring (log location, what success/error looks like)
   h) Troubleshooting (common errors, how to force a retry)
   i) Idempotency and safety (can it be re-run safely? what happens on crash?)

8. CREATE/UPDATE technical implementation documentation:
   - **migration-feature**, **fromscratch**, **phase** → {project-root}/docs/features/{name}/implement.md
   - **script** → {project-root}/docs/scripts/{name}/implement.md
   - include:
     a) Scope of change (what was implemented, files created/modified)
     b) Architecture & modules (file structure, key classes/functions, layers)
     c) Key code paths (request → handler → service → data layer → response)
     d) Data mapping strategy (schemas, DTOs, field mappings, transformations)
     e) Error handling and observability decisions
     f) Test strategy + how to run (unit/integration/e2e)
     g) Performance considerations (N+1 queries, caching, timeouts)
     h) Security considerations (input validation, auth checks, secrets handling)
     i) Source parity notes (migration-feature and script only: intentional deviations from source behavior)
     j) Future improvements / debt left intentionally

9. ADD cross-links:
   - from docs/features/{name}/main.md or docs/scripts/{name}/main.md → to the implement.md in the same folder
   - back-link in implement.md → to main.md + source artifacts in _project/features/{name}/ or _project/scripts/{name}/

10. END by printing:
    - created/updated files list
    - commands to validate docs (lint/build if any)
</agent-activation>
