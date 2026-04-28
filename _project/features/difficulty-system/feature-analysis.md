# Feature Analysis — Difficulty System

## Overview

Le système de difficulté permet au joueur de choisir son niveau de challenge avant chaque partie via un écran dédié (`DifficultyScene`) intercalé entre le menu principal et la partie. La difficulté choisie module trois paramètres gameplay : la capacité d'inventaire, l'objectif de livraisons pour gagner, et la vitesse de consommation du carburant. Quand le joueur relance une partie (via « Rejouer » en Game Over ou en Victoire), il repart directement dans la même difficulté, sans repasser par cet écran.

---

## User Flows

### Happy path — première partie
1. Joueur lance l'application → `BootScene` → `MenuScene`
2. Joueur clique **▶ JOUER** → `DifficultyScene`
3. Joueur clique sur un bouton de difficulté (Facile / Moyen / Difficile)
4. `GameScene` démarre avec les paramètres de la difficulté choisie
5. Joueur joue jusqu'à la victoire → `VictoryScene` (affiche la difficulté jouée)
6. Joueur clique **↺ REJOUER** → `GameScene` redémarre avec la même difficulté (sans repasser par `DifficultyScene`)

### Variante — Game Over puis rejouer
1. Joueur meurt → `GameOverScene` (affiche la difficulté jouée)
2. Joueur clique **↺ REJOUER** → `GameScene` redémarre avec la même difficulté

### Variante — Retour au menu
- Depuis `DifficultyScene` : bouton **⌂ MENU** → retour à `MenuScene`
- Depuis `GameOverScene` ou `VictoryScene` : bouton **⌂ MENU** → `MenuScene`
- La prochaine partie depuis le menu repassera par `DifficultyScene`

---

## Functional Requirements

| ID   | Exigence |
|------|----------|
| FR-1 | Un nouvel écran `DifficultyScene` est inséré entre `MenuScene` et `GameScene` |
| FR-2 | `DifficultyScene` affiche 3 boutons de difficulté : Facile, Moyen, Difficile |
| FR-3 | `DifficultyScene` affiche un bouton retour vers `MenuScene` |
| FR-4 | La difficulté est transmise à `GameScene` via les données de lancement Phaser (`scene.start('GameScene', { difficulty })`) |
| FR-5 | `GameScene` lit la difficulté via `init(data)` et applique les paramètres correspondants |
| FR-6 | `GameScene` transmet la difficulté à `GameOverScene` et `VictoryScene` via `scene.start()` |
| FR-7 | `GameOverScene` et `VictoryScene` reçoivent la difficulté et l'utilisent pour le bouton « Rejouer » |
| FR-8 | Le bouton « Rejouer » relance `GameScene` avec la difficulté mémorisée (sans passer par `DifficultyScene`) |
| FR-9 | `VictoryScene` reçoit un bouton **↺ REJOUER** (absent actuellement) en plus du bouton **⌂ MENU** |
| FR-10 | Le HUD en jeu affiche la difficulté active (label textuel dans le coin, style cohérent avec le HUD existant) |
| FR-11 | Le sous-titre de `MenuScene` est mis à jour pour refléter la variabilité de l'objectif |

---

## Paramètres par difficulté

```
DIFFICULTIES = {
  easy: {
    label:          'FACILE',
    inventoryMax:   4,
    victoryTarget:  4,
    fuelDrainRate:  1.5,
  },
  medium: {
    label:          'MOYEN',
    inventoryMax:   3,
    victoryTarget:  6,
    fuelDrainRate:  3,
  },
  hard: {
    label:          'DIFFICILE',
    inventoryMax:   2,
    victoryTarget:  10,
    fuelDrainRate:  5,
  },
}
```

Ces valeurs sont définies dans `src/config/constants.js` comme objet exporté `DIFFICULTIES`.

---

## Transmission de données entre scènes (Data Flow)

```
MenuScene
  └─ scene.start('DifficultyScene')

DifficultyScene
  ├─ scene.start('MenuScene')                          ← bouton retour
  └─ scene.start('GameScene', { difficulty: 'easy'|'medium'|'hard' })

GameScene.init({ difficulty })
  └─ this.difficulty = difficulty  (stocker pour transmission)
  └─ scene.start('GameOverScene', { delivered, killed, difficulty })
  └─ scene.start('VictoryScene', { difficulty })

GameOverScene.init({ delivered, killed, difficulty })
  └─ bouton Rejouer → scene.start('GameScene', { difficulty })
  └─ bouton Menu    → scene.start('MenuScene')

VictoryScene.init({ difficulty })
  └─ bouton Rejouer → scene.start('GameScene', { difficulty })
  └─ bouton Menu    → scene.start('MenuScene')
```

La clé `difficulty` est une chaîne parmi `'easy'`, `'medium'`, `'hard'`.

---

## Modifications fichier par fichier

### `src/config/constants.js`
- Ajouter l'export `DIFFICULTIES` (objet avec les 3 niveaux)
- Conserver `INVENTORY_MAX`, `VICTORY_TARGET`, `FUEL_DRAIN_RATE` comme valeurs par défaut (médium), pour éviter de casser les imports existants non liés à la difficulté — **ou** les retirer si GameScene n'en a plus besoin directement

### `src/main.js`
- Importer et enregistrer `DifficultyScene` dans le tableau `scene`
- L'ordre doit être : `[BootScene, MenuScene, DifficultyScene, GameScene, GameOverScene, VictoryScene]`

### `src/scenes/MenuScene.js` *(modification)*
- Bouton **▶ JOUER** : `scene.start('DifficultyScene')` au lieu de `'GameScene'`
- Sous-titre : mettre à jour le texte (ex. : « Sauvez les astronautes perdus dans le système solaire »)

### `src/scenes/DifficultyScene.js` *(nouveau fichier)*
- Suit le même pattern que les scènes existantes : `constructor`, `create`, `_buildUI`, `_onResize`
- Titre « CHOISISSEZ LA DIFFICULTÉ »
- 3 boutons de difficulté avec couleur distinctive (vert pour Facile, orange pour Moyen, rouge pour Difficile)
- Bouton **⌂ MENU** retour
- Chaque bouton de difficulté appelle `scene.start('GameScene', { difficulty: '...' })`

### `src/scenes/GameScene.js` *(modification)*
- Ajouter méthode `init(data)` qui stocke `this.difficulty = data?.difficulty ?? 'medium'`
- Résoudre les paramètres au début de `create()` via `DIFFICULTIES[this.difficulty]` et stocker en propriétés d'instance : `this._inventoryMax`, `this._victoryTarget`, `this._fuelDrainRate`
- Remplacer toutes les références aux constantes `INVENTORY_MAX`, `VICTORY_TARGET`, `FUEL_DRAIN_RATE` par les propriétés d'instance
- Dans `_killPlayer()` et la transition victoire : transmettre `this.difficulty`
- HUD : ajouter un label de difficulté (ex. : `FACILE` en bas à gauche ou comme 4ᵉ élément HUD)

### `src/scenes/GameOverScene.js` *(modification)*
- `init(data)` : ajouter `this.difficulty = data?.difficulty ?? 'medium'`
- Bouton **↺ REJOUER** : passer `{ difficulty: this.difficulty }` à `GameScene`
- Affichage de la difficulté dans l'écran (label facultatif mais cohérent avec le HUD)
- `VICTORY_TARGET` dans le texte doit utiliser `DIFFICULTIES[this.difficulty].victoryTarget`

### `src/scenes/VictoryScene.js` *(modification)*
- `init(data)` : ajouter `this.difficulty = data?.difficulty ?? 'medium'`
- Ajouter bouton **↺ REJOUER** (avant le bouton **⌂ MENU**) qui lance `GameScene` avec `{ difficulty: this.difficulty }`
- `VICTORY_TARGET` dans le texte doit utiliser `DIFFICULTIES[this.difficulty].victoryTarget`

---

## Conventions du codebase à respecter

| Convention | Détail |
|---|---|
| **Pattern scène** | `constructor()` → `create()` qui appelle `_buildUI()` → `_onResize()` qui rappelle `_buildUI()` ; listener `scale.on('resize')` + nettoyage `events.once('shutdown')` |
| **Boutons** | Utiliser `createButton(scene, x, y, label, onClick, colors)` de `src/ui/button.js` |
| **Couleurs boutons** | Vert `#00FF88` / `#003322` (action positive), Gris `#AAAAAA` / `#222222` (neutre), Rouge `#FF4444` / `#330000` (danger), Or `#FFD700` / `#332200` (victoire) |
| **HUD** | `setScrollFactor(0)`, `setDepth(20)`, style `{ fontSize: '17px', color: '#FFFFFF', fontStyle: 'bold', backgroundColor: '#00000055', padding: { x: 10, y: 5 } }` |
| **Passage de données entre scènes** | `scene.start('Key', { ... })` + réception dans `init(data)` |
| **Imports constants** | Import nommé depuis `'../config/constants.js'` |
| **Modules** | ESModules (`import`/`export`), pas de `require` |
| **Nommage** | camelCase propriétés privées préfixées `_`, PascalCase classes, UPPER_SNAKE_CASE constantes |
| **Pas de framework UI** | Phaser natif uniquement (`scene.add.text`, `scene.add.graphics`, etc.) |

---

## Non-Functional Requirements

- **Performance** : la `DifficultyScene` est aussi légère que `MenuScene` (textes + boutons seulement, pas d'assets supplémentaires)
- **Responsive** : `_onResize()` obligatoire sur la nouvelle scène, conforme au pattern existant (`Phaser.Scale.RESIZE`)
- **Robustesse** : si `difficulty` est absent ou invalide lors de l'`init()`, fallback sur `'medium'`

---

## Out of Scope

- Modification des paramètres de gravité, vitesse des planètes ou des astéroïdes selon la difficulté
- Difficulté personnalisée / curseurs de réglage fin
- Sauvegarde persistante de la difficulté préférée (localStorage, etc.)
- Tutoriel ou description textuelle détaillée de chaque niveau dans l'écran de sélection
- Contrôle du volume selon la difficulté

---

## Open Questions & Assumptions

| # | Question / Hypothèse |
|---|---|
| OQ-1 | **Hypothèse** : `difficulty` est passé comme chaîne `'easy'|'medium'|'hard'` (pas d'enum, pas d'objet entier). Simple et suffisant. |
| OQ-2 | **Hypothèse** : les constantes `INVENTORY_MAX`, `VICTORY_TARGET`, `FUEL_DRAIN_RATE` dans `constants.js` sont conservées (valeurs médium) pour ne pas casser d'éventuels autres usages, mais `GameScene` ne les utilisera plus directement — elle utilisera `DIFFICULTIES[this.difficulty]`. |
| OQ-3 | **Décision** : la `DifficultyScene` affiche les 3 paramètres clés de chaque niveau (inventaire, objectif, drain) sous chaque bouton, pour aider le joueur à choisir en connaissance de cause. À valider. |
| OQ-4 | **Décision** : le label de difficulté dans le HUD en jeu est affiché en bas à droite (4ᵉ élément), à côté de la barre carburant — positionnement exact à ajuster lors de l'implémentation. |
| OQ-5 | `VictoryScene` n'a actuellement pas de méthode `init()`. L'ajouter est nécessaire pour recevoir `difficulty`. |
