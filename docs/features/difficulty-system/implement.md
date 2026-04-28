# Système de difficulté — Documentation technique

> Voir [main.md](./main.md) pour la documentation fonctionnelle.
>
> Artefacts source : [`_project/features/difficulty-system/`](../../../_project/features/difficulty-system/)

---

## Périmètre de la modification

Feature ajoutée from scratch. 1 fichier créé, 6 fichiers existants modifiés.

| Fichier | Nature |
|---|---|
| `src/scenes/DifficultyScene.js` | **Créé** — nouvel écran de sélection |
| `src/config/constants.js` | Suppression de `INVENTORY_MAX`, `VICTORY_TARGET`, `FUEL_DRAIN_RATE` ; ajout de `DIFFICULTIES` et `DEFAULT_DIFFICULTY` |
| `src/main.js` | Import + enregistrement de `DifficultyScene` |
| `src/scenes/MenuScene.js` | Bouton JOUER → `DifficultyScene`, sous-titre générique |
| `src/scenes/GameScene.js` | Ajout de `init()`, paramètres dynamiques depuis `DIFFICULTIES`, HUD difficulté |
| `src/scenes/GameOverScene.js` | `init()` étendu, bouton REJOUER transmet `difficulty`, objectif dynamique |
| `src/scenes/VictoryScene.js` | `init()` ajouté, bouton REJOUER ajouté, objectif dynamique |

---

## Architecture & modules

```
src/
├── config/
│   └── constants.js          ← DIFFICULTIES, DEFAULT_DIFFICULTY
├── scenes/
│   ├── DifficultyScene.js    ← nouvel écran (boutons + stats)
│   ├── MenuScene.js          ← redirige vers DifficultyScene
│   ├── GameScene.js          ← init(), _inventoryMax/_victoryTarget/_fuelDrainRate, _hudDifficulty
│   ├── GameOverScene.js      ← difficulty dans init(), REJOUER transmet difficulty
│   └── VictoryScene.js       ← idem + bouton REJOUER ajouté
└── main.js                   ← DifficultyScene enregistrée
```

---

## Flux de données entre scènes

```
MenuScene
  └─ scene.start('DifficultyScene')

DifficultyScene
  ├─ scene.start('MenuScene')                              ← bouton retour
  └─ scene.start('GameScene', { difficulty: key })        ← bouton Facile/Moyen/Difficile

GameScene.init({ difficulty })
  └─ this.difficulty = difficulty ?? DEFAULT_DIFFICULTY
  └─ scene.start('GameOverScene', { delivered, killed, difficulty })   ← mort
  └─ scene.start('VictoryScene', { difficulty })                       ← victoire

GameOverScene.init({ delivered, killed, difficulty })
  └─ bouton REJOUER → scene.start('GameScene', { difficulty })
  └─ bouton MENU    → scene.start('MenuScene')

VictoryScene.init({ difficulty })
  └─ bouton REJOUER → scene.start('GameScene', { difficulty })
  └─ bouton MENU    → scene.start('MenuScene')
```

La clé `difficulty` est une chaîne `'easy' | 'medium' | 'hard'`. Fallback : `DEFAULT_DIFFICULTY = 'medium'`.

---

## Constantes ajoutées / supprimées

### Supprimées
```js
// Avant (src/config/constants.js)
export const INVENTORY_MAX   = 2;
export const VICTORY_TARGET  = 10;
export const FUEL_DRAIN_RATE = 5;
```

### Ajoutées
```js
// Après (src/config/constants.js)
export const DIFFICULTIES = {
  easy:   { label: 'FACILE',    inventoryMax: 4, victoryTarget: 4,  fuelDrainRate: 1.5 },
  medium: { label: 'MOYEN',     inventoryMax: 3, victoryTarget: 6,  fuelDrainRate: 3   },
  hard:   { label: 'DIFFICILE', inventoryMax: 2, victoryTarget: 10, fuelDrainRate: 5   },
};

export const DEFAULT_DIFFICULTY = 'medium';
```

---

## Chemins de code clés

### Résolution des paramètres en début de partie

```js
// GameScene.init()
this.difficulty = data?.difficulty ?? DEFAULT_DIFFICULTY;

// GameScene.create()
const diff = DIFFICULTIES[this.difficulty] ?? DIFFICULTIES[DEFAULT_DIFFICULTY];
this._inventoryMax  = diff.inventoryMax;
this._victoryTarget = diff.victoryTarget;
this._fuelDrainRate = diff.fuelDrainRate;
```

### Consommation de carburant (chaque frame)

```js
// GameScene.update()
this.player.fuel -= this._fuelDrainRate * dt;  // thrust
this.player.fuel -= this._fuelDrainRate * dt;  // brake
```

### Condition de victoire

```js
// GameScene.update()
if (this.delivered >= this._victoryTarget) {
  this.scene.start('VictoryScene', { difficulty: this.difficulty });
}
```

### HUD difficulté

```js
// GameScene.create() — setText une seule fois (valeur immuable en jeu)
this._hudDifficulty.setText(DIFFICULTIES[this.difficulty]?.label ?? DIFFICULTIES[DEFAULT_DIFFICULTY].label);

// GameScene._onResize() — repositionnement
this._hudDifficulty.setY(height - 32);
```

---

## Structure de `DifficultyScene`

Suit le pattern commun à toutes les scènes du projet :

```js
export class DifficultyScene extends Phaser.Scene {
  constructor()  { super({ key: 'DifficultyScene' }); }
  create()       { this._buildUI(); /* resize listener + cleanup */ }
  _buildUI()     { this.children.removeAll(true); /* titre + boutons + stats */ }
  _onResize()    { this._buildUI(); }
}
```

Rendu dans `_buildUI()` :
- Titre « CHOISISSEZ LA DIFFICULTÉ »
- 3 boutons via `createButton()` (vert / orange / rouge selon le niveau)
- Sous chaque bouton : une ligne de sous-texte listant `inventoryMax`, `victoryTarget`, `fuelDrainRate`
- Bouton ⌂ MENU en bas

---

## Gestion des objets Phaser (lifecycle)

Tous les objets texte et boutons de `DifficultyScene`, `GameOverScene`, `VictoryScene` sont détruits via `this.children.removeAll(true)` à chaque appel de `_buildUI()` (pattern existant). Aucun leak.

Le `_hudDifficulty` de `GameScene` est un Text Phaser standard avec `setScrollFactor(0)` et `setDepth(20)` ; il est détruit automatiquement à la fermeture de la scène.

---

## HUD difficulté — géométrie

```
Label difficulté : x = 16, y = height - 32, origin = (0, 0.5)
Barre carburant  : x = width/2 - 110, y = height - 32, w = 220, h = 14 px
Label CARBURANT  : x = width/2, y = height - 46
```

Le label difficulté (gauche) et la barre carburant (centre) partagent le même `y` mais des positions X distinctes — aucune superposition même sur des petits écrans (≥ 300 px de large).

---

## Stratégie de test

Pas de suite de tests automatisés dans ce projet.

**Démarrer le jeu :**
```
npm run dev
```
puis ouvrir http://localhost:5173

Voir la checklist manuelle complète dans [`_project/features/difficulty-system/implementation-results.md`](../../../_project/features/difficulty-system/implementation-results.md).

---

## Considérations de performance

- `DifficultyScene` ne charge aucun asset supplémentaire : rendu texte Phaser uniquement.
- Le label de difficulté dans le HUD (`_hudDifficulty`) est mis à jour **une seule fois** par session (dans `create()`), et non à chaque frame — contrairement aux autres compteurs HUD dont la valeur évolue.

---

## Considérations de sécurité

Jeu client-side uniquement. Aucune surface d'attaque réseau introduite. La clé `difficulty` est validée implicitement : toute valeur absente ou invalide tombe sur `DEFAULT_DIFFICULTY` via l'opérateur `??` et le fallback `DIFFICULTIES[DEFAULT_DIFFICULTY]`.

---

## Dette technique connue

| Élément | Impact | Action recommandée |
|---|---|---|
| La difficulté n'est pas affichée dans `GameOverScene` ni `VictoryScene` | UX légèrement incomplète | Ajouter un label discret « Difficulté : DIFFICILE » dans `_buildUI()` de ces scènes |
| Pas de mise en évidence du bouton actif dans `DifficultyScene` | Cosmétique | Ajouter un état visuel « sélectionné » ou un hover persistant si la feature évolue vers un menu de config |
| `Z + S` simultanés consomment `2 × _fuelDrainRate * dt` | Faible (cas rare, déjà présent avant la feature) | Combiner en une seule consommation par frame |
