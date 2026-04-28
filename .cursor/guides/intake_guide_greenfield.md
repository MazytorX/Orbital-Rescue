# Guide — Analyse greenfield (mode : greenfield)

> Ce guide est chargé automatiquement par `intake` lorsque le mode `greenfield` est détecté.  
> Il fournit la méthodologie pour partir d'une idée ou d'un brief et produire une analyse structurée et implémentable.

---

## 1. Objectif de ce mode

Une analyse greenfield part d'une page (presque) blanche. L'enjeu n'est pas de documenter l'existant, mais de **transformer un besoin flou en spécification implémentable** — avec des contrats d'API clairs, un modèle de données, des règles métier explicites, et un plan de phases réaliste.

**Critères d'une bonne analyse greenfield :**
- Le "pourquoi" est aussi clairement défini que le "quoi"
- Les flux utilisateurs sont décrits du déclencheur jusqu'à la confirmation
- Les contrats d'API sont suffisamment précis pour générer les types sans relire l'analyse
- Le périmètre v1 est délimité et défendu (ce qui est hors scope est aussi important que ce qui est dedans)
- Le plan de phases est réaliste et chaque phase livre quelque chose de démontrable

---

## 2. Méthodologie d'élicitation des besoins

### 2.1 Ancrer dans le problème avant la solution

Avant de parler de features ou d'endpoints, s'assurer de comprendre :
- Quel problème précis ce projet résout-il ? (pas "améliorer l'expérience", mais le problème concret)
- Qui souffre de ce problème aujourd'hui ? Comment le contourne-t-il ?
- Quelle est la définition de succès ? (mesurable en comportement utilisateur ou en métrique)

Ces réponses orientent les décisions de priorité pendant tout le développement.

### 2.2 Identifier les utilisateurs et leurs contextes

Pour chaque type d'utilisateur (persona) :
- Qui est-il ? (rôle, contexte d'usage, niveau de technicité)
- À quelle fréquence utilise-t-il le système ? (quotidien / hebdo / ponctuel)
- Depuis quel contexte ? (navigateur desktop, mobile, API directe, script automatisé…)
- Quelle est son attente principale en termes de latence / fiabilité ?

### 2.3 Construire les flux utilisateurs

Pour chaque flux, documenter :
1. Le déclencheur (qui fait quoi pour lancer le flux)
2. Les préconditions (ce qui doit être vrai pour que le flux soit possible)
3. Les étapes (numbered, du côté utilisateur — pas de l'implémentation)
4. Le résultat attendu (qu'est-ce que l'utilisateur obtient ?)
5. Les variantes (conditions alternatives : données manquantes, autorisations insuffisantes…)

Ne pas mélanger le flux utilisateur avec l'implémentation technique. "L'utilisateur clique sur 'Envoyer'" est un flux. "Le handler POST /orders/ appelle le service OrderService" est une décision d'implémentation.

### 2.4 Dériver les exigences fonctionnelles des flux

Pour chaque étape de flux, extraire :
- Les données nécessaires (ce que le système doit connaître pour réaliser cette étape)
- Les règles de validation (qu'est-ce qui rend une donnée acceptable ou non ?)
- Les règles métier (calculs, déductions, seuils, conditions de traitement…)
- Les effets de bord (notifications, logs, mises à jour d'autres entités…)

### 2.5 Distinguer exigences explicites vs dérivées

Les exigences **explicites** viennent directement du brief / ticket / utilisateur.

Les exigences **dérivées** sont celles que l'analyse fait apparaître mais qui n'ont pas été dites :
- Ex. "L'utilisateur peut créer une commande" → dérivé : "Il faut une gestion des doublons si l'utilisateur recharge la page"
- Ex. "Les emails sont envoyés à la confirmation" → dérivé : "Un mécanisme de queue ou de retry est nécessaire si l'envoi échoue"

Documenter les dérivées séparément pour qu'elles soient validées par le porteur du projet.

---

## 3. Définir les contrats API

### 3.1 Partir des flux, pas du schéma de données

Chaque endpoint répond à un besoin utilisateur identifié dans les flux. Éviter de créer des endpoints CRUD génériques sans les rattacher à un cas d'usage.

Pour chaque endpoint :
- Quel flux ou quelle étape de flux cet endpoint sert-il ?
- Qui l'appelle ? (frontend interne, partenaire externe, autre service, script…)
- Quelle est la règle d'authentification / autorisation ?

### 3.2 Structure minimale d'un contrat d'API

```
{METHOD} {/chemin/{paramètre}}

Authentification : {Bearer JWT / API Key / None}
Autorisation : {rôle(s) requis}

Request :
  Path params   : {liste avec type et contrainte}
  Query params  : {liste avec type, requis/optionnel, valeur par défaut}
  Body          : {schéma JSON — champs, types, nullable, exemple}

Réponse succès :
  Code : {2xx}
  Body : {schéma JSON}

Réponses d'erreur :
  400 : {condition déclenchante}
  401 : {condition}
  403 : {condition}
  404 : {condition}
  422 : {validation échouée — quels champs}
  500 : {condition — ne jamais exposer le stack trace}
```

### 3.3 Décider des conventions dès l'analyse

Décisions à prendre et documenter :
- Format des dates : ISO 8601 ? Timestamp Unix ?
- Pagination : offset/limit ? cursor-based ? taille de page par défaut ?
- Format des erreurs : quelle structure ? (code, message, detail…)
- Versioning API : /v1/ dans l'URL ? header Accept-Version ?
- Nommage : camelCase ou snake_case dans les payloads ?

Une fois ces conventions choisies, elles s'appliquent à tous les endpoints.

---

## 4. Modèle de données

### 4.1 Identifier les entités à partir des flux

Chaque "objet métier" qui apparaît dans plusieurs flux est probablement une entité. Pour chaque entité :
- Quelles données la décrivent ? (attributs)
- Quel est son cycle de vie ? (créée quand, mise à jour quand, archivée / supprimée comment ?)
- Qui peut la créer / lire / modifier / supprimer ? (CRUD par rôle)
- Y a-t-il des états ? (statut machine : DRAFT → PENDING → CONFIRMED → CANCELLED)

### 4.2 Définir les relations

Pour chaque relation entre entités :
- Cardinalité : 1-1 / 1-N / N-N
- Intégrité référentielle : que se passe-t-il si l'entité parent est supprimée ?
- Sens de navigation : depuis quelle entité accède-t-on à l'autre ?

### 4.3 Identifier les données sensibles

- Y a-t-il des données personnelles (RGPD) ? → Documenter la base légale et la durée de conservation
- Y a-t-il des données financières ou médicales ? → Documenter les contraintes de sécurité
- Quels champs ne doivent jamais apparaître dans les logs ?

---

## 5. Exigences non fonctionnelles

Ne pas traiter les NFR comme des cases à cocher génériques. Pour chaque domaine, poser les questions concrètes :

### Performance
- Quel est le temps de réponse acceptable pour les endpoints critiques ? (P95, P99)
- Quel est le volume prévu (requêtes / jour, utilisateurs simultanés) ?
- Y a-t-il des pics prévisibles ? (fin de mois, événements métier, cron…)

### Sécurité
- Mécanisme d'authentification : JWT / OAuth2 / session / API key ?
- Granularité des autorisations : RBAC / ABAC / simple boolean ?
- Données à chiffrer au repos vs en transit ?
- Audit trail requis ? Sur quelles opérations ?

### Observabilité
- Logs structurés obligatoires (format JSON, trace ID…)
- Métriques à exposer : latence, taux d'erreur, business metrics (ex. "commandes créées / heure")
- Alerting : sur quels seuils ? Qui est notifié ?
- Tracing distribué : si plusieurs services impliqués

### Scalabilité et résilience
- Le service doit-il être sans état (stateless) pour scalabilité horizontale ?
- Tolérance aux pannes : que se passe-t-il si la base de données est temporairement injoignable ?
- Circuit breaker / bulkhead nécessaires ?

---

## 6. Structure de livrable attendue

```markdown
# Analyse — {nom du projet}

> **Objectif** : {une phrase}
> **Date** : {date}
> **Statut** : {En cours / Finalisée}

---

## Table des matières
{auto-générée}

---

## 1. Vue d'ensemble  (obligatoire)

### 1.1 Objectif et contexte
{Quel problème est résolu ? Pourquoi maintenant ? Contexte métier.}

### 1.2 Utilisateurs cibles
| Persona | Rôle | Contexte d'usage | Fréquence |
|---|---|---|---|
| {nom} | {rôle} | {contexte} | {fréquence} |

### 1.3 Périmètre
**Inclus dans la v1 :**
- {fonctionnalité 1}
- {fonctionnalité 2}

**Hors périmètre v1 (explicitement exclu) :**
- {item — justification courte}

---

## 2. Flux utilisateurs  (obligatoire)

### 2.1 {Nom du flux principal}
**Déclencheur** : {qui fait quoi}
**Préconditions** : {ce qui doit être vrai}

Étapes :
1. {Utilisateur} {action}
2. Le système {réaction}
3. …
N. {Utilisateur} reçoit {résultat}

**Variantes :**
- {Condition X} → {comportement alternatif}
- {Condition Y} → {comportement alternatif}

{Répéter 2.N pour chaque flux identifié}

---

## 3. Exigences fonctionnelles  (obligatoire)

### 3.1 Explicites
- EF-01 : {exigence tirée directement du brief}
- EF-02 : {exigence}

### 3.2 Dérivées
- ED-01 : {exigence implicite identifiée par l'analyse} — ⚠️ À valider avec le porteur
- ED-02 : {exigence}

---

## 4. Contrats API  (obligatoire)

### Conventions générales
- Format des dates : {ISO 8601 / timestamp}
- Pagination : {offset-limit / cursor}
- Format des erreurs : `{"code": "...", "message": "...", "detail": {...}}`
- Nommage payload : {camelCase / snake_case}

### 4.{N} {METHOD} /{chemin}
**Cas d'usage** : {quel flux cet endpoint supporte}
**Auth** : {mécanisme + rôle requis}

**Request :**
{schéma}

**Réponse succès ({code}) :**
{schéma}

**Erreurs :**
| Code | Condition |
|---|---|
| 400 | {condition} |
| 401 | {condition} |
| 404 | {condition} |

---

## 5. Modèle de données  (obligatoire)

### 5.1 {NomEntité}
| Champ | Type | Nullable | Contrainte | Description |
|---|---|---|---|---|
| id | UUID | non | PK | Identifiant unique |
| {champ} | {type} | oui/non | {contrainte} | {description} |

**Cycle de vie** : {créée quand → mise à jour quand → supprimée/archivée comment}
**États** : {DRAFT → PENDING → … si machine à états}

### 5.2 Relations
| Entité A | Relation | Entité B | Intégrité |
|---|---|---|---|
| {A} | N → 1 | {B} | CASCADE / RESTRICT / SET NULL |

---

## 6. Règles métier et validations  (obligatoire)

- RG-01 : {règle — ex. "Un utilisateur ne peut pas créer plus de 5 commandes par jour"}
- RG-02 : {règle}
…

---

## 7. Exigences non fonctionnelles

### Performance
- Latence cible endpoint critique : {Pxx ≤ XXX ms}
- Volumétrie prévue : {N requêtes/jour, M utilisateurs simultanés}

### Sécurité
- Auth : {mécanisme}
- Autorisation : {granularité}
- Données sensibles : {liste + mesures}
- Audit trail : {oui/non — sur quelles opérations}

### Observabilité
- Logs structurés : {format}
- Métriques exposées : {liste}
- Alerting : {seuils et canaux}

### Scalabilité
- Stratégie : {stateless / avec état / autre}
- Tolérance aux pannes : {comportement si dépendance indisponible}

---

## 8. Conventions codebase à suivre
{Extraites de l'exploration du codebase cible — laisser vide si pas de codebase existant}

- Architecture : {patterns à suivre}
- Tests : {où ils vivent, patterns utilisés}
- Gestion d'erreurs : {format standard}
- Logging : {librairie, format}

---

## 9. Hors périmètre v1

- {item 1 — pourquoi exclu et quand envisageable}
- {item 2}

---

## 10. Plan d'implémentation par phases  (obligatoire)

### Phase 0 — Préparation (~{durée})
**Objectif** : Mettre en place la structure du projet et les fondations sans logique métier.
**Tâches :**
- [ ] Initialiser le projet (structure, dépendances, CI/CD basique)
- [ ] Mettre en place l'authentification et les middlewares transverses
- [ ] Créer les modèles de données + première migration
- [ ] Scaffold des endpoints (routes définies, handlers vides retournant 501)
- [ ] Mettre en place les tests de base (healthcheck, auth)
**Critères de sortie :**
- [ ] Le projet démarre localement sans erreur
- [ ] L'authentification fonctionne (token valide accepté, invalide rejeté)
- [ ] Les migrations s'appliquent sans erreur
**Dépendances :** Aucune

### Phase {N} — {nom} (~{durée})
**Objectif** : {objectif — livrable démontrable}
**Tâches :**
- [ ] {tâche 1}
- [ ] {tâche 2}
**Critères de sortie :**
- [ ] {critère vérifiable}
**Dépendances :** Phase {N-1}

### Récapitulatif des dépendances

| Phase | Dépend de | Débloque |
|---|---|---|
| Phase 0 | — | Toutes |
| Phase 1 | Phase 0 | Phase 2 |

---

## 11. Questions ouvertes & hypothèses

- [ ] **{Question 1}** — impact si non résolue avant Phase {N} : {impact}
- [ ] **{Hypothèse 1}** — posée pour avancer : {hypothèse} — à valider avec : {qui}
```

---

## 7. Anti-patterns à éviter

| Anti-pattern | Pourquoi c'est problématique | À faire à la place |
|---|---|---|
| Périmètre flou ("tout ce qui est nécessaire") | Scope creep garanti | Lister explicitement l'exclus et défendre ce choix |
| Contrats d'API trop vagues ("renvoie les données de l'utilisateur") | L'implémenteur invente la structure → incohérences | Schéma précis champ par champ |
| Exigences dérivées non documentées | Surprises à l'implémentation qui rallongent les phases | Section dédiée "Exigences dérivées" à valider |
| NFR génériques ("le système doit être rapide") | Impossible à valider | Chiffres concrets (P95 ≤ 200ms, 1000 req/s…) |
| Plan de phases sans livrable démontrable | Phases théoriques impossibles à valider | Chaque phase se termine par quelque chose de démontrable |
| Modèle de données incomplet | Champs découverts à l'implémentation → migrations de schema en urgence | Chaque entité documentée champ par champ dès l'analyse |

---

## 8. Checklist qualité du livrable

- [ ] Le problème résolu est clairement énoncé (pas juste la solution)
- [ ] Les personas / utilisateurs sont définis
- [ ] Le périmètre v1 est délimité avec des exclusions explicites
- [ ] Au moins 2 flux utilisateurs sont documentés (happy path + au moins 1 variante)
- [ ] Les exigences dérivées sont séparées des explicites et marquées "à valider"
- [ ] Chaque endpoint a : méthode, URL, auth, request, réponse succès, codes d'erreur
- [ ] Les conventions API (dates, pagination, erreurs, nommage) sont définies
- [ ] Chaque entité a son tableau de champs complet + cycle de vie
- [ ] Les règles métier sont numérotées (RG-01, RG-02…)
- [ ] Les NFR ont des valeurs concrètes (pas de formulations vagues)
- [ ] La Phase 0 est toujours présente (fondations avant logique métier)
- [ ] Chaque phase a un livrable démontrable comme critère de sortie
- [ ] Les questions ouvertes sont ≤ 10, avec impact et responsable identifié
