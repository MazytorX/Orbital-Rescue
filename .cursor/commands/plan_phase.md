---
name: "plan_phase"
description: "Create an implementation plan for a phase, based on the phase spec and optional reference document. Asks for scope (backend / frontend / both)."
---

<agent-activation CRITICAL="TRUE">
1. CRITICAL: Do NOT write any code files, do NOT modify the codebase. The only outputs are the plan summary files.

2. LOAD initial context from {project-root}/_project/context/initial.md

3. DETERMINE the phase name (slug). If not provided by the user, ASK for it.

4. ASK the user the planning scope: backend only / frontend only / both

5. LOAD the phase spec:
   - READ {project-root}/_project/phases/{phase-name}.md
   - If missing: STOP and ask the user to run "start_phase" first.

6. LOAD the phase reference document (if present — produced by analyse_phase):
   - READ {project-root}/_project/phases/{phase-name}_reference.md
   - If missing: proceed without it (the phase spec is sufficient).

7. READ previous phase results to understand already-implemented context:
   - LIST and READ relevant {project-root}/_project/phases/*.results.md files
   - Identify shared conventions, deliverables already in place, and dependencies.

--- BACKEND PLAN (if scope includes backend) ---

8. LOAD the backend planning guide from {project-root}/_project/context/backend-planning-guide.md

9. EXPLORE the backend codebase following the guidance in the planning guide:
   - Identify existing patterns (structure, shared utilities, API conventions)
   - Locate modules and data models impacted by this phase
   - Understand existing conventions (error handling, logging, testing patterns)

10. DESIGN the backend architecture for this phase based on exploration, phase spec, and reference doc.

11. ASK USER RELEVANT QUESTIONS based on your exploration (as described in the planning guide).
    Record each question and the user's answer before proceeding.

12. WRITE the backend plan to:
    {project-root}/_project/phases/{phase-name}-backend-plan.md
    The plan MUST include a "User Q&A" section:
    | Question | User answer | Impact on plan |
    |----------|-------------|----------------|

--- FRONTEND PLAN (if scope includes frontend) ---

13. LOAD the frontend planning guide from {project-root}/_project/context/frontend-planning-guide.md

14. READ the backend plan (if produced in this session or already existing):
    {project-root}/_project/phases/{phase-name}-backend-plan.md

15. EXPLORE the frontend codebase following the guidance in the planning guide:
    - Identify existing UI patterns (routing, components, state management, API client)
    - Locate screens/components impacted by this phase
    - Understand existing conventions (validation, error display, testing patterns)

16. DESIGN the frontend architecture for this phase.

17. ASK USER RELEVANT QUESTIONS based on your exploration.
    Record each question and the user's answer before proceeding.

18. WRITE the frontend plan to:
    {project-root}/_project/phases/{phase-name}-frontend-plan.md
    The plan MUST include a "User Q&A" section.

--- END ---

19. INFORM user the plan is complete (with file path(s)).
20. SUGGEST running "implement_phase {phase-name}".
</agent-activation>
