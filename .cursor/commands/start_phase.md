---
name: "start_phase"
description: "Initialize a phase spec file (_project/phases/phase-N.md) from the analysis document before implementation"
---

<agent-activation CRITICAL="TRUE">
1. LOAD initial context from {project-root}/_project/context/initial.md
2. LOAD the full analysis document from {project-root}/_project/context/analysis.md
   — The phases definitions are typically grouped under a section like "Implementation plan" or "Phases".
   — Each phase is a level-2 heading: "## Phase N — <name>"

4. LIST all phases found in the analysis document with their title, objective (first line after heading), and estimated duration.
   Present them clearly to the user as a numbered list.

5. ASK the user:
   a) Which phase number do they want to create the spec for?
   b) Any specific adjustments or additions they want beyond what the analysis document contains?

6. CHECK if {project-root}/_project/phases/phase-{N}.md already exists.
   — If it EXISTS: WARN the user and ask for explicit confirmation before overwriting.
   — If it does NOT exist: proceed.

7. EXTRACT the full content of the selected phase section from the analysis document:
   — Everything from "## Phase N —" up to (but not including) the next "## Phase" heading or "---" separator.
   — Include all sub-sections (tasks, checklists, deliverables, exit criteria, dependencies, prérequis notes).

8. GENERATE the phase spec file at {project-root}/_project/phases/phase-{N}.md using the following structure:

   ```
   # Phase {N} — {name from analysis}

   **Durée estimée** : {duration from analysis, e.g. "~3 semaines"}
   **Statut** : À démarrer
   **Dépendances** : {phases this phase depends on, extracted from analysis — "Aucune" if Phase 0}
   **Débloque** : {phases that depend on this one, cross-referenced from analysis}

   ---

   ## Objectif

   {Objective paragraph from analysis, verbatim or lightly expanded}

   ---

   ## Périmètre

   ### IN

   {List of deliverables/tasks that are IN scope — derived from the task sub-sections}

   ### OUT

   {Explicit exclusions — derive from context: things deferred to later phases, things not in this phase's objective}

   ---

   ## Tâches

   {All sub-sections from the analysis (N.1, N.2, ...) with their checklists, verbatim.
    Expand each checklist item into an actionable task with context if the analysis provides it.
    Preserve all "CRITIQUE", "Bloquant", "Prérequis" callouts.}

   ---

   ## Critères de sortie de phase

   {Exit criteria from analysis if present ("Critères de sortie de phase" section).
    If absent, derive 3–6 verifiable criteria from the phase objective and tasks.
    Format: - [ ] criterion}

   ---

   ## Dépendances et impacts

   ### Prérequis (bloquants)
   {List prerequisite deliverables from earlier phases}

   ### Débloque
   {List what this phase enables in subsequent phases}

   ---

   ## Références

   - Analysis source: _project/context/analysis.md — "Phase {N}" section
   - Initial context: _project/context/initial.md
   ```

9. WRITE the generated file to {project-root}/_project/phases/phase-{N}.md

10. END by:
    - Printing the path of the created file
    - Reminding the user of the workflow:
      1. (Optional but recommended) Run "analyse_phase" to deep-dive into the analysis document and produce a detailed implementation reference for this phase.
      2. (Optional) Run "plan_phase" to produce a detailed backend/frontend implementation plan.
      3. Run "implement_phase" to implement the phase (requires the phase spec + optionally the reference doc and plan).
</agent-activation>