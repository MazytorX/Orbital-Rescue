# Sprites des planètes — Documentation technique

> Documentation technique · Orbital Rescue · feature `planet-sprites`
> Voir aussi : [Documentation fonctionnelle](./main.md)

---

## Périmètre du changement

| Fichier | Type | Résumé |
|---------|------|--------|
| `public/sprites/sun.png` | Déplacé | Depuis `assets/sprites/` → servi par Vite |
| `public/sprites/mercury.png` | Déplacé | idem |
| `public/sprites/venus.png` | Déplacé | idem |
| `public/sprites/earth.png` | Déplacé | idem |
| `public/sprites/mars.png` | Déplacé | idem |
| `src/config/constants.js` | Modifié | `spriteKey` ajouté dans chaque planète ; `color` et `SUN_COLOR` supprimés |
| `src/objects/Planet.js` | Modifié | Corps visuel : `add.circle` → `add.image().setDisplaySize()` ; indicateur supprimé |
| `src/scenes/GameScene.js` | Modifié | `preload()` + 5 `load.image` ; `create()` Soleil remplacé ; import `ASTRONAUT_COLOR` mort supprimé |

**Ce qui n'a pas changé :** `CollisionSystem`, `GravitySystem`, `Station`, `Player`, `Astronaut`, `AsteroidBelt`.

---

## Architecture

Cette feature ne modifie pas la structure du projet. Elle suit les conventions existantes :

| Convention | Application |
|------------|-------------|
| `Phaser.GameObjects.Container` comme classe de base | `Planet` unchanged |
| Enfants graphiques via `scene.add.*()` + `this.add()` | `scene.add.image(...)` ajouté dans le Container |
| `scene.add.existing(this)` en fin de constructeur | Inchangé |
| Assets statiques dans `public/` (Vite) | `public/sprites/*.png` |
| Constantes centralisées dans `constants.js` | `spriteKey` ajouté dans `PLANETS` |

---

## Changements détaillés

### `src/config/constants.js`

**Supprimé :**
- `export const SUN_COLOR = 0xFFD700` — plus aucun usage après remplacement

**Modifié** (chaque entrée de `PLANETS`) :
- Suppression du champ `color` (ex : `0x4488FF` pour la Terre)
- Ajout du champ `spriteKey` (ex : `'earth'`)

```js
// AVANT
earth: { name: 'Terre', radius: 32, color: 0x4488FF, ... }

// APRÈS
earth: { name: 'Terre', spriteKey: 'earth', radius: 32, ... }
```

`config.radius` est inchangé — c'est la seule source de vérité pour les hitbox (CollisionSystem) et la gravité (GravitySystem).

---

### `src/objects/Planet.js`

**Corps visuel :** remplacement du cercle coloré + indicateur blanc par un `Image` Phaser dimensionné sur `radius`.

```js
// AVANT
const body = scene.add.circle(0, 0, config.radius, config.color);
this.add(body);
const indicator = scene.add.circle(0, -config.radius * 0.7, config.radius * 0.25, 0xFFFFFF);
this.add(indicator);

// APRÈS
const body = scene.add.image(0, 0, config.spriteKey)
  .setDisplaySize(config.radius * 2, config.radius * 2);
this.add(body);
```

**Pourquoi `setDisplaySize(r*2, r*2)` ?**
- Normalise la taille d'affichage quel que soit le format natif du PNG.
- Garantit l'alignement exact entre visuel et hitbox (`config.radius`).
- Force un carré : légère déformation si le PNG n'est pas carré, acceptable pour des sprites sphériques.

**Rotation propre :** inchangée. `this.rotation += this.config.spinSpeed * dt` sur le Container fait tourner le sprite avec lui.

---

### `src/scenes/GameScene.js`

#### `preload()` — chargement des textures

```js
this.load.image('sun',     'sprites/sun.png');
this.load.image('mercury', 'sprites/mercury.png');
this.load.image('venus',   'sprites/venus.png');
this.load.image('earth',   'sprites/earth.png');
this.load.image('mars',    'sprites/mars.png');
```

Les clés (`'sun'`, `'mercury'`, etc.) correspondent aux `spriteKey` dans `PLANETS`.

#### `create()` — rendu du Soleil

Le Soleil n'est pas un objet `Planet` — il est rendu directement dans la scène.

```js
// Halo glow (couleur inline — SUN_COLOR supprimé)
this.add.circle(this.sunX, this.sunY, SUN_RADIUS * 1.4, 0xFFD700, 0.15);
// Sprite (au-dessus du halo — ordre de création = ordre de rendu)
this.add.image(this.sunX, this.sunY, 'sun')
  .setDisplaySize(SUN_RADIUS * 2, SUN_RADIUS * 2);
```

> Le cercle glow est créé **avant** l'image : dans Phaser, les objets ajoutés en premier sont rendus en-dessous (z-order par ordre d'ajout).

#### Import nettoyé

`ASTRONAUT_COLOR` était importé mais jamais utilisé dans GameScene.js (l'astronaute utilise sa propre importation dans `Astronaut.js`). Import supprimé lors de la review.

---

## Flux de données

```
constants.js
  PLANETS[key].spriteKey  ──►  Planet.js constructor
                                └─ scene.add.image(0, 0, spriteKey)
                                     .setDisplaySize(radius*2, radius*2)

GameScene.preload()
  load.image('sun'|'mercury'|...)  ──►  cache textures Phaser

GameScene.create()
  add.circle(sunX, sunY, ...)   ← halo glow
  add.image(sunX, sunY, 'sun')  ← sprite Soleil
```

---

## Performance

| Aspect | Note |
|--------|------|
| 5 textures PNG chargées une seule fois dans `preload()` | Pas d'impact sur le framerate en jeu |
| Taille totale des sprites | ~160 Ko (28–33 Ko chacun) — négligeable |
| `setDisplaySize` | Opération GPU légère — redimensionnement via UV mapping, pas de copie mémoire |

---

## Tests

Pas de suite de tests automatisés dans le projet.

```bash
npm run build   # vérification bundler (doit exit 0)
npm run dev     # vérification visuelle manuelle
```

Voir [checklist de vérification](./main.md#checklist-de-vérification-manuelle).

---

## Améliorations futures

| Amélioration | Priorité estimée |
|--------------|-----------------|
| Scrolling de texture pour simuler la rotation de surface | LOW — hors scope v1 |
| `SUN_GLOW_COLOR` dans `constants.js` (couleur inline `0xFFD700` actuellement) | VERY LOW |
| Atlas de sprites (un seul fichier PNG pour toutes les planètes) | LOW — optimisation si d'autres sprites sont ajoutés |

---

## Liens

- [Documentation fonctionnelle](./main.md)
- [Feature analysis](./../../../_project/features/planet-sprites/feature-analysis.md)
- [Plan d'implémentation](./../../../_project/features/planet-sprites/frontend-implementation-plan.md)
- [Review 2026-04-28](./../../../_project/features/planet-sprites/reviews/2026-04-28-planet-sprites.md)
