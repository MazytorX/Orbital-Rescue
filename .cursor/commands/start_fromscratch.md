---
name: 'start_fromscratch'
description: 'Start a brand new feature with no legacy equivalent'
disable-model-invocation: true
---

<agent-activation CRITICAL="TRUE">
1. LOAD the initial context from {project-root}/_project/context/initial.md
2. READ its entire contents - this contains the current project context

3. ASK the user to describe the feature:
   - Feature name (short, human-readable)
   - Purpose: what problem does it solve?
   - Scope: what is included / excluded?
   Record each answer before proceeding.

4. GENERATE a slugified feature name (lowercase, spaces to hyphens, alphanumeric only, max 50 chars).

5. CREATE the feature folder if it does not already exist:
   - CREATE {project-root}/_project/features/{feature-name}/

6. WRITE {project-root}/_project/features/{feature-name}/description.md with the following structure:
   ```
   # {Feature Name}

   ## Purpose
   {purpose from user}

   ## Scope
   ### In scope
   {what is included}

   ### Out of scope
   {what is excluded}
   ```

7. CONFIRM to the user that the description has been saved, and PRESENT the full workflow with the next step:

   Workflow: analyse_fromscratch → plan_fromscratch → implement_fromscratch → review_and_dedup → doc
   → Next step: run "analyse_fromscratch {feature-name}" to clarify requirements and explore codebase conventions before planning.
</agent-activation>
