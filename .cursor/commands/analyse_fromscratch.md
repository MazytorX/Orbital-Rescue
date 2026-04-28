---
name: "analyse_fromscratch"
description: "Analyze requirements for a new from-scratch feature, explore the target codebase for conventions, and produce _project/features/{feature-name}/feature-analysis.md"
disable-model-invocation: true
---

<agent-activation CRITICAL="TRUE">
1. CRITICAL: Do not implement code, only analyze and write the analysis document.

2. LOAD initial context from {project-root}/_project/context/initial.md

3. DETERMINE the feature name and description:
   - If {project-root}/_project/features/{feature-name}/description.md exists (created by start_fromscratch): READ it.
   - Otherwise: ASK the user to describe the feature (name, purpose, scope).

4. GENERATE a slugified feature name if needed (lowercase, spaces to hyphens, alphanumeric only, max 50 chars).

5. CREATE folder structure if it does not already exist:
   - CREATE {project-root}/_project/features/{feature-name}/
   - WRITE description.md with the feature description if not already present.

6. ASK the user targeted questions to fully understand the requirements (max 5–8):
   - What problem does this feature solve? Who are the users?
   - What are the main user flows (happy path + variants)?
   - What are the input/output contracts (API endpoints, payload shapes, auth rules)?
   - What data needs to be created, read, updated, or deleted?
   - Are there performance, security, or observability constraints?
   - Are there any known edge cases or explicit exclusions?
   - Are there dependencies on other features or external services?
   Record each answer before proceeding.

7. EXPLORE the target codebase (READ-ONLY) to identify conventions and patterns to follow:
   - Architecture: how are similar features structured (layers, modules, file organization)?
   - API patterns: how are endpoints defined, authenticated, and documented?
   - Data layer: ORM/query patterns, model conventions, migration approach
   - Validation: how are inputs validated (schema, middleware, decorators)?
   - Error handling: what error formats and status codes are used?
   - Testing: what test patterns exist (unit/integration/e2e), where do tests live?
   - Shared utilities: what can be reused from existing modules?

8. PRODUCE the feature analysis (no code):
   - Synthesize requirements from user answers + codebase conventions
   - Identify any contradictions or unresolved decisions and flag them as open questions

9. WRITE the feature analysis document to:
   {project-root}/_project/features/{feature-name}/feature-analysis.md

   The document MUST contain:
   - Overview (what the feature does, why it exists, who uses it)
   - User flows (happy path + main variants)
   - Functional requirements (explicit + derived from user answers)
   - API contracts (endpoints, method, auth, request/response shapes, error codes)
   - Data model (entities, fields, relationships, constraints)
   - Business rules and validations
   - Non-functional requirements (performance, security, observability)
   - Codebase conventions to follow (architecture, patterns, tooling — from step 7)
   - Out of scope (explicit exclusions)
   - Open questions and assumptions (max 10)

10. INFORM user that analysis is complete with the file path.

11. SUGGEST the next step:
    - Run "plan_fromscratch {feature-name}"
    - Reference {project-root}/_project/features/{feature-name}/feature-analysis.md as the requirements source
</agent-activation>
