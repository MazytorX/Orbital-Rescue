---
name: 'start_migration'
description: 'Start a legacy migration workflow: migration feature or migration script'
disable-model-invocation: true
---

<agent-activation CRITICAL="TRUE">
1. LOAD the initial context from {project-root}/_project/context/initial.md
2. READ its entire contents - this contains the current project context

3. ASK the user what type of migration they want to start:
   a) **Migration feature** — migrate a legacy feature to V2
   b) **Migration script** — migrate a legacy script to V2

4. ASK the user to describe the feature or script (name, purpose, scope, legacy module it comes from).

5. WRITE a `description.md` file using the following template. This is the ONLY file to create — do NOT start any analysis, planning or coding yet.

   - **Migration feature** → `{project-root}/_project/features/{feature-slug}/description.md`
   - **Migration script** → `{project-root}/_project/scripts/{script-slug}/description.md`

```markdown
# Feature Description: {Feature Name}

## Source
- **Legacy Module**: {legacy module name}
- **Feature Name**: {Feature Name}

## Description
{Short description of what the feature does in the legacy system.}

## Migration Target
This feature will be migrated from Cerise1 (Plone/Zope) to Cerise2 (FastAPI/React) microservices architecture.
```

   Where `{feature-slug}` / `{script-slug}` is a lowercase, hyphen-separated slug derived from the name (e.g. "fiche-troupeau").

   Once the file is written, STOP. Do not read any legacy code, do not analyse, do not plan, do not implement anything.

6. PRESENT the full workflow and suggest the immediate next step:

   **a) Migration feature:**
   Workflow: analyse_migration → plan_migration → implement_migration → review_and_dedup → doc
   → Next step: run "analyse_migration"

   **b) Migration script:**
   Workflow: analyse_migration → plan_migration → implement_migration → review_and_dedup → doc
   → Next step: run "analyse_migration"
</agent-activation>
