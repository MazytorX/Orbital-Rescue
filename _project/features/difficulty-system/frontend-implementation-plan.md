# Frontend Implementation Plan — Difficulty System

## User Q&A

| Question | Réponse | Impact sur le plan |
|---|---|---|
| Afficher les stats (inventaire, objectif, drain) sous chaque bouton dans DifficultyScene ? | **Oui** | Chaque bouton de difficulté est accompagné d'une ligne de sous-texte avec les 3 valeurs clés |
| Où afficher la difficulté dans le HUD en jeu ? | **Nouvel élément en bas à gauche** | Ajouter `_hudDifficulty` : text fixe en bas à gauche (symétrique à la barre carburant) |
| Que faire des constantes `INVENTORY_MAX`, `VICTORY_TARGET`, `FUEL_DRAIN_RATE` ? | **Les supprimer** | Tous les imports et usages de ces 3 constantes dans `GameScene`, `GameOverScene`, `VictoryScene` sont remplacés par `DIFFICULTIES[difficulty].xxx` |

---

## Scope

Frontend uniquement (jeu Phaser, pas de backend).

---

## Fichiers impactés

| Fichier | Action | Priorité |
|---|---|---|
| `src/config/constants.js` | Modifier | 1 — socle de tout |
| `src/main.js` | Modifier | 2 — enregistrement scène |
| `src/scenes/DifficultyScene.js` | **Créer** | 3 — nouvel écran |
| `src/scenes/MenuScene.js` | Modifier | 4 — redirige vers DifficultyScene |
| `src/scenes/GameScene.js` | Modifier | 5 — consomme la difficulté |
| `src/scenes/GameOverScene.js` | Modifier | 6 — transmet/reçoit difficulty |
| `src/scenes/VictoryScene.js` | Modifier | 7 — transmet/reçoit difficulty |

---

## Étape 1 — `src/config/constants.js`

### Supprimer
```js
export const INVENTORY_MAX    = 2;
export const VICTORY_TARGET   = 10;
export const FUEL_DRAIN_RATE  = 5;
```

### Ajouter (après la section `GAMEPLAY`)
```js
// --- DIFFICULTIES ---
export const DIFFICULTIES = {
  easy: {
    label:         'FACILE',
    inventoryMax:  4,
    victoryTarget: 4,
    fuelDrainRate: 1.5,
  },
  medium: {
    label:         'MOYEN',
    inventoryMax:  3,
    victoryTarget: 6,
    fuelDrainRate: 3,
  },
  hard: {
    label:         'DIFFICILE',
    inventoryMax:  2,
    victoryTarget: 10,
    fuelDrainRate: 5,
  },
};

export const DEFAULT_DIFFICULTY = 'medium';
```

---

## Étape 2 — `src/main.js`

### Ajouter l'import
```js
import { DifficultyScene } from './scenes/DifficultyScene.js';
```

### Modifier le tableau `scene`
```js
scene: [BootScene, MenuScene, DifficultyScene, GameScene, GameOverScene, VictoryScene],
```

---

## Étape 3 — `src/scenes/DifficultyScene.js` (nouveau)

### Structure complète à créer

```js
import Phaser from 'phaser';
import { createButton } from '../ui/button.js';
import { DIFFICULTIES } from '../config/constants.js';

export class DifficultyScene extends Phaser.Scene {
  constructor() {
    super({ key: 'DifficultyScene' });
  }

  create() {
    this._buildUI();
    this.scale.on('resize', this._onResize, this);
    this.events.once('shutdown', () => this.scale.off('resize', this._onResize, this));
  }

  _buildUI() {
    this.children.removeAll(true);
    const { width, height } = this.scale;
    const cx = width  / 2;
    const cy = height / 2;

    // Titre
    this.add.text(cx, cy - 160, 'CHOISISSEZ LA DIFFICULTÉ', {
      fontSize:  '36px',
      color:     '#FFFFFF',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    // --- 3 boutons de difficulté ---
    const levels = [
      { key: 'easy',   color: '#00FF88', bg: '#003322' },
      { key: 'medium', color: '#FFAA00', bg: '#332200' },
      { key: 'hard',   color: '#FF4444', bg: '#330000' },
    ];

    levels.forEach(({ key, color, bg }, i) => {
      const diff = DIFFICULTIES[key];
      const y    = cy - 60 + i * 100;

      createButton(
        this, cx, y,
        diff.label,
        () => this.scene.start('GameScene', { difficulty: key }),
        { normal: color, bg },
      );

      // Sous-texte stats
      this.add.text(
        cx, y + 34,
        `Inventaire : ${diff.inventoryMax}  ·  Objectif : ${diff.victoryTarget}  ·  Drain carburant : ${diff.fuelDrainRate}/s`,
        { fontSize: '13px', color: '#888888' },
      ).setOrigin(0.5);
    });

    // Bouton retour menu
    createButton(
      this, cx, cy + 260,
      '⌂  MENU',
      () => this.scene.start('MenuScene'),
      { normal: '#AAAAAA', bg: '#222222' },
    );
  }

  _onResize() {
    this._buildUI();
  }
}
```

### Points d'attention
- Le sous-texte sous chaque bouton reprend les 3 paramètres gameplay
- `createButton` retourne le Text Phaser, le positionnement `y + 34` est relatif au centre du bouton (hauteur padding 10 + fontSize 26 → bouton ~46px → label sort à +34 du centre)
- Couleurs : Facile = vert, Moyen = orange, Difficile = rouge — cohérent avec les conventions existantes

---

## Étape 4 — `src/scenes/MenuScene.js`

### Modifier le bouton JOUER
```js
// Avant
() => this.scene.start('GameScene'),

// Après
() => this.scene.start('DifficultyScene'),
```

### Modifier le sous-titre (texte statique → générique)
```js
// Avant
'Sauvez 10 astronautes perdus dans le système solaire'

// Après
'Sauvez les astronautes perdus dans le système solaire'
```

---

## Étape 5 — `src/scenes/GameScene.js`

### 5a — Ajouter `init()` (avant `create()`)
```js
/** @param {{ difficulty?: string }} data */
init(data) {
  this.difficulty = data?.difficulty ?? 'medium';
}
```

### 5b — Résolution des paramètres au début de `create()`
En tête de `create()`, après la résolution de `this.sunX / this.sunY` :
```js
const diff = DIFFICULTIES[this.difficulty] ?? DIFFICULTIES['medium'];
this._inventoryMax  = diff.inventoryMax;
this._victoryTarget = diff.victoryTarget;
this._fuelDrainRate = diff.fuelDrainRate;
```

### 5c — Supprimer les imports de constantes retirées
```js
// Retirer de la liste d'imports :
INVENTORY_MAX,
VICTORY_TARGET,
FUEL_DRAIN_RATE,

// Ajouter :
DIFFICULTIES,
```

### 5d — Remplacer les usages des 3 constantes
Toutes les occurrences dans GameScene :

| Ancienne référence | Nouvelle référence |
|---|---|
| `INVENTORY_MAX` | `this._inventoryMax` |
| `VICTORY_TARGET` | `this._victoryTarget` |
| `FUEL_DRAIN_RATE` | `this._fuelDrainRate` |

Occurrences dans GameScene (5 endroits) :
1. `update()` ligne : `if (this.player.inventory >= INVENTORY_MAX)` → `this._inventoryMax`
2. `update()` ligne : `if (this.delivered >= VICTORY_TARGET)` → `this._victoryTarget`
3. `update()` ligne : `this.player.fuel -= FUEL_DRAIN_RATE * dt` (×2, thrust et brake) → `this._fuelDrainRate`
4. `_updateHUD()` : `À BORD  ${this.player.inventory} / ${INVENTORY_MAX}` → `this._inventoryMax`
5. `_updateHUD()` : `LIVRÉS  ${this.delivered} / ${VICTORY_TARGET}` → `this._victoryTarget`

### 5e — Transmettre `difficulty` lors des transitions de scène
```js
// Dans _killPlayer() — transition vers GameOverScene
this.scene.start('GameOverScene', {
  delivered:  this.delivered,
  killed:     this.killed,
  difficulty: this.difficulty,
});

// Dans update() — transition vers VictoryScene
this.scene.start('VictoryScene', { difficulty: this.difficulty });
```

### 5f — HUD difficulté (bas à gauche)
Dans `create()`, après la barre carburant :
```js
this._hudDifficulty = this.add
  .text(16, this.scale.height - 32, '', {
    fontSize:        '13px',
    color:           '#888888',
    fontStyle:       'bold',
    backgroundColor: '#00000055',
    padding:         { x: 8, y: 4 },
  })
  .setScrollFactor(0)
  .setDepth(20)
  .setOrigin(0, 0.5);
```

Dans `_updateHUD()`, ajouter :
```js
this._hudDifficulty.setText(DIFFICULTIES[this.difficulty]?.label ?? 'MOYEN');
```

Dans `_onResize()`, ajouter :
```js
this._hudDifficulty.setY(height - 32);
```

---

## Étape 6 — `src/scenes/GameOverScene.js`

### 6a — Ajouter `DIFFICULTIES` à l'import
```js
import { DIFFICULTIES } from '../config/constants.js';
```

### 6b — Supprimer l'import `VICTORY_TARGET`
```js
// Retirer :
import { VICTORY_TARGET } from '../config/constants.js';
```

### 6c — Étendre `init()`
```js
init(data) {
  this.delivered  = data?.delivered  ?? 0;
  this.killed     = data?.killed     ?? 0;
  this.difficulty = data?.difficulty ?? 'medium';
}
```

### 6d — Modifier `_buildUI()`
Texte "Astronautes livrés" :
```js
// Avant
`Astronautes livrés : ${this.delivered} / ${VICTORY_TARGET}`

// Après
`Astronautes livrés : ${this.delivered} / ${DIFFICULTIES[this.difficulty].victoryTarget}`
```

Bouton **↺ REJOUER** :
```js
// Avant
() => this.scene.start('GameScene'),

// Après
() => this.scene.start('GameScene', { difficulty: this.difficulty }),
```

---

## Étape 7 — `src/scenes/VictoryScene.js`

### 7a — Modifier les imports
```js
// Retirer :
import { VICTORY_TARGET } from '../config/constants.js';

// Ajouter :
import { DIFFICULTIES } from '../config/constants.js';
```

### 7b — Ajouter `init()`
```js
/** @param {{ difficulty?: string }} data */
init(data) {
  this.difficulty = data?.difficulty ?? 'medium';
}
```

### 7c — Modifier `_buildUI()`

Texte "${VICTORY_TARGET} astronautes sauvés !" :
```js
// Avant
`${VICTORY_TARGET} astronautes sauvés !`

// Après
`${DIFFICULTIES[this.difficulty].victoryTarget} astronautes sauvés !`
```

Ajouter bouton **↺ REJOUER** (avant le bouton **⌂ MENU**) :
```js
// Repositionner le bouton MENU vers le bas
// Avant : MENU à cy + 80
// Après :
createButton(
  this, cx, cy + 80,
  '↺  REJOUER',
  () => this.scene.start('GameScene', { difficulty: this.difficulty }),
  { normal: '#00FF88', bg: '#003322' },
);

createButton(
  this, cx, cy + 140,
  '⌂  MENU',
  () => this.scene.start('MenuScene'),
  { normal: '#FFD700', bg: '#332200' },
);
```

---

## Ordre d'implémentation recommandé

```
1. constants.js       — DIFFICULTIES + suppression des 3 constantes
2. main.js            — enregistrement DifficultyScene
3. DifficultyScene.js — création du fichier
4. MenuScene.js       — redirection vers DifficultyScene
5. GameScene.js       — init() + paramètres dynamiques + HUD difficulté
6. GameOverScene.js   — init() difficulty + bouton rejouer + texte
7. VictoryScene.js    — init() difficulty + bouton rejouer + texte
```

> Respecter cet ordre car `constants.js` doit être modifié en premier (les autres fichiers en dépendent immédiatement).

---

## Points de vigilance

1. **`GameScene` : 2 drains de carburant** — les lignes `this.player.fuel -= FUEL_DRAIN_RATE * dt` apparaissent deux fois (thrust et brake). Les deux doivent utiliser `this._fuelDrainRate`.
2. **Fallback `?? 'medium'`** — partout où `data?.difficulty` est lu, le fallback `'medium'` protège contre un appel direct à `GameScene` sans données (ex : depuis `MenuScene` si quelqu'un appelle directement `GameScene`).
3. **`DIFFICULTIES[this.difficulty]`** — utiliser `?? DIFFICULTIES['medium']` dans `GameScene.create()` pour se prémunir d'une clé invalide.
4. **`VictoryScene.init()`** — méthode absente actuellement : l'ajouter ne casse rien (Phaser appelle `init()` si elle existe, l'ignore sinon).
5. **`_onResize()` de `GameScene`** — penser à repositionner `_hudDifficulty.setY(height - 32)` dans la méthode `_onResize` existante.
