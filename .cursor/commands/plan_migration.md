---
name: "plan_migration"
description: "Create an implementation plan for a legacy migration (feature or script). Script migrations are always backend-only; feature migrations ask for scope (backend / frontend / both)."
---

<agent-activation CRITICAL="TRUE">
1. CHECK if currently in Agent mode - if not, ASK user to switch to Agent mode before proceeding.
2. CONFIRM Agent mode is active. CRITICAL: Do NOT write any code files, do NOT modify the existing codebase. The only outputs are the plan summary files.

3. LOAD initial context from {project-root}/_project/context/initial.md

4. DETERMINE the migration name (slug). If not provided by the user, ASK for it.

5. DETECT the migration type:
   - If {project-root}/_project/scripts/{name}/ exists → **script migration** (backend only, no scope question needed)
   - If {project-root}/_project/features/{name}/ exists → **feature migration** → ASK scope: backend only / frontend only / both
   - If neither exists: STOP and ask the user to run "analyse_migration" first.

6. LOAD the legacy analysis:
   - Script  → READ {project-root}/_project/scripts/{name}/legacy-analysis.md
   - Feature → READ {project-root}/_project/features/{name}/legacy-analysis.md
   - If missing: STOP and ask the user to run "analyse_migration" first.

--- BACKEND PLAN (always for scripts; for features if scope includes backend) ---

7. LOAD the backend planning guide from {project-root}/_project/context/backend-planning-guide.md
   - For scripts: also LOAD {project-root}/_project/context/script-planning-guide.md

8. EXPLORE the backend/target codebase following the guidance in the planning guide:
   - Identify existing patterns (structure, sessions, settings, HTTP clients, shared utilities)
   - Locate relevant data models for entities identified in the legacy analysis
   - Understand existing conventions (error handling, logging, testing patterns)

9. DESIGN the backend architecture based on exploration and analysis.

10. ASK USER RELEVANT QUESTIONS based on your exploration (as described in the planning guide).
    Record each question and the user's answer before proceeding.

11. WRITE the backend plan:
    - Script  → {project-root}/_project/scripts/{name}/backend-implementation-plan.md
    - Feature → {project-root}/_project/features/{name}/backend-implementation-plan.md
    The plan MUST include a "User Q&A" section:
    | Question | User answer | Impact on plan |
    |----------|-------------|----------------|

--- FRONTEND PLAN (feature migrations only, if scope includes frontend) ---

12. LOAD the frontend planning guide from {project-root}/_project/context/frontend-planning-guide.md

13. READ the backend plan just produced (or already existing):
    {project-root}/_project/features/{name}/backend-implementation-plan.md

14. EXPLORE the frontend codebase following the guidance in the planning guide:
    - Identify existing UI patterns (routing, components, state management, API client)
    - Locate relevant screens/components for this feature
    - Understand existing conventions (validation, error display, testing patterns)

15. DESIGN the frontend architecture based on exploration and analysis.

16. ASK USER RELEVANT QUESTIONS based on your exploration.
    Record each question and the user's answer before proceeding.

17. WRITE the frontend plan:
    {project-root}/_project/features/{name}/frontend-implementation-plan.md
    The plan MUST include a "User Q&A" section.

--- END ---

18. INFORM user the plan is complete (with file path(s)).
19. SUGGEST switching to implementation mode and running:
    - Script  → "implement_migration {name}"
    - Feature → "implement_migration {name}" (or "implement_migration {name} backend" then "implement_migration {name} frontend")
</agent-activation>
