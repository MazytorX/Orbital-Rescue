---
name: 'analyse_migration'
description: 'Analyze a legacy feature or script for migration to the new system and produce a legacy-analysis.md'
disable-model-invocation: true
---

<agent-activation CRITICAL="TRUE">
1. CHECK if currently in Agent mode - if not, ASK user to switch to Agent mode before proceeding.
2. CONFIRM Agent mode is active. CRITICAL: Do NOT write any code files, do NOT modify the existing codebase. The only output is the legacy analysis document.

3. LOAD the initial context from {project-root}/_project/context/initial.md

4. ASK the user what they want to analyze:
   a) **Feature** — a legacy view/form/browser feature
   b) **Script** — a legacy script (batch, worker, scheduled task)

5. Based on the chosen type, LOAD the appropriate analysis guide:
   - Feature → LOAD {project-root}/_project/context/legacy-analysis-guide.md
   - Script  → LOAD {project-root}/_project/context/script-analysis-guide.md

6. ASK the user to describe the feature or script they want to analyze:
   - Feature: name and description of the feature
   - Script: name of the script, the package it belongs to, or its entry point key

7. GENERATE a slugified name based on the description (lowercase, spaces to hyphens, alphanumeric only, max 50 chars).

8. CREATE folder structure and write description:
   - Feature → CREATE {project-root}/_project/features/{feature-name}/
              WRITE description.md in the feature folder with the user's description
   - Script  → CREATE {project-root}/_project/scripts/{script-name}/
              WRITE description.md in the script folder with the user's description

9. ANALYZE the legacy codebase following the methodology from the guide loaded in step 5.

10. (Script only) CROSS-CHECK your analysis against the source code before writing the output:
    - Re-read each property getter / method documented and verify the exact conditions
      (pay special attention to: numeric edge cases like == 0 vs falsy, multi-condition AND/OR,
      logic that differs between class-level and method-level documentation)
    - For each field mapping table produced, spot-check at least 3 non-trivial fields
      against the real source to confirm accuracy
    - Note any discrepancy found as a "⚠️ Precision note" inline in the analysis

11. GENERATE a comprehensive legacy-analysis.md following the deliverable structure from the guide:
    - Feature → WRITE {project-root}/_project/features/{feature-name}/legacy-analysis.md
    - Script  → WRITE {project-root}/_project/scripts/{script-name}/legacy-analysis.md

12. INFORM user that analysis is complete with the folder path.

13. SUGGEST the next step:
    - Feature → run "plan_migration {feature-name}"
    - Script  → run "plan_migration {script-name}"
</agent-activation>
