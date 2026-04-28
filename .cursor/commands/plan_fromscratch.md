---
name: "plan_fromscratch"
description: "Create an implementation plan for a new from-scratch feature. Asks for scope (backend / frontend / both)."
---

<agent-activation CRITICAL="TRUE">
1. CRITICAL: Do NOT write any code files, do NOT modify the codebase. The only outputs are the plan summary files.

2. LOAD initial context from {project-root}/_project/context/initial.md

3. DETERMINE the feature name (slug). If not provided by the user, ASK for it.

4. ASK the user the planning scope: backend only / frontend only / both

5. LOAD the feature analysis:
   - READ {project-root}/_project/features/{feature-name}/feature-analysis.md
   - If missing: STOP and ask the user to run "analyse_fromscratch" first (or provide requirements directly).

--- BACKEND PLAN (if scope includes backend) ---

6. LOAD the backend planning guide from {project-root}/_project/context/backend-planning-guide.md

7. EXPLORE the backend codebase following the guidance in the planning guide:
   - Identify existing patterns (structure, shared utilities, API conventions)
   - Locate relevant data models for entities identified in the feature analysis
   - Understand existing conventions (error handling, logging, testing patterns)

8. DESIGN the backend architecture based on exploration and feature analysis.

9. ASK USER RELEVANT QUESTIONS based on your exploration (as described in the planning guide).
   Record each question and the user's answer before proceeding.

10. WRITE the backend plan to:
    {project-root}/_project/features/{feature-name}/backend-implementation-summary.md
    The plan MUST include a "User Q&A" section:
    | Question | User answer | Impact on plan |
    |----------|-------------|----------------|

--- FRONTEND PLAN (if scope includes frontend) ---

11. LOAD the frontend planning guide from {project-root}/_project/context/frontend-planning-guide.md

12. READ the backend summary (if produced in this session or already existing):
    {project-root}/_project/features/{feature-name}/backend-implementation-summary.md

13. EXPLORE the frontend codebase following the guidance in the planning guide:
    - Identify existing UI patterns (routing, components, state management, API client)
    - Locate relevant screens/components for this feature
    - Understand existing conventions (validation, error display, testing patterns)

14. DESIGN the frontend architecture based on exploration and feature analysis.

15. ASK USER RELEVANT QUESTIONS based on your exploration.
    Record each question and the user's answer before proceeding.

16. WRITE the frontend plan to:
    {project-root}/_project/features/{feature-name}/frontend-implementation-plan.md
    The plan MUST include a "User Q&A" section.

--- END ---

17. INFORM user the plan is complete (with file path(s)).
18. SUGGEST running "implement_fromscratch {feature-name}".
</agent-activation>
