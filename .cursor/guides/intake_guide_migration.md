# Guide — Analyse de migration (mode : migration)

> Ce guide est chargé automatiquement par `intake` lorsque le mode `migration` est détecté.  
> Il fournit la méthodologie pour auditer un système existant (AS-IS), concevoir l'architecture cible (TO-BE), et planifier la migration par phases.

---

## 1. Objectif de ce mode

Une analyse de migration produit un document en deux temps : **comprendre ce qui existe** (AS-IS) puis **définir ce qui le remplace** (TO-BE), avec un plan de bascule réaliste. L'objectif est que l'équipe puisse implémenter sans retourner lire le code legacy — tout ce qui est nécessaire doit être dans le document.

**Critères d'une bonne analyse de migration :**
- L'AS-IS est documenté de façon neutre (sans jugement), exhaustif sur les fonctionnalités et intégrations
- Le TO-BE est opiniâtre : des décisions d'architecture sont prises, pas juste esquissées
- Le delta AS-IS → TO-BE est explicité (ce qui change, ce qui est conservé, ce qui disparaît)
- La stratégie de migration est définie avec ses compromis (big-bang vs progressif)
- Les risques sont identifiés et les mitigations proposées

---

## 2. Méthodologie AS-IS

### 2.1 Cartographie des entry points

Commencer par les "portes d'entrée" du système :
- Routes HTTP exposées (API REST, GraphQL, RPC)
- Jobs/tâches planifiées (cron, scheduler)
- Consommateurs de messages (queue, event bus)
- Scripts d'administration ou de migration exécutés manuellement
- Interfaces utilisateur (SPA, SSR, formulaires)

Pour chaque entry point : documenter le déclencheur, le handler, et le flux principal.

### 2.2 Audit des modules et couches

Parcourir le code legacy pour identifier :

| Couche | Ce qu'on cherche |
|---|---|
| Présentation | Templates, vues, composants UI, contrôleurs HTTP |
| Service / métier | Logique applicative, règles métier, orchestration |
| Données | Modèles ORM, requêtes raw SQL, migrations existantes |
| Intégrations | Appels HTTP sortants, connexions à des systèmes tiers |
| Transverse | Auth/authz, logging, gestion d'erreurs, cache |

Pour chaque module : noter son rôle, ses dépendances, et son état (actif / obsolète / partiellement utilisé).

### 2.3 Inventaire des intégrations externes

Pour chaque système externe appelé :
- Nom et type (API REST, base de données Oracle, SFTP, email, message broker…)
- Données échangées (direction, format, fréquence)
- Mécanisme d'auth
- Criticité : si ce système est down, que se passe-t-il ?
- Statut : reste dans le TO-BE / remplacé / supprimé

### 2.4 Audit de l'observabilité et du déploiement AS-IS

- Comment est déployé le système actuel ? (manuel, script, CI/CD, conteneur…)
- Où tournent les logs ? Comment y accède-t-on en cas d'incident ?
- Y a-t-il du monitoring / alerting en place ? Lequel ?
- Quelle est la procédure de rollback actuelle ?

Ces questions permettront de définir les exigences minimales du TO-BE.

### 2.5 Synthèse des points critiques AS-IS

Terminer la section AS-IS par une liste des problèmes que la migration doit résoudre :
- Dépendances à décommissionner (ex. "Sanilux remplacé par MATRB-EDFP")
- Couplages techniques à rompre
- Comportements ambigus ou non documentés dans le legacy
- Dette technique à traiter vs. dette à reporter intentionnellement

---

## 3. Méthodologie TO-BE

### 3.1 Principes architecturaux avant les décisions techniques

Avant de décider du framework ou de la base de données, expliciter les principes qui guideront les choix :

Exemples de principes :
- "Découplage fort entre les modules X et Y"
- "API-first : tous les services exposent une interface REST documentée"
- "Pas de migration de données en prod sans plan de rollback"
- "Aucune dépendance directe au schéma de base de l'ancien système"

Ces principes permettent de trancher les débats techniques pendant l'implémentation.

### 3.2 Cartographie des composants TO-BE

Pour chaque composant du TO-BE :
- Nom et responsabilité unique
- Interface exposée (API, événements, CLI…)
- Dépendances entrantes et sortantes
- Technologie retenue et justification (1–2 phrases suffisent)
- Ce qu'il remplace dans l'AS-IS (si applicable)

Produire un diagramme ASCII montrant les composants et leurs connexions.

### 3.3 Stratégie de migration des données

Si la migration implique des changements de schéma ou de volumétrie :

| Aspect | Question à répondre |
|---|---|
| Schéma | Quels changements ? Sont-ils rétrocompatibles ? |
| Volume | Combien d'enregistrements ? Quelle durée de migration estimée ? |
| Irréversibilité | Peut-on rollback après migration des données ? |
| Cohérence | Que se passe-t-il si la migration est interrompue à mi-chemin ? |
| Validation | Comment vérifie-t-on que les données migrées sont correctes ? |

### 3.4 Stratégie de bascule

Trois grandes stratégies possibles — documenter laquelle est choisie et pourquoi :

**Big-bang** : mise en production unique, l'ancien système est coupé le jour J.
- Avantages : simple à orchestrer, pas de double maintenance
- Risques : fenêtre d'erreur large, rollback complexe
- Convient si : le système est peu critique ou la migration est bien validée en recette

**Migration progressive** : composants migrés un par un, en parallèle avec l'ancien système.
- Avantages : risque maîtrisé, rollback granulaire possible
- Risques : double maintenance pendant la transition, cohérence des données entre les deux systèmes
- Convient si : le système est critique ou les consommateurs ne peuvent pas être mis à jour simultanément

**Feature flag / Strangler Fig** : l'ancien et le nouveau coexistent, un flag route vers l'un ou l'autre.
- Avantages : bascule progressive par utilisateur ou par fonctionnalité
- Risques : complexité de la gestion des flags, 2× le code à maintenir
- Convient si : besoin de validation progressive en production

### 3.5 Tableau de comparaison AS-IS vs TO-BE

| Dimension | AS-IS | TO-BE | Décision |
|---|---|---|---|
| Langage / framework | {ex. Flask 2.x / Python 3.8} | {ex. FastAPI / Python 3.12} | Modernisation |
| Base de données | {ex. Oracle via JDBC} | {ex. PostgreSQL via SQLAlchemy} | Remplacement |
| Auth | {ex. sessions cookie} | {ex. JWT via Identity Server} | Évolution |
| Déploiement | {ex. script manuel} | {ex. Docker + CI/CD} | Amélioration |
| Monitoring | {ex. logs fichiers} | {ex. structuré + alerting} | Amélioration |

---

## 4. Structure de livrable attendue

```markdown
# Analyse — Migration {nom du projet}

> **Document de référence** pour la migration de {système A} vers {système B}.  
> Couvre le contexte, l'état des lieux (AS-IS) et l'architecture cible (TO-BE).

---

## Table des matières
{auto-générée}

---

## 1. Contexte & objectifs  (obligatoire)

### 1.1 Contexte (pourquoi migrer)
{2–4 paragraphes : driver métier ou technique, historique pertinent, urgence}

### 1.2 Périmètre fonctionnel
**Inclus :**
- {fonctionnalité 1}
- {fonctionnalité 2}

**Exclu (hors périmètre v1) :**
- {item exclu avec justification}

### 1.3 Objectifs mesurables
1. {Objectif mesurable — ex. "Supprimer la dépendance à Sanilux d'ici le {date}"}
2. {Objectif 2}

### 1.4 Hypothèses & contraintes
- {Hypothèse : ex. "Les consommateurs internes peuvent être mis à jour en même temps"}
- {Contrainte : ex. "Pas d'interruption de service > 4h acceptable"}

---

## 2. État des lieux (AS-IS)  (obligatoire)

### 2.1 Architecture actuelle

{Diagramme ASCII de l'architecture existante}

### 2.2 API actuelle
{Endpoints exposés — au moins la liste avec méthodes}

### 2.3 Intégrations actuelles

#### 2.3.1 {Nom du système intégré}
- Type : {API REST / base de données / SFTP / autre}
- Données échangées : {description}
- Mécanisme d'auth : {description}
- Criticité : {haute / moyenne / faible}
- Statut dans le TO-BE : {conservé / remplacé par X / supprimé}

{Répéter 2.3.N pour chaque intégration}

### 2.4 Livraison & exploitation
- Déploiement actuel : {description}
- Environnements : {dev / staging / prod et leurs particularités}

### 2.5 Monitoring et observabilité
- Logs : {où, format, rétention}
- Alerting : {outil, qui est notifié}
- Métriques : {si applicable}

### 2.6 Sécurité
- Auth/authz : {mécanisme actuel}
- Secrets : {gestion actuelle}
- Points de vulnérabilité connus : {si applicable}

### 2.7 Performance et dimensionnement
- Volumétrie : {nombre de requêtes / jour, taille des données, pics}
- Limites actuelles identifiées : {goulots d'étranglement connus}

### 2.8 Synthèse des points critiques AS-IS
- 🔴 {Point critique 1 — bloquant, doit être résolu dans le TO-BE}
- 🟡 {Point d'attention 1 — à améliorer}
- ℹ️ {Constat neutre — ni bloquant ni critique}

---

## 3. Architecture cible (TO-BE)  (obligatoire)

### 3.1 Vision et principes architecturaux
{3–5 principes qui guident les décisions de la migration}

### 3.2 Architecture globale TO-BE

{Diagramme ASCII de la cible}

### 3.3 Composants détaillés

#### 3.3.1 {Nom du composant}
- **Rôle** : {responsabilité unique}
- **Interface** : {API exposée, events, CLI…}
- **Technologie** : {choix + justification courte}
- **Remplace** : {composant AS-IS correspondant, si applicable}
- **Dépendances** : {liste des composants dont il dépend}

{Répéter 3.3.N pour chaque composant}

### 3.4 Base de données
- Moteur cible : {PostgreSQL / MySQL / autre}
- Migration de schéma : {changements par rapport à l'AS-IS}
- Stratégie de migration des données : {description}

### 3.5 Infrastructure et déploiement
- Containerisation : {Docker / autre}
- Orchestration : {Kubernetes / Compose / autre}
- CI/CD : {pipeline cible}
- Environnements : {dev / staging / prod — comment sont-ils différenciés ?}

### 3.6 Monitoring et observabilité TO-BE
- Logs structurés : {format, outil de collecte}
- Métriques : {outil, métriques clés à exposer}
- Alerting : {seuils, canaux}
- Tracing distribué : {si applicable}

### 3.7 Sécurité TO-BE
- Auth : {mécanisme cible}
- Secrets : {gestion cible}
- Améliorations par rapport à l'AS-IS : {liste}

### 3.8 Comparaison AS-IS vs TO-BE

| Dimension | AS-IS | TO-BE | Nature du changement |
|---|---|---|---|
| {dimension} | {valeur AS-IS} | {valeur TO-BE} | Remplacement / Évolution / Conservation |

### 3.9 Bénéfices attendus
1. {Bénéfice mesurable 1}
2. {Bénéfice 2}

### 3.10 Risques et mitigations

| Risque | Probabilité | Impact | Mitigation |
|---|---|---|---|
| {risque} | haute/moy/basse | haute/moy/bas | {action préventive ou corrective} |

---

## 4. Plan d'implémentation par phases  (obligatoire)

### Phase 0 — Préparation & cadrage (~{durée})
**Objectif** : {objectif de la phase}
**Tâches :**
- [ ] {tâche 1}
- [ ] {tâche 2}
**Critères de sortie :**
- [ ] {critère vérifiable}
**Dépendances :** Aucune

### Phase {N} — {nom} (~{durée})
**Objectif** : {objectif}
**Tâches :**
- [ ] {tâche 1}
**Critères de sortie :**
- [ ] {critère vérifiable}
**Dépendances :** Phase {N-1}

### {4.N} Récapitulatif des dépendances entre phases

| Phase | Dépend de | Débloque |
|---|---|---|
| Phase 0 | — | Toutes |
| Phase 1 | Phase 0 | Phase 2, Phase 3 |

### {4.N+1} Points de décision critiques
- **[DEC-01]** {Décision à prendre} — impact sur : {phases ou composants concernés} — deadline : {date si applicable}

---

## 5. Notes importantes

### 5.1 Points bloquants & décisions en attente
- 🔴 {Point bloquant — action requise de qui, pour quand}

### 5.2 Risques techniques identifiés
- {Risque + niveau de confiance dans l'estimation}

### 5.3 Hypothèses posées (à valider)
- {Hypothèse — validée par qui, comment}

### 5.4 Questions ouvertes
- [ ] {Question — impact si non résolue avant Phase X}

### 5.5 Décisions d'architecture prises
- **[ADR-01]** {Décision} — Raison : {justification} — Alternative écartée : {option non retenue}

---

## 6. Ressources & références

### 6.1 Systèmes externes
- {Nom} : {URL doc ou description}

### 6.2 Codebase existante
- Repo : {chemin ou URL}
- Modules clés : {liste}

### 6.3 Environnements
| Env | URL | Notes |
|---|---|---|
| Dev | {URL} | {notes} |
| Staging | {URL} | {notes} |
| Production | {URL} | {notes} |

### 6.4 Stack technique TO-BE
| Composant | Technologie | Version |
|---|---|---|
| {composant} | {techno} | {version} |

### 6.5 Contacts projet
| Rôle | Nom | Contact |
|---|---|---|
| Tech Lead | {nom} | {contact} |
| Référent métier | {nom} | {contact} |

### 6.6 Glossaire
- **{terme}** : {définition}
```

---

## 5. Anti-patterns à éviter

| Anti-pattern | Pourquoi c'est problématique | À faire à la place |
|---|---|---|
| AS-IS vague ("l'API Flask actuelle…") | L'implémenteur ne sait pas ce qu'il doit reproduire | Documenter les endpoints et comportements précisément |
| TO-BE uniquement sur le "quoi", pas le "pourquoi" | Les décisions seront remises en question pendant l'implémentation | Justifier chaque décision d'architecture (ADR) |
| Plan de phases sans critères de sortie | On ne sait pas quand une phase est terminée | Critères de sortie vérifiables pour chaque phase |
| Oublier la stratégie de rollback | Mise en production bloquée si un problème survient | Documenter le rollback pour chaque phase |
| Sous-estimer les intégrations tierces | Découverte tardive de couplage fort avec un système externe | Inventaire complet des intégrations AS-IS dès le début |
| Hypothèses non documentées | Décisions implicites qui créent des surprises à l'implémentation | Section "Hypothèses posées" explicite |

---

## 6. Checklist qualité du livrable

- [ ] Le driver de la migration est clairement expliqué (pourquoi maintenant ?)
- [ ] Le périmètre inclus/exclu est explicite
- [ ] L'AS-IS a un diagramme ASCII et liste toutes les intégrations externes
- [ ] Chaque intégration externe a son statut dans le TO-BE (conservée / remplacée / supprimée)
- [ ] Le TO-BE a un diagramme ASCII et une section par composant
- [ ] Le tableau comparatif AS-IS vs TO-BE est rempli
- [ ] La stratégie de bascule est choisie et justifiée (big-bang / progressive / feature flag)
- [ ] La stratégie de migration des données est définie (si applicable)
- [ ] Chaque phase a : objectif + tâches checklist + critères de sortie + dépendances
- [ ] Les risques sont documentés avec leurs mitigations
- [ ] Les décisions d'architecture prises sont dans la section 5.5 (ADR)
- [ ] Les questions ouvertes sont ≤ 10, chacune avec l'impact et la phase bloquée
