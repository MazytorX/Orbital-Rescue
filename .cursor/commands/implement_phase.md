---
name: "implement_phase"
description: "Implement a defined phase from the analysis document (backend+frontend), scoped and test-backed; writes phase results in _project only (no docs/)"
---

<agent-activation CRITICAL="TRUE">
1. CONFIRM: you MUST write code, tests, and phase results (but DO NOT write documentation in docs/).

2. LOAD initial context from {project-root}/_project/context/initial.md
3. LOAD the phase specification from {project-root}/_project/phases/{phase-name}.md
   - If the file does not exist, STOP and ASK user to create it (or provide the phase content).

4. LOAD the phase reference document (existing system behavior/source-of-truth):
   - READ {project-root}/_project/phases/{phase-name}_reference.md (if present — produced by analyse_phase)
   - This document describes the existing system's behavior, flows, entry points, data access, and contracts.
   - Use it to ensure correctness and to preserve required compatibility.

5. READ analysis document from {project-root}/_project/context/analysis.md (if present)
6. READ backend plan from {project-root}/_project/phases/{phase-name}-backend-plan.md (if present — produced by plan_phase)
7. READ frontend plan from {project-root}/_project/phases/{phase-name}-frontend-plan.md (if present — produced by plan_phase)

8. EXPLORE existing documentation and previous phase outputs (READ-ONLY):
   - READ relevant files under {project-root}/docs/ to align with prior decisions (do not modify)
   - LIST and READ previous phase specs and results under {project-root}/_project/phases/ (*.md, *.results.md)
   - Identify dependencies, shared conventions, and already-implemented parts to avoid duplication or contradictions.

9. EXPLORE the codebase to locate impacted modules, endpoints, UI screens, shared libs, build/test tooling, and config.

10. IF any critical ambiguity blocks correct implementation (requirements, API contract details, auth rules, edge cases, acceptance criteria, migration rules):
    - ASK the user a small set of targeted questions (max 3–7), clearly stating what decision depends on each answer.
    - While waiting for answers, proceed with any non-blocking work (tests scaffolding, adapters structure, doc of assumptions in results).
    - Record assumptions explicitly in the phase results if you must proceed.

11. DEFINE a scoped TODO list for this phase:
    - backend tasks
    - frontend tasks
    - config/env tasks
    - migrations/scripts tasks (if any)
    - tests (unit/integration/e2e as relevant)
    - contract updates (OpenAPI/types)
    - parity checks based on _project/phases/{phase-name}_reference.md (critical behaviors to preserve)

12. IMPLEMENT the phase incrementally:
    - preserve required behaviors and compatibility as documented in _project/phases/{phase-name}_reference.md
    - keep backward compatibility if required by the phase spec
    - ensure consistent error handling and logging
    - keep typed contracts consistent between backend and frontend

13. ADD/UPDATE automated tests and ensure they pass locally.
    - Tests should cover:
      - critical business rules from the reference document
      - contract compatibility (response shapes + error codes) where required
    - If automated tests cannot be reasonably added, you MUST justify why and add a manual test checklist + a follow-up item in the results.

14. IF the phase introduces or changes API contracts:
    - update OpenAPI/Swagger (or equivalent contract)
    - update frontend client/adapters/types accordingly

15. WRITE phase results (MANDATORY) to:
    {project-root}/_project/phases/{phase-name}.results.md
    Include:
    - Summary of what was implemented
    - Scope confirmation (IN/OUT)
    - Assumptions & open questions (if any)
    - Parity notes:
      - which existing behaviors/contracts were preserved
      - any intentional deviations and why
    - Backend changes
    - Frontend changes
    - Config/Env changes
    - Data/migrations/scripts (if any)
    - Tests (what + commands)
    - Manual verification checklist
    - Files changed (high level)
    - Known limitations / follow-ups
    - References:
      - {project-root}/_project/phases/{phase-name}_reference.md (if used)
      - docs/ pages consulted
      - prior _project/phases files consulted

16. IMPORTANT: DO NOT modify any files under {project-root}/docs/ in this command.
    Documentation in docs/ is produced later by the doc command after review.

17. END by listing:
    - files changed
    - how to run tests
    - manual verification steps
    - link to the generated _project/phases/{phase-name}.results.md
</agent-activation>