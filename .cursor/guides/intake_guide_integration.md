# Guide — Analyse d'intégration (mode : integration)

> Ce guide est chargé automatiquement par `intake` lorsque le mode `integration` est détecté.  
> Il fournit la méthodologie détaillée, les anti-patterns à éviter, et la structure de livrable attendue.

---

## 1. Objectif de ce mode

Une analyse d'intégration documente l'ajout d'une interface avec un **système tiers** (API externe, service partenaire, librairie métier) dans un système existant. Elle doit permettre à un développeur de commencer l'implémentation sans avoir à relire la documentation API tierce — tout ce qui est nécessaire doit se trouver dans le document produit.

**Critères d'une bonne analyse d'intégration :**
- Zéro ambiguïté sur les contrats d'API (URL, méthode, headers, payload, réponse, erreurs)
- Flux nominal et flux d'erreur tous deux documentés
- Toutes les règles métier extraites de la documentation API et du brief
- Modèle de données local clairement défini (ce qui est stocké et pourquoi)
- Stratégie d'erreur explicitée (retry, fallback, circuit breaker)
- Secrets et auth documentés sans exposer les valeurs

---

## 2. Méthodologie d'analyse

### 2.1 Lire la documentation API tierce en premier

Avant de poser des questions à l'utilisateur, extraire de la documentation API :

- La liste exhaustive des endpoints disponibles
- Le mécanisme d'authentification (Basic Auth, OAuth2, API Key, JWT, mTLS…)
- Les formats de données (JSON, XML, multipart, binaire…)
- Les codes de réponse utilisés et leur signification précise
- Les contraintes de volumétrie (rate limits, pagination, taille max des payloads)
- Les environnements disponibles (sandbox, staging, production) et leurs URLs
- Les comportements asynchrones (callbacks, webhooks, polling)
- La gestion du versioning de l'API (v1, v2, headers Accept-Version…)

### 2.2 Identifier les endpoints réellement nécessaires

Tous les endpoints d'une API tierce ne sont pas nécessairement utilisés. Partir des cas d'usage identifiés et remonter vers les endpoints requis :

```
Cas d'usage : "Créer une commande d'expédition"
  → POST /orders/
  → réponse contient l'orderReference

Cas d'usage : "Récupérer l'étiquette PDF"
  → GET /orders/{orderReference}/labels/{format}
  → réponse binaire PDF

Cas d'usage : "Suivre le colis"
  → GET /tracking/item/{itemCode}
```

Ne documenter en détail **que** les endpoints effectivement utilisés.

### 2.3 Cartographier les flux de données

Pour chaque endpoint utilisé, documenter le flux complet :

```
Entrée locale → Transformation → Appel API → Réponse → Transformation → Stockage local
```

Questions à se poser systématiquement :
- Quelles données locales alimentent cet appel ? (entité, champ par champ)
- Les formats correspondent-ils directement ou faut-il transformer ? (dates, enums, encodage)
- Que stocke-t-on de la réponse ? Pourquoi ?
- Que fait-on si la réponse est vide, partielle, ou malformée ?

### 2.4 Inventaire des scénarios d'erreur

Pour chaque endpoint, documenter systématiquement :

| Code HTTP | Signification API tierce | Comportement attendu côté local |
|---|---|---|
| 400 | Payload invalide | Log + remonter l'erreur au caller avec détail |
| 401 | Auth invalide / expirée | Alerter, ne pas retry |
| 404 | Ressource inexistante | Traiter comme "non trouvé" dans le domaine local |
| 429 | Rate limit atteint | Retry avec backoff exponentiel (max 3 tentatives) |
| 5xx | Erreur serveur API tierce | Retry (max 3), puis circuit breaker / fallback |
| Timeout | Pas de réponse | Retry (max 2), puis timeout et alerte |

Documenter aussi :
- La stratégie de retry globale (délai, nombre de tentatives, idempotence)
- Le comportement en mode dégradé (que voit l'utilisateur si l'API est down ?)
- Les alertes/monitoring à mettre en place

### 2.5 Modèle de données local

Identifier précisément ce qui doit être persisté localement et pourquoi :

Pour chaque entité à créer ou modifier :
- **Raison** : pourquoi stocker ça ? (audit trail, retry, affichage, export…)
- **Cycle de vie** : créé quand ? mis à jour quand ? supprimé jamais / après X jours ?
- **Données sensibles** : y a-t-il des champs qui ne doivent pas être stockés en clair ?
- **Index** : quelles colonnes vont être interrogées en WHERE / ORDER BY ?

### 2.6 Sécurité et secrets

Documenter sans exposer les valeurs :

- Type de credential (API key, client_id/secret, certificate, username/password)
- Où est-ce stocké en prod ? (vault, env var, secret manager, config encryptée)
- Comment est-ce passé à l'application ? (env var au démarrage, injection DI, config file)
- Rotation des credentials : fréquence, procédure, impact sur le service
- Données personnelles échangées avec l'API tierce → règles RGPD/confidentialité applicables

---

## 3. Structure de livrable attendue

Le document produit doit suivre cette structure. Les sections marquées **(obligatoire)** ne peuvent pas être vides ou marquées "À préciser".

```markdown
# Analyse — {nom du projet}

> **Objectif** : {une phrase]
> **Ticket de référence** : {ticket ID}
> **Date de création** : {date}
> **Statut** : {Nouvelle implémentation | Évolution | Correctif}

---

## 📑 Table des matières
{auto-générée}

---

## 1. Contexte métier  (obligatoire)

### 1.1 Problématique
{Pourquoi cette intégration est-elle nécessaire ? Quel pain point résout-elle ?}

### 1.2 Objectifs
1. {Objectif 1 — actionnable et mesurable}
2. {Objectif 2}
…

### 1.3 Liens & ressources
- Documentation API : {URL ou chemin du PDF}
- Interface tierce : {URL de l'interface admin, si applicable}
- Ticket : {lien}
- Exemples d'appels : {chemin}

---

## 2. Architecture technique  (obligatoire)

### 2.1 Vue d'ensemble

{Diagramme ASCII montrant les composants et leurs connexions}

### 2.2 Composants impliqués
| Composant | Rôle dans l'intégration |
|---|---|
| {nom} | {rôle} |

### 2.3 Stack technique
- Backend : {framework, langage, version}
- HTTP client : {librairie utilisée}
- Format de données : {JSON / XML / autre}
- Base de données : {ORM, moteur}

---

## 3. Spécifications API tierce  (obligatoire)

### 3.1 Authentification
- Type : {Basic Auth / OAuth2 / API Key / autre}
- Passage du credential : {header Authorization / query param / autre}
- Exemple de construction du header : {pseudo-code sans valeur réelle}
- Renouvellement : {si token expirant : durée, endpoint de refresh}

### 3.2 Environnements
| Environnement | URL de base | Credentials |
|---|---|---|
| Test / Sandbox | {URL} | {variable d'env à utiliser} |
| Production | {URL} | {variable d'env à utiliser} |

### 3.3 Endpoint : {Nom descriptif}  (répéter par endpoint)

**Cas d'usage** : {quelle opération métier cet endpoint supporte}

```
{METHOD} {URL complète avec paramètres de path}
```

**Headers requis :**
```
Authorization: {type} {description du contenu}
Content-Type: {mime type si body}
Accept: {mime type attendu en réponse}
```

**Paramètres de path / query :**
| Paramètre | Type | Requis | Description |
|---|---|---|---|
| {param} | {type} | oui/non | {description} |

**Body (si applicable) :**
```
{structure schématique du body — pas de valeurs sensibles}
```
Champs obligatoires : {liste}
Champs optionnels : {liste avec comportement par défaut}

**Réponse succès :**
- Code : {2xx}
- Structure : {schéma de la réponse}
- Champs importants : {liste des champs à extraire}

**Codes d'erreur :**
| Code | Signification | Comportement attendu |
|---|---|---|
| 400 | {description} | {action} |
| 401 | {description} | {action} |
| 404 | {description} | {action} |
| 429 | Rate limit | Retry backoff exponentiel |
| 5xx | Erreur serveur | Retry × 3, puis alerte |

**Notes particulières :**
{comportements non standards, edge cases, avertissements de la doc officielle}

### 3.4 Rate limits & quotas
- Limite : {N requêtes / {période}}
- Header de contrôle : {X-RateLimit-Remaining ou équivalent, si fourni}
- Stratégie si limite atteinte : {retry après {durée} / queue / rejet avec message}

### 3.5 Comportements asynchrones (si applicable)
{webhooks, polling, callbacks — documenter le mécanisme}

---

## 4. Modèle de données  (obligatoire)

### 4.1 Entités à créer / modifier
Pour chaque entité :

**{NomEntité}**
| Champ | Type | Nullable | Source | Description |
|---|---|---|---|---|
| {champ} | {type} | oui/non | local / API tierce | {description} |

Cycle de vie : {créée quand → mise à jour quand → supprimée jamais / condition}

### 4.2 Mapping champs locaux ↔ API tierce
| Champ local | Champ API | Transformation | Sens |
|---|---|---|---|
| {local_field} | {api_field} | {aucune / format date / encode…} | → / ← / ↔ |

### 4.3 Contraintes et validations
- {Contrainte 1 : ex "le champ X doit être non vide avant l'appel à l'endpoint Y"}
- {Contrainte 2}

---

## 5. Flux de processus  (obligatoire)

### 5.1 Flux nominal
Étapes numérotées step-by-step, du déclencheur à la confirmation :

1. {Acteur} déclenche {action}
2. Le système valide {données}
3. Appel API → POST {endpoint}
4. Réponse → extraction de {champ}
5. Persistance en base : {entité, champs}
6. {Notification / réponse au caller}

### 5.2 Flux d'erreur
Pour chaque erreur identifiée :
- **{Erreur X}** : {condition déclenchante} → {comportement attendu} → {ce que voit l'utilisateur}

### 5.3 Cas limites identifiés
- {Cas 1 : ex "que se passe-t-il si l'API répond 201 mais le payload de réponse est vide ?"}
- {Cas 2}

---

## 6. Règles métier

- RG-01 : {règle}
- RG-02 : {règle}
…

---

## 7. Sécurité & authentification

### 7.1 Gestion des secrets
- Credentials requis : {liste des variables d'environnement à créer}
- Stockage en production : {mécanisme — vault / secret manager / env var}
- Ne jamais logger : {liste des champs sensibles}

### 7.2 Données sensibles échangées
| Donnée | Envoyée à l'API | Stockée localement | Mesure de protection |
|---|---|---|---|
| {donnée} | oui/non | oui/non | {chiffrement / masquage / pas stockée} |

### 7.3 Contrôles d'accès côté interne
- Qui peut déclencher cette intégration ? {rôles / permissions requis}
- Logs d'audit : {ce qui doit être tracé}

---

## 8. Plan d'implémentation par phases

### Phase 0 — Préparation (~{durée})
**Objectif** : Poser les fondations sans appel API réel.
**Tâches :**
- [ ] Créer la structure du service / module
- [ ] Mettre en place la gestion des secrets (env vars + validation au démarrage)
- [ ] Créer les modèles de données + migration
- [ ] Écrire le client HTTP avec configuration (base URL, auth, timeout, retry)
- [ ] Mettre en place les tests d'intégration avec mock de l'API tierce
**Critères de sortie :**
- [ ] Le client HTTP fait une requête authentifiée vers le sandbox sans erreur 401
- [ ] Les modèles de données sont migrés
- [ ] Les tests passent avec le mock

### Phase {N} — {nom} (~{durée})
**Objectif** : {objectif de la phase}
**Tâches :**
- [ ] {tâche 1}
- [ ] {tâche 2}
**Critères de sortie :**
- [ ] {critère vérifiable}
**Dépendances :** Phase {N-1}

### Récapitulatif des dépendances
| Phase | Dépend de | Débloque |
|---|---|---|
| Phase 0 | — | Phase 1, Phase 2 |
| Phase 1 | Phase 0 | Phase 2 |

---

## 9. Questions ouvertes & hypothèses

- [ ] **{Question 1}** — Impact si non résolue : {impact}
- [ ] **{Question 2}** — Hypothèse posée : {hypothèse}
```

---

## 4. Anti-patterns à éviter

| Anti-pattern | Pourquoi c'est problématique | À faire à la place |
|---|---|---|
| Documenter "voir la doc API" pour les endpoints | L'implémenteur doit relire la doc → risque d'erreur | Copier les infos essentielles dans l'analyse |
| Oublier les flux d'erreur | Le happy path fonctionne, la prod crashe au premier 429 | Documenter chaque code HTTP retourné |
| Laisser "À définir" sur la gestion des secrets | Risque de hard-coder les credentials en dev | Nommer les env vars dès l'analyse |
| Ne pas documenter les environnements | Tests qui frappent la prod accidentellement | URL sandbox + prod dans un tableau dès la phase 0 |
| Oublier les edge cases de la réponse | API qui renvoie 201 avec body vide → NPE en prod | Documenter "que faire si le body est vide ?" |
| Modèle de données incomplet | Champs découverts à l'implémentation → retravail | Faire le mapping champ par champ dans l'analyse |

---

## 5. Checklist qualité du livrable

Avant de considérer l'analyse complète, vérifier :

- [ ] Tous les endpoints utilisés sont documentés (URL, method, headers, body, réponse, erreurs)
- [ ] L'authentification est documentée avec le pseudo-code de construction du header
- [ ] Les deux environnements (sandbox + prod) sont documentés
- [ ] Le flux nominal est décrit step-by-step
- [ ] Au moins 3 scénarios d'erreur sont documentés avec le comportement attendu
- [ ] La stratégie de retry est définie
- [ ] Le modèle de données local est complet (champs, types, source, cycle de vie)
- [ ] Le mapping local ↔ API est documenté champ par champ
- [ ] Les variables d'environnement à créer sont nommées
- [ ] Les données sensibles à ne pas logger sont identifiées
- [ ] Le plan de phases a au moins : objectif, checklist de tâches, critères de sortie
- [ ] Les questions ouvertes sont ≤ 10, chacune avec son impact
