# Analyse — Solar System Game

> **Mode :** Greenfield
> **Date :** 27 avril 2026
> **Statut :** Prêt pour implémentation
> **Source :** `_project/context/initial.md` + Q&A Phase 4

---

## 1. Vue d'ensemble

### 1.1 Objectif et contexte

Jeu JavaScript standalone dans le navigateur représentant le système solaire (Soleil → Mars). Le joueur pilote une fusée et doit récupérer 10 astronautes dispersés en orbite autour des planètes, puis les ramener à une station spatiale. La physique est simplifiée mais inspirée des réalités orbitales (vitesses de rotation et de révolution relatives).

### 1.2 Utilisateurs cibles

- Joueur solo, sur navigateur desktop ou mobile (responsive).
- Pas d'authentification, pas de compte.

### 1.3 Périmètre v1 (inclus / exclu)

**Inclus :**
- Système solaire animé : Soleil, Mercure, Vénus, Terre, Mars
- Station spatiale en orbite autour de la Terre
- Fusée jouable soumise à la gravité planétaire
- Spawn aléatoire d'astronautes (1 à la fois, orbite aléatoire hors Soleil)
- Mécanique de collecte avec vérification de vitesse d'approche
- Inventaire joueur (max 2 astronautes)
- Livraison à la station
- HUD : inventaire + compteur de livraisons
- Écran titre (bouton Jouer), écran Game Over (bouton Rejouer), écran Victoire
- Responsive (canvas adaptatif au navigateur)

**Exclus v1 :**
- Sons et musique
- Persistance / highscore
- Multijoueur
- Niveaux multiples
- Tout élément non décrit dans le brief initial

---

## 2. Flux utilisateurs

### 2.1 Flux nominal (happy path)

```
[Écran titre]
    │  Clic "Jouer"
    ▼
[GameScene — init]
  → Soleil au centre, planètes en orbite animées
  → Station spatiale en orbite autour de la Terre
  → Joueur (fusée) spawn en orbite autour de la Terre, ne doit pas apparaitre pile sur la station (clipping).
  → 1 astronaute spawn en orbite d'une planète aléatoire (≠ Soleil)
    │
    │  Le joueur pilote la fusée
    │  Gravité planétaire appliquée en continu
    ▼
[Approche astronaute]
  → Vérification vitesse d'approche
    ├─ Vitesse ≤ seuil → récupération (inventaire +1)
    └─ Vitesse > seuil → astronaute explose, nouveau spawn
    │
    │  Si inventaire < 2 → continuer à chercher des astronautes
    │  Si inventaire = 2 → aller à la station
    ▼
[Contact station]
  → Dépôt de tous les astronautes de l'inventaire
  → Compteur livraisons += nb astronautes déposés
  → Inventaire réinitialisé à 0
  → Nouveau spawn astronaute
    │
    │  Répéter jusqu'à compteur = 10
    ▼
[Écran Victoire]
```

### 2.2 Variante : astronaute explosé

```
[Joueur approche astronaute avec inventaire plein]
  → Astronaute explose (feedback visuel)
  → Nouveau spawn immédiat d'un astronaute (orbite aléatoire)
  → Jeu continue (pas de pénalité sur le score)
```

```
[Joueur approche astronaute trop vite]
  → Astronaute explose (feedback visuel)
  → Nouveau spawn immédiat d'un astronaute (orbite aléatoire)
  → Jeu continue (pas de pénalité sur le score)
```

### 2.3 Cas d'erreur : contact planète

```
[Joueur touche une planète]
  → Fusée explose (feedback visuel)
  → Écran Game Over affiché
    │  Clic "Rejouer"
    ▼
[Retour écran titre OU redémarrage direct de la partie]
  → Affiche le score (nb astronautes livrés) + bouton "Rejouer" (restart GameScene) + bouton "Menu" (retour MenuScene)
```

---

## 3. Exigences fonctionnelles

### 3.1 Explicites (tirées du brief)

| # | Exigence |
|---|---|
| EF-01 | Soleil positionné au centre de la scène |
| EF-02 | Mercure, Vénus, Terre, Mars en orbite autour du Soleil, chacune avec sa propre vitesse de révolution |
| EF-03 | Chaque planète tourne sur elle-même à une vitesse propre (rotation axiale) |
| EF-04 | Station spatiale en orbite autour de la Terre |
| EF-05 | Joueur représenté par une fusée, spawn initial en orbite autour de la Terre |
| EF-06 | La fusée est soumise à la gravité de la/les planète(s) environnante(s) |
| EF-07 | 1 astronaute présent à la fois, en orbite autour d'une planète aléatoire (sauf Soleil) |
| EF-08 | Toucher un astronaute à vitesse ≤ seuil → récupération (+1 inventaire) |
| EF-09 | Toucher un astronaute à vitesse > seuil → explosion de l'astronaute, re-spawn |
| EF-10 | Inventaire max = 2 astronautes |
| EF-11 | Toucher la station → dépôt de l'inventaire complet |
| EF-12 | Toucher une planète → mort du joueur |
| EF-13 | Victoire = 10 astronautes livrés à la station |
| EF-14 | HUD : affichage inventaire (0/2) et compteur livraisons (0/10) |
| EF-15 | Écran titre avec bouton "Jouer" |
| EF-16 | Écran Game Over avec bouton "Rejouer" |
| EF-17 | Écran Victoire |

### 3.2 Dérivées (implicites identifiées)

| # | Exigence |
|---|---|
| ED-01 | Les collisions joueur/planète, joueur/astronaute, joueur/station sont des collisions de type cercle (hitbox circulaire) |
| ED-02 | La gravité est vectorielle : la fusée est attirée vers le corps céleste le plus influent selon sa distance |
| ED-03 | L'astronaute est en orbite "libre" (suit une trajectoire circulaire autour de sa planète cible) |
| ED-04 | Re-spawn astronaute : la planète d'orbite est tirée aléatoirement (Mercure, Vénus, Terre, Mars), l'angle de départ aussi |
| ED-05 | Contrôles clavier ZQSD : Z = propulsion avant, S = propulsion arrière, Q = rotation gauche, D = rotation droite |
| ED-06 | La scène de jeu doit être plus grande que la fenêtre (scroll/zoom ou planètes dans un espace compact) |

---

## 4. Contrats "API" (interfaces internes Phaser)

### 4.1 Scènes

| Scène | Rôle | Transitions |
|---|---|---|
| `MenuScene` | Affiche le titre et le bouton "Jouer" | → `GameScene` |
| `GameScene` | Boucle de jeu principale | → `GameOverScene` ou `VictoryScene` |
| `GameOverScene` | Affiche "Game Over" et bouton "Rejouer" | → `GameScene` |
| `VictoryScene` | Affiche l'écran de victoire | → `MenuScene` ou `GameScene` |

### 4.2 Événements internes principaux

| Événement | Émetteur | Récepteur | Payload |
|---|---|---|---|
| `astronaut:collected` | CollisionSystem | GameScene / HUD | `{ astronautId, speed }` |
| `astronaut:exploded` | CollisionSystem | GameScene | `{ astronautId }` |
| `astronaut:delivered` | CollisionSystem | GameScene / HUD | `{ count }` |
| `player:dead` | CollisionSystem | GameScene | — |
| `game:victory` | GameScene | VictoryScene | `{ totalDelivered }` |

---

## 5. Modèle de données

### 5.1 Entités et champs

```
Planet {
  name       : string          // "Mercury" | "Venus" | "Earth" | "Mars"
  radius     : number          // rayon visuel (px)
  orbitRadius: number          // distance au soleil (px)
  orbitSpeed : number          // rad/s (révolution autour du Soleil)
  spinSpeed  : number          // rad/s (rotation propre)
  mass       : number          // pour le calcul de gravité
  angle      : number          // angle orbital courant (rad)
}

Station {
  orbitRadius: number          // distance à la Terre (px)
  orbitSpeed : number          // rad/s
  angle      : number          // angle courant
}

Player {
  position   : Vector2         // px
  velocity   : Vector2         // px/s
  inventory  : number          // 0 | 1 | 2
  isAlive    : boolean
}

Astronaut {
  orbitPlanet: Planet          // planète hôte
  orbitRadius: number          // distance à la planète
  angle      : number          // angle courant (rad)
  orbitSpeed : number          // rad/s
  isActive   : boolean
}

GameState {
  delivered  : number          // 0..10
  isRunning  : boolean
}
```

### 5.2 Constantes de référence (vitesses approximatives)

> Les vitesses sont normalisées pour le jeu (pas à l'échelle réelle) mais respectent les **ratios** entre planètes.

| Corps | Période orbitale réelle | Ratio jeu suggéré |
|---|---|---|
| Mercure | 88 jours | ~4× la vitesse de la Terre |
| Vénus | 225 jours | ~1.6× la vitesse de la Terre |
| Terre | 365 jours | référence (1×) |
| Mars | 687 jours | ~0.53× la vitesse de la Terre |

| Planète | Rotation propre réelle | Ratio jeu suggéré |
|---|---|---|
| Mercure | 59 jours | très lente |
| Vénus | 243 jours (rétrograde) | très lente, sens inverse |
| Terre | 24h | référence (visible, ~1 tour/5-10s) |
| Mars | 24h37 | ≈ Terre |

---

## 6. Règles métier et validations

| # | Règle |
|---|---|
| RG-01 | Un seul astronaute actif à la fois sur la scène |
| RG-02 | L'astronaute spawn sur une planète aléatoire parmi {Mercure, Vénus, Terre, Mars} |
| RG-03 | Si la planète tirée est la Terre et la station y est aussi, l'astronaute reste sur Terre (orbite différente) |
| RG-04 | La vitesse d'approche est calculée comme la norme du vecteur vitesse du joueur au moment de la collision |
| RG-05 | **Seuil de vitesse** pour récupération sans dommage : ⚠️ À préciser — valeur à tuner en playtest (suggestion : 150 px/s) |
| RG-06 | L'inventaire ne peut dépasser 2 ; si plein, le joueur ne peut pas récupérer d'astronaute supplémentaire |
| RG-07 | Le dépôt à la station se fait en touchant la station, quel que soit l'inventaire (même 0) — pas d'action si vide |
| RG-08 | Mort du joueur = tout contact avec la surface d'une planète (Soleil inclus) |
| RG-09 | Après un Game Over, la partie repart de zéro (compteur livraisons = 0, inventaire = 0) |
| RG-10 | La victoire est déclenchée dès que le compteur de livraisons atteint 10 |

---

## 7. Exigences non fonctionnelles

| Domaine | Exigence |
|---|---|
| **Performance** | 60 FPS cible sur navigateur desktop récent. Acceptable à 30 FPS sur mobile. |
| **Responsive** | Le canvas s'adapte à la taille de la fenêtre. Ratio 16:9 préféré, avec letterboxing si nécessaire. |
| **Compatibilité** | Navigateurs evergreen (Chrome, Firefox, Edge, Safari). Pas d'IE. |
| **Contrôles** | Clavier ZQSD (desktop). Pas de contrôles tactile en v1. |
| **Sécurité** | N/A (pas de backend, pas de données utilisateur) |
| **Observabilité** | Console browser pour debug. Aucun monitoring externe requis v1. |
| **Son** | Hors périmètre v1 |

---

## 8. Architecture technique

### 8.1 Stack technique

| Couche | Technologie |
|---|---|
| Moteur de jeu | **Phaser 3** (recommandé pour physique 2D, gestion scènes, assets) |
| Langage | **JavaScript** (vanilla ES modules) |
| Bundler / Dev server | **Vite** (démarrage rapide, HMR, build optimisé) |
| Rendu | Canvas 2D (Phaser WebGL avec fallback Canvas) |
| Distribution | Fichiers statiques (GitHub Pages, Netlify, ou simple `npm run dev`) |

### 8.2 Vue d'ensemble de l'architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      NAVIGATEUR                             │
│                                                             │
│  index.html                                                 │
│      └── main.js (Phaser.Game config)                       │
│               │                                             │
│         ┌─────┴──────────────────────────────────┐         │
│         │           Phaser 3 Game                 │         │
│         │                                         │         │
│         │  ┌───────────┐   ┌─────────────────┐   │         │
│         │  │ MenuScene │──▶│   GameScene      │   │         │
│         │  └───────────┘   │                  │   │         │
│         │                  │  ┌─────────────┐ │   │         │
│         │                  │  │ SolarSystem │ │   │         │
│         │                  │  │  (planètes) │ │   │         │
│         │                  │  └─────────────┘ │   │         │
│         │                  │  ┌─────────────┐ │   │         │
│         │                  │  │   Player    │ │   │         │
│         │                  │  │  (fusée)    │ │   │         │
│         │                  │  └─────────────┘ │   │         │
│         │                  │  ┌─────────────┐ │   │         │
│         │                  │  │  Astronaut  │ │   │         │
│         │                  │  └─────────────┘ │   │         │
│         │                  │  ┌─────────────┐ │   │         │
│         │                  │  │     HUD     │ │   │         │
│         │                  │  └─────────────┘ │   │         │
│         │                  └──────┬──────┬────┘   │         │
│         │                         │      │         │         │
│         │  ┌──────────────────┐   │  ┌───────────┐│         │
│         │  │  GameOverScene   │◀──┘  │VictoryScene││        │
│         │  └──────────────────┘      └───────────┘│         │
│         └────────────────────────────────────────-┘         │
└─────────────────────────────────────────────────────────────┘
         Servi par Vite (dev) ou build statique (prod)
```

### 8.3 Structure de dossiers suggérée

```
SolarSystem/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.js               ← config Phaser.Game, liste des scènes
│   ├── scenes/
│   │   ├── MenuScene.js
│   │   ├── GameScene.js
│   │   ├── GameOverScene.js
│   │   └── VictoryScene.js
│   ├── objects/
│   │   ├── Planet.js
│   │   ├── Station.js
│   │   ├── Player.js
│   │   └── Astronaut.js
│   ├── systems/
│   │   ├── GravitySystem.js
│   │   └── CollisionSystem.js
│   ├── ui/
│   │   └── HUD.js
│   └── config/
│       └── constants.js      ← rayons, vitesses, seuils, couleurs
├── assets/
│   ├── sprites/              ← images planètes, fusée, astronaute, station
│   └── fonts/                ← optionnel
└── _project/
    └── context/
        ├── initial.md
        └── analysis.md
```

---

## 9. Hors périmètre v1

- Sons et musique
- Persistance des scores (localStorage, backend)
- Leaderboard / highscore
- Multijoueur
- Niveaux multiples ou progression
- Éditeur de niveaux
- Planètes au-delà de Mars (Jupiter, Saturne…)
- Lunes (sauf station spatiale)
- Effets de parallaxe ou starfield complexe
- Météorites ou obstacles dynamiques
- Gestion du carburant

---

## 10. Plan d'implémentation par phases

### Phase 0 — Setup projet (~0.5 jour)

**Objectif :** Avoir un environnement de développement fonctionnel avec Phaser 3 et Vite, et la structure de base.

**Tâches :**
- [ ] `npm create vite@latest` → projet vanilla JS
- [ ] `npm install phaser`
- [ ] Créer `index.html` avec canvas plein écran
- [ ] Créer `src/main.js` avec config `Phaser.Game` (scènes, résolution, responsive)
- [ ] Créer les 4 scènes vides (MenuScene, GameScene, GameOverScene, VictoryScene)
- [ ] Créer `src/config/constants.js` avec toutes les constantes du jeu
- [ ] Vérifier le lancement avec `npm run dev`

**Critères de sortie :** `npm run dev` lance le jeu, on voit un canvas noir avec la MenuScene active.

**Dépendances :** Aucune.

---

### Phase 1 — Système solaire animé (~1 jour)

**Objectif :** Afficher le système solaire animé (Soleil, 4 planètes, station) avec rotations et révolutions correctes.

**Tâches :**
- [ ] Implémenter la classe `Planet` (dessin, rotation propre, révolution autour du Soleil)
- [ ] Instancier Soleil, Mercure, Vénus, Terre, Mars avec les constantes de rayon et vitesse
- [ ] Implémenter la classe `Station` (orbite autour de la Terre)
- [ ] Afficher les planètes avec des cercles colorés (placeholder avant assets)
- [ ] Vérifier visuellement que les ratios de vitesse sont cohérents

**Critères de sortie :** Le système solaire s'anime correctement dans la GameScene, les planètes orbitent et tournent sur elles-mêmes à des vitesses relatives cohérentes.

**Dépendances :** Phase 0.

---

### Phase 2 — Joueur et physique (~1.5 jours)

**Objectif :** Fusée pilotable soumise à la gravité planétaire avec détection de mort.

**Tâches :**
- [ ] Implémenter la classe `Player` (sprite fusée, position initiale en orbite Terre)
- [ ] Implémenter les contrôles clavier ZQSD (Z = propulsion avant, S = propulsion arrière, Q = rotation gauche, D = rotation droite)
- [ ] Implémenter `GravitySystem` : calcul vectoriel de l'attraction vers chaque corps céleste, application à la vélocité du joueur
- [ ] Implémenter `CollisionSystem` : détection contact joueur/planète → `player:dead`
- [ ] Gérer l'événement `player:dead` → transition vers GameOverScene
- [ ] Implémenter GameOverScene : affiche score (nb astronautes livrés) + bouton "Rejouer" (restart GameScene) + bouton "Menu" (retour MenuScene)

**Critères de sortie :** La fusée répond aux contrôles, est attirée par les planètes, et mourir sur une planète affiche le Game Over.

**Dépendances :** Phase 1.

---

### Phase 3 — Gameplay astronautes (~1 jour)

**Objectif :** Boucle de jeu complète : spawn astronaute, collecte, inventaire, livraison, victoire.

**Tâches :**
- [ ] Implémenter la classe `Astronaut` (orbite planète aléatoire)
- [ ] Implémenter la logique de spawn aléatoire (planète ≠ Soleil, angle aléatoire)
- [ ] Ajouter dans `CollisionSystem` : détection joueur/astronaute avec vérification vitesse
  - Vitesse ≤ seuil → `astronaut:collected`
  - Vitesse > seuil → `astronaut:exploded` + re-spawn
- [ ] Gérer l'inventaire joueur (max 2) — blocage collecte si plein
- [ ] Ajouter détection joueur/station → `astronaut:delivered` + reset inventaire
- [ ] Incrémenter compteur livraisons, vérifier condition victoire (= 10)
- [ ] Transition vers VictoryScene quand victoire
- [ ] Implémenter VictoryScene

**Critères de sortie :** Le cycle complet fonctionne — collecter 10 astronautes et les livrer affiche la victoire.

**Dépendances :** Phase 2.

---

### Phase 4 — HUD, UI et polish (~0.5 jour)

**Objectif :** Interface lisible, jeu responsive, feedback visuels.

**Tâches :**
- [ ] Implémenter `HUD` : affichage inventaire (icônes 0/2) et compteur livraisons (0/10)
- [ ] Ajouter feedback visuel explosion astronaute (particules ou flash)
- [ ] Ajouter feedback visuel mort joueur (explosion)
- [ ] Vérifier le comportement responsive (resize fenêtre)
- [ ] Polish des formes géométriques (couleurs, tailles, lisibilité)
- [ ] Test cross-browser (Chrome, Firefox, Edge)

**Critères de sortie :** Le jeu est jouable du début à la fin sur desktop et mobile, le HUD est lisible, les feedbacks visuels sont présents.

**Dépendances :** Phase 3.

---

### Récapitulatif des dépendances entre phases

| Phase | Dépend de | Durée estimée |
|---|---|---|
| Phase 0 — Setup | — | ~0.5 jour |
| Phase 1 — Système solaire | Phase 0 | ~1 jour |
| Phase 2 — Joueur & physique | Phase 1 | ~1.5 jours |
| Phase 3 — Gameplay astronautes | Phase 2 | ~1 jour |
| Phase 4 — HUD & polish | Phase 3 | ~0.5 jour |
| **Total** | | **~4.5 jours** |

---

## 11. Questions ouvertes & hypothèses

Toutes les questions sont résolues. Aucune question bloquante ouverte.

| # | Question | Décision |
|---|---|---|
| QO-01 | Contrôles joueur | **ZQSD** : Z = propulsion avant, Q = rotation gauche, D = rotation droite, S = propulsion arrière (frein) |
| QO-02 | Seuil vitesse explosion astronaute | **150 px/s** — à ajuster en playtest |
| QO-03 | Écran Game Over | Affiche le **score** (nb astronautes livrés) + **bouton "Rejouer"** (restart GameScene) + **bouton "Menu"** (retour MenuScene) |
| QO-04 | JavaScript ou TypeScript | **JavaScript vanilla** — le plus adapté pour un jeu Phaser 3 solo de cette taille, moins de configuration, prototypage rapide |
| QO-05 | Assets visuels | **Formes géométriques colorées** pour la v1 (cercles, polygones) |
