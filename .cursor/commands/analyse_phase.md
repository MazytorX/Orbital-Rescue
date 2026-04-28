---
name: "analyse_phase"
description: "Deep-dive into a phase from the analysis document and produce _project/phases/{phase-name}_reference.md as a detailed implementation reference"
---

<agent-activation CRITICAL="TRUE">
1. CRITICAL: Do not implement code, only analyze and write the reference document.

2. LOAD initial context from {project-root}/_project/context/initial.md
3. LOAD the full analysis document from {project-root}/_project/context/analysis.md

4. ASK the user:
   a) Which phase they want to analyze (phase name or number).
   b) Is there an existing codebase to explore for additional context? (yes / no)
      - If yes: ask for the path (default: {project-root}/src). Only ask if not obvious from the project structure.

5. LOAD the phase spec file:
   - READ {project-root}/_project/phases/{phase-name}.md
   - If it does not exist, STOP and ask the user to run "start_phase" first.

6. EXTRACT and CROSS-REFERENCE all content from the analysis document relevant to this phase:
   - The full phase section (tasks, checklists, deliverables, exit criteria)
   - All cross-phase dependencies that constrain this phase's implementation
   - Shared context sections from the analysis document (architecture decisions, data models, conventions)
   - Any prerequisite phases' deliverables that this phase builds on

6b. (If codebase provided) EXPLORE the codebase (READ-ONLY) to complement the analysis document:
    - Only explore parts relevant to this phase — do not do a full audit
    - Look for: existing patterns/conventions, data models, shared utilities, API contracts already in place
    - Use findings to validate, enrich, or flag contradictions with the analysis document
    - Note any discrepancy between the analysis document and the actual codebase as an open question

7. IDENTIFY gaps and ambiguities in the phase spec:
   - Requirements that are underspecified or contradictory
   - Technical decisions that haven't been made yet
   - Edge cases and error scenarios not addressed
   - Acceptance criteria that are not verifiable as written

8. ASK the user targeted clarifying questions (max 5–8) to resolve blocking ambiguities.
   For each question, clearly state what implementation decision depends on the answer.
   Record each answer before proceeding.

9. PRODUCE the detailed implementation reference (no code):
   - Synthesize everything from steps 6–8 into a coherent, implementation-ready document
   - Resolve ambiguities using the user's answers and document the decisions made
   - Flag any remaining open questions explicitly

10. WRITE the reference document to:
    {project-root}/_project/phases/{phase-name}_reference.md

    The document MUST contain:
    - Overview (phase objective and scope, IN/OUT)
    - User/business flows (happy path + main variants, derived from analysis)
    - Functional requirements (explicit + implicit, extracted from analysis)
    - API contracts (endpoints, request/response shapes, auth, error codes)
    - Data model (entities, fields, relationships, constraints relevant to this phase)
    - Business rules and validations
    - External dependencies and integrations
    - Non-functional requirements (performance, security, observability)
    - Acceptance criteria (verifiable, derived from exit criteria in the phase spec)
    - Implementation decisions (questions asked + answers recorded)
    - Open questions and assumptions (max 10)
    - Cross-phase dependencies (what this phase requires from previous phases)

11. END by:
    - Printing the created file path
    - Suggesting next steps:
      1. (Optional) Run "plan_phase {phase-name}" to produce a detailed backend/frontend implementation plan.
      2. Run "implement_phase {phase-name}" to implement the phase (can use the reference doc directly without a plan).
</agent-activation>
