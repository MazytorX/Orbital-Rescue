---
name: "intake"
description: "Take raw project inputs (notes, tickets, API docs, schemas, meetings) and produce _project/context/analysis.md — the structured analysis document that feeds the rest of the pipeline (start_phase, analyse_phase, plan_phase…)."
disable-model-invocation: true
---

<agent-activation CRITICAL="TRUE">

## PHASE 0 — INITIALISATION

1. CRITICAL: Do NOT write any code. Do NOT modify any existing codebase. The only output is `_project/context/analysis.md` (and optionally `_project/context/initial.md`).

2. CHECK if `{project-root}/_project/context/initial.md` exists.
   - If YES: LOAD it. Extract project name, tech stack, team conventions, and codebase paths.
   - If NO: ASK the user to briefly describe the project context:
     - Project name
     - Target tech stack (language, framework, infra)
     - Main codebase location(s), if any
     - Team/coding conventions to follow, if known
     OFFER to write `_project/context/initial.md` with the provided info before continuing.

3. CHECK if `{project-root}/_project/context/analysis.md` already exists.
   - If YES: WARN the user clearly — "Un fichier analysis.md existe déjà. Il sera remplacé."
     ASK for explicit confirmation (yes/no) before proceeding.
   - If NO: proceed.

4. CREATE `{project-root}/_project/context/` if it does not already exist.

---

## PHASE 1 — COLLECTE DES INPUTS BRUTS

5. PRESENT the following checklist to the user and ask them to provide everything available.
   For each item provided, READ the content before continuing.

   ```
   Inputs disponibles pour l'analyse ? (fournis ce que tu as)

   □ Ticket(s) / user stories / issues  →  colle le texte ou donne le chemin
   □ Notes de réunion / brief oral / email de cadrage
   □ Documentation API tierce           →  PDF, Swagger/OpenAPI, Postman, exemples d'appels
   □ Schémas ou modèles de données      →  SQL, ERD, JSON schema, descriptions textuelles
   □ Codebase legacy ou existante       →  chemin vers le dossier
   □ Codebase cible (si existante)      →  chemin vers le dossier
   □ Diagrammes d'architecture          →  ASCII, descriptions, exports draw.io
   □ Contraintes explicites             →  deadline, budget, infra imposée, équipe
   □ Pré-analyse ou notes déjà rédigées →  chemin ou texte collé
   ```

6. For EACH item provided:
   - READ the file or ingest the pasted content
   - CONFIRM with a one-line summary: "✓ [item] chargé — [résumé en 1 ligne]"
   - If a path does not exist or a file is unreadable: WARN and ask for correction or skip.

7. SUMMARIZE the loaded material in a short "Matériau disponible" recap before moving on:
   - List each loaded source and its type
   - Note any obvious gaps (e.g. "Aucune documentation API fournie")

---

## PHASE 2 — DÉTERMINATION DU MODE

8. ANALYZE all loaded material to determine the project mode.
   Apply the following decision rules:

   **integration** — priorité haute si :
   - Une API tierce est documentée (endpoints, auth, payload)
   - Le but est d'interfacer un système existant avec un système externe
   - Il n'y a pas de système legacy à retirer/remplacer

   **migration** — priorité haute si :
   - Un codebase legacy est fourni OU des contraintes de rétrocompatibilité existent
   - Le but est de remplacer ou moderniser un système existant
   - Des notions AS-IS / TO-BE, de bascule ou de dette technique apparaissent

   **greenfield** — par défaut si aucun des signaux ci-dessus n'est dominant :
   - Nouveau service, nouvelle feature, nouveau produit
   - Pas de legacy significatif, pas d'API tierce centrale

   ⚠️ Un projet peut combiner plusieurs modes (ex: migration + intégration API tierce).
   Dans ce cas: CHOOSE the dominant mode and note the secondary mode explicitly.

9. PRESENT to the user:
   - Mode détecté : **{mode}**
   - Justification : [2–3 phrases expliquant pourquoi]
   - (si mode secondaire détecté) : "Note : ce projet comporte également un aspect {mode2}"
   ASK for confirmation or correction before proceeding.

---

## PHASE 3 — CHARGEMENT DU GUIDE DE MÉTHODOLOGIE

10. LOAD the methodology guide corresponding to the confirmed mode:
    - integration → READ `{cursor-commands-root}/guides/intake_guide_integration.md`
    - migration   → READ `{cursor-commands-root}/guides/intake_guide_migration.md`
    - greenfield  → READ `{cursor-commands-root}/guides/intake_guide_greenfield.md`

    Where `{cursor-commands-root}` is the parent directory of the `commands/` folder this command lives in.
    If the guide file is not found: continue without it and use the embedded questions below.

---

## PHASE 4 — QUESTIONS CIBLÉES PAR MODE

11. ASK the targeted questions for the confirmed mode.
    - SKIP any question already clearly answered by the loaded material.
    - For each question asked, RECORD the user's answer explicitly before proceeding.
    - Maximum 8–10 questions total. Prioritize blocking decisions.
    - If a question is partially answered: state what you already know and ask only for the missing part.

    === MODE: integration ===

    a) Quel problème cette intégration résout-elle pour l'utilisateur ou le métier ?
       [skip if answered by ticket/brief]
    b) Quelle partie du système existant va consommer cette intégration ? Qui appelle quoi ?
    c) Quelles sont les opérations / cas d'usage principaux à supporter ?
       (créer, lire, mettre à jour, déclencher un événement…)
    d) Quel est le flux de données : qu'est-ce qui part vers l'API externe, qu'est-ce qui revient, qu'est-ce qui est persisté localement ?
    e) Quel est le mécanisme d'authentification de l'API tierce ? Y a-t-il des quotas, rate limits ou contraintes de volumétrie ?
    f) Que se passe-t-il si l'API externe est indisponible ou renvoie une erreur ? (tolérance, retry, fallback, circuit breaker ?)
    g) Y a-t-il des transformations ou contraintes sur les données échangées ? (formats de champs, enums, champs requis vs optionnels, encodage…)
    h) Y a-t-il des contraintes réglementaires, de sécurité ou de confidentialité sur les données échangées ?

    === MODE: migration ===

    a) Qu'est-ce qui déclenche cette migration ? (driver métier, dette technique, fin de support d'une dépendance…)
       [skip if answered by brief/ticket]
    b) Qu'est-ce qui doit être préservé à l'identique ? (comportement, données, contrats API, UX…)
    c) Qu'est-ce qui peut ou doit être amélioré, simplifié ou abandonné dans la nouvelle version ?
    d) Qui consomme le système actuel ? Ces consommateurs peuvent-ils être mis à jour simultanément ou faut-il maintenir la rétrocompatibilité ?
    e) Quelle est la stratégie de bascule envisagée ? (big-bang, migration progressive, exécution en parallèle, feature flag…)
    f) Quelle est la tolérance à l'interruption de service pendant la migration ?
    g) Y a-t-il des enjeux de migration de données ? (changements de schéma, transformation, volumétrie, irréversibilité…)
    h) Qu'est-ce qui définit "terminé" — quelle condition doit être vraie pour décommissionner l'ancien système ?

    === MODE: greenfield ===

    a) Quel problème ce projet résout-il ? Qui sont les utilisateurs ?
       [skip if answered by brief/ticket]
    b) Quels sont les flux utilisateurs principaux ? (happy path + variantes importantes)
    c) Quelles données doivent être persistées ? Quelles sont les entités principales ?
    d) Qui consomme les APIs exposées ? (frontend interne, partenaires externes, services internes…)
    e) Quelles sont les exigences non fonctionnelles ? (performance, sécurité, scalabilité, disponibilité, observabilité)
    f) Y a-t-il des dépendances sur des services internes existants ou une infrastructure déjà en place ?
    g) Quels sont les éléments explicitement hors périmètre pour la v1 ?
    h) Qu'est-ce qui définit "terminé" pour une v1 livrable ?

---

## PHASE 5 — EXPLORATION DU CODEBASE (si applicable)

12. If a codebase path was provided in Phase 1 (legacy or target), EXPLORE it READ-ONLY.
    Focus only on what is relevant to the project mode. Do NOT do a full audit.

    === integration ===
    - Locate where external service integrations are typically structured (HTTP clients, adapters)
    - Identify auth handling and secrets management patterns already in use
    - Identify data models that will interact with the new integration
    - Check for retry logic, circuit breaker, or error handling patterns
    - Note relevant shared utilities (HTTP client config, logging, monitoring hooks)

    === migration ===
    - Map the AS-IS entry points (main modules, routes, scripts, scheduled tasks)
    - Document main data models and their relationships
    - List all external dependencies (APIs called, services consumed)
    - Identify undocumented behavior or tight coupling that could complicate migration
    - Spot shared logic that must be preserved vs. logic that is a candidate for cleanup
    - Note the current delivery/deployment mechanism (Docker, scripts, CI/CD)

    === greenfield ===
    - Only if a target codebase exists: identify conventions and patterns to follow
    - Look for reusable utilities, shared modules, infrastructure already available
    - Understand project structure (layers, module boundaries, testing approach)

13. PRODUCE a "Constatations codebase" section from this exploration:
    - Key modules and their roles
    - Patterns/conventions to follow or to supersede
    - Any discrepancy between loaded documentation and actual code → flag as ⚠️

---

## PHASE 6 — SYNTHÈSE ET PRODUCTION DU DOCUMENT

14. SYNTHESIZE all material from phases 1–5:
    - User answers from Phase 4
    - Loaded raw material from Phase 1
    - Codebase findings from Phase 5
    Resolve all resolvable ambiguities. For unresolved ones: mark explicitly as "⚠️ À préciser".

15. APPLY the document structure from the loaded methodology guide (Phase 3).
    If no guide was loaded, use the fallback structures below.

    ---
    FALLBACK STRUCTURE — integration
    ---
    # Analyse — {project name}
    > Objectif · Ticket de référence · Date · Statut

    ## 1. Contexte métier
      ### 1.1 Problématique
      ### 1.2 Objectifs (liste numérotée)
      ### 1.3 Liens & ressources

    ## 2. Architecture technique
      ### 2.1 Vue d'ensemble (ASCII diagram)
      ### 2.2 Composants impliqués et rôles
      ### 2.3 Stack technique

    ## 3. Spécifications API tierce
      ### 3.1 Authentification
      ### 3.2 Environnements (test / staging / production)
      ### 3.3 Endpoints
        #### {Endpoint N} — {nom}
          - Méthode & URL
          - Headers requis
          - Body / paramètres
          - Réponse (codes, payload)
          - Codes d'erreur et leur signification
      ### 3.4 Rate limits & quotas
      ### 3.5 Comportements asynchrones / webhooks (si applicable)

    ## 4. Modèle de données
      ### 4.1 Entités à créer / modifier
      ### 4.2 Mapping champs locaux ↔ champs API tierce
      ### 4.3 Contraintes et validations

    ## 5. Flux de processus
      ### 5.1 Flux nominal (happy path) — séquence step-by-step
      ### 5.2 Flux d'erreur et comportements attendus
      ### 5.3 Cas limites identifiés

    ## 6. Règles métier
      (liste numérotée : RG-01, RG-02…)

    ## 7. Sécurité & authentification
      ### 7.1 Gestion des secrets
      ### 7.2 Données sensibles échangées
      ### 7.3 Contrôles d'accès côté interne

    ## 8. Plan d'implémentation par phases
      ### Phase 0 — Préparation (~{durée})
        Objectif · Tâches · Critères de sortie · Dépendances
      ### Phase N — {nom} (~{durée})
        Objectif · Tâches · Critères de sortie · Dépendances
      ### Récapitulatif des dépendances entre phases (tableau)

    ## 9. Questions ouvertes & hypothèses
      - [ ] {question} — impact si non résolue : {impact}

    ---
    FALLBACK STRUCTURE — migration
    ---
    # Analyse — Migration {project name}
    > Document de référence pour la migration. Contexte, AS-IS, TO-BE.

    ## 1. Contexte & objectifs
      ### 1.1 Contexte (pourquoi migrer)
      ### 1.2 Périmètre fonctionnel (inclus / exclu)
      ### 1.3 Objectifs mesurables
      ### 1.4 Hypothèses & contraintes

    ## 2. État des lieux (AS-IS)
      ### 2.1 Architecture actuelle (diagram)
      ### 2.2 API actuelle
      ### 2.3 Intégrations actuelles (une sous-section par intégration)
      ### 2.4 Livraison & exploitation
      ### 2.5 Monitoring et observabilité
      ### 2.6 Sécurité
      ### 2.7 Performance et dimensionnement
      ### 2.8 Synthèse des points critiques AS-IS

    ## 3. Architecture cible (TO-BE)
      ### 3.1 Vision et principes architecturaux
      ### 3.2 Architecture globale TO-BE (diagram)
      ### 3.3 Composants détaillés (une sous-section par composant)
      ### 3.4 Base de données
      ### 3.5 Infrastructure et déploiement
      ### 3.6 Monitoring et observabilité TO-BE
      ### 3.7 Sécurité TO-BE
      ### 3.8 Comparaison AS-IS vs TO-BE (tableau)
      ### 3.9 Bénéfices attendus
      ### 3.10 Risques et mitigations

    ## 4. Plan d'implémentation par phases
      ### Phase 0 — Préparation (~{durée})
      ### Phase N — {nom} (~{durée})
        Objectif · Tâches (checklist) · Critères de sortie · Dépendances
      ### 4.N Récapitulatif des dépendances entre phases (tableau)
      ### 4.N+1 Points de décision critiques

    ## 5. Notes importantes
      ### 5.1 Points bloquants & décisions en attente
      ### 5.2 Risques techniques identifiés
      ### 5.3 Hypothèses posées (à valider)
      ### 5.4 Questions ouvertes
      ### 5.5 Décisions d'architecture prises

    ## 6. Ressources & références
      APIs / systèmes externes · Codebase · Environnements · Stack · Contacts · Glossaire

    ---
    FALLBACK STRUCTURE — greenfield
    ---
    # Analyse — {project name}

    ## 1. Vue d'ensemble
      ### 1.1 Objectif et contexte
      ### 1.2 Utilisateurs cibles
      ### 1.3 Périmètre (inclus / exclu)

    ## 2. Flux utilisateurs
      ### 2.1 Flux nominal (happy path)
      ### 2.2 Variantes principales
      ### 2.3 Cas d'erreur importants

    ## 3. Exigences fonctionnelles
      ### 3.1 Explicites (tirées des inputs)
      ### 3.2 Dérivées (implicites identifiées)

    ## 4. Contrats API
      (un sous-section par endpoint : méthode, auth, request, response, erreurs)

    ## 5. Modèle de données
      ### 5.1 Entités et champs
      ### 5.2 Relations et contraintes

    ## 6. Règles métier et validations
      (liste numérotée : RG-01, RG-02…)

    ## 7. Exigences non fonctionnelles
      Performance · Sécurité · Observabilité · Scalabilité

    ## 8. Conventions codebase à suivre
      (depuis l'exploration du codebase cible, si applicable)

    ## 9. Hors périmètre v1

    ## 10. Plan d'implémentation par phases
      ### Phase 0 — Préparation
      ### Phase N — {nom} (~{durée})
        Objectif · Tâches · Critères de sortie · Dépendances

    ## 11. Questions ouvertes & hypothèses
      - [ ] {question} — impact : {impact}

---

## PHASE 7 — VÉRIFICATION ET ÉCRITURE

16. VERIFY the document before writing:
    - Every phase in "Plan d'implémentation" has: objective, task list, exit criteria, dependencies.
    - No section is left with placeholder content — if information is truly unknown, mark it "⚠️ À préciser : [what needs to be clarified]".
    - All Q&A from Phase 4 are reflected somewhere in the document.
    - Open questions count is reasonable (≤ 10). More than 10 open questions = the analysis is not ready.
    - ASCII diagrams are present for architecture sections (even rough ones are better than none).

17. WRITE the final document to:
    `{project-root}/_project/context/analysis.md`

18. PRINT a completion summary:
    ```
    ✅ analysis.md créé
    Mode         : {mode}
    Sections     : {count}
    Phases       : {phase list with names and durations}
    Questions ouvertes : {count}
    Fichier      : _project/context/analysis.md
    ```

19. If open questions > 3:
    LIST them explicitly and recommend resolving them before moving to `start_phase`.

20. SUGGEST next steps:
    - "Lance `start_phase` pour initialiser le spec de la Phase 0 ou de la Phase 1."
    - If codebase exploration was skipped: "Tu peux relancer `analyse_intake` en fournissant le chemin du codebase pour enrichir l'analyse."
    - If `initial.md` was created in step 2: "Pense à compléter `_project/context/initial.md` avec les guides de planification backend/frontend."

</agent-activation>
