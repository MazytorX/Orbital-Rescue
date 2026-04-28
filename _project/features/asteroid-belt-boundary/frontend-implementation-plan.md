# Plan d'implémentation Frontend — Asteroid Belt Boundary

> **Périmètre** : frontend uniquement (jeu navigateur Phaser.js, aucun backend).

---

## User Q&A

| Question | Réponse utilisateur | Impact sur le plan |
|----------|---------------------|--------------------|
| Rendu visuel des astéroïdes | Polygone irrégulier (points aléatoires autour du centre) | Chaque astéroïde stocke un tableau de sommets pré-calculés en espace local ; rendu via `fillPoints()` dans le pass Graphics batch |
| Profondeur visuelle de la ceinture | Devant tout, joueur inclus (effet de menace) | `AsteroidBelt` instancié **après** le joueur dans `create()` + `setDepth(5)` pour garantir la superposition (HUD reste à 20/25) |
| Effet visuel d'approche (halo, assombrissement) | Aucun — hors scope | Open Questions #3 et #4 de l'analyse restent non-implémentées |

---

## Vue d'ensemble des modifications

| Fichier | Type | Résumé |
|---------|------|--------|
| `src/config/constants.js` | Modification | Ajout des constantes `BELT_*` |
| `src/objects/AsteroidBelt.js` | Création | Classe gérant le rendu et les données de la ceinture |
| `src/systems/CollisionSystem.js` | Modification | Ajout de `checkPlayerBelt()` |
| `src/scenes/GameScene.js` | Modification | Intégration de la ceinture + correction du bug de spawn |

---

## 1. `src/config/constants.js`

Ajouter à la fin du fichier, dans une section `// --- CEINTURE D'ASTÉROÏDES ---` :

```js
// --- CEINTURE D'ASTÉROÏDES ---
export const BELT_RADIUS              = 1150;  // rayon central de la bande (px)
export const BELT_HALF_WIDTH          = 40;    // demi-largeur visuelle (px)
export const BELT_KILL_RADIUS         = 1110;  // rayon intérieur = zone de kill radiale (px)
export const BELT_OUTER_RADIUS        = 1190;  // rayon extérieur de la bande visuelle (px)
export const BELT_ASTEROID_COUNT      = 240;   // nombre d'astéroïdes
export const BELT_ASTEROID_RADIUS_MIN = 8;     // rayon d'affichage minimum (px)
export const BELT_ASTEROID_RADIUS_MAX = 18;    // rayon d'affichage maximum (px)
export const BELT_ASTEROID_HITBOX_RADIUS = 12; // rayon de hitbox uniforme (px)
export const BELT_ORBIT_SPEED         = 0.025; // vitesse orbitale (rad/s) — moitié de Mars
```

---

## 2. `src/objects/AsteroidBelt.js` (nouveau fichier)

### Responsabilités
- Stocker les données de chaque astéroïde dans `this._asteroids[]`.
- Maintenir un angle orbital global `this._orbitAngle` incrémenté à chaque frame.
- Redessiner tous les astéroïdes en un seul pass via un `Phaser.GameObjects.Graphics`.
- Exposer `this.asteroids` (getter sur `this._asteroids`) pour le `CollisionSystem`.

### Structure de données d'un astéroïde

```js
{
  angle,        // angle orbital initial sur la ceinture (rad) — équidistribué + jitter
  orbitRadius,  // rayon d'orbite = BELT_RADIUS + jitter aléatoire dans ±BELT_HALF_WIDTH * 0.8
  displayRadius,// rayon d'affichage entre RADIUS_MIN et RADIUS_MAX
  selfAngle,    // angle de rotation propre courant (rad)
  selfSpeed,    // vitesse de rotation propre (rad/s), signée (±0.3–1.2)
  color,        // entier hex 0x888888–0xAAAAAA
  vertices,     // tableau de { dx, dy } — 7 à 9 sommets en espace local, pré-calculés
}
```

### Algorithme de génération des sommets (`_buildVertices(n, radius)`)
- Tirer `n` (7–9 au hasard) angles équidistribués sur [0, 2π] avec jitter angulaire (±10 %).
- Pour chaque angle, rayon local = `radius * (0.65 + Math.random() * 0.35)`.
- Retourner `[{ dx: r*cos(a), dy: r*sin(a) }, ...]`.

### Méthode `update(delta)`
1. `dt = delta / 1000`
2. `this._orbitAngle += BELT_ORBIT_SPEED * dt`
3. `this._gfx.clear()`
4. Pour chaque astéroïde :
   - Incrémenter `selfAngle += selfSpeed * dt`
   - Calculer la position monde :
     ```
     worldAngle = asteroid.angle + this._orbitAngle
     wx = this.sunX + cos(worldAngle) * asteroid.orbitRadius
     wy = this.sunY + sin(worldAngle) * asteroid.orbitRadius
     ```
   - Transformer les sommets locaux par `selfAngle` (rotation 2D) puis translater en `(wx, wy)`.
   - Appeler `this._gfx.fillStyle(asteroid.color, 1)` puis `this._gfx.fillPoints(points, true)`.

### Constructeur

```js
constructor(scene, sunX, sunY) {
  super(scene, 0, 0);            // container centré sur l'origine monde
  this.sunX = sunX;
  this.sunY = sunY;
  this._orbitAngle = 0;

  this._gfx = scene.add.graphics();
  this.add(this._gfx);

  this._asteroids = this._generateAsteroids();
  scene.add.existing(this);
  this.setDepth(5);              // devant planètes (0) et joueur (0), sous HUD (20)
}
```

### Getter public

```js
get asteroids() { return this._asteroids; }
```

---

## 3. `src/systems/CollisionSystem.js`

### Nouvelles constantes importées
```js
import {
  PLAYER_RADIUS,
  ASTRONAUT_RADIUS,
  STATION_RADIUS,
  BELT_KILL_RADIUS,
  BELT_ORBIT_SPEED,           // non nécessaire ici — import seulement si besoin futur
} from '../config/constants.js';
```

> `BELT_KILL_RADIUS` sera passé en paramètre (cf. signature ci-dessous) pour limiter le couplage.

### Méthode à ajouter

```js
/**
 * Vérifie la collision entre le joueur et la ceinture d'astéroïdes.
 * Deux niveaux de détection :
 *   1. Radiale (O(1)) — filet de sécurité si le joueur passe entre deux astéroïdes.
 *   2. Cercle–cercle par astéroïde (filtrés par bande de rayon).
 *
 * @param {object} player           - { x, y, isAlive }
 * @param {Array}  asteroids        - tableau issu de AsteroidBelt.asteroids
 * @param {number} beltKillRadius   - BELT_KILL_RADIUS
 * @param {number} orbitAngle       - angle orbital global courant de la ceinture
 * @param {number} sunX
 * @param {number} sunY
 * @returns {boolean} true si collision détectée
 */
checkPlayerBelt(player, asteroids, beltKillRadius, orbitAngle, sunX, sunY) {
  if (!player.isAlive) return false;

  // 1. Vérification radiale — prioritaire
  const dist = Math.hypot(player.x - sunX, player.y - sunY);
  if (dist >= beltKillRadius) return true;

  // 2. Collision cercle–cercle par astéroïde (filtre sur la bande ±60 px autour du rayon joueur)
  for (const asteroid of asteroids) {
    const worldAngle = asteroid.angle + orbitAngle;
    const ax = sunX + Math.cos(worldAngle) * asteroid.orbitRadius;
    const ay = sunY + Math.sin(worldAngle) * asteroid.orbitRadius;
    if (Math.hypot(ax - player.x, ay - player.y) <= PLAYER_RADIUS + BELT_ASTEROID_HITBOX_RADIUS) {
      return true;
    }
  }
  return false;
}
```

> **Note** : `BELT_ASTEROID_HITBOX_RADIUS` doit être importé depuis `constants.js`.

---

## 4. `src/scenes/GameScene.js`

### 4a. Imports à ajouter

```js
import { AsteroidBelt } from '../objects/AsteroidBelt.js';
import {
  BELT_KILL_RADIUS,
} from '../config/constants.js';
```

### 4b. `create()` — instanciation après le joueur

Dans `create()`, **après** l'instanciation du joueur (`this.player = this._spawnPlayer()`), ajouter :

```js
// --- Ceinture d'astéroïdes ---
// Créée après le joueur ; depth 5 garanti par AsteroidBelt constructor.
this.asteroidBelt = new AsteroidBelt(this, this.sunX, this.sunY);
```

### 4c. `update()` — mise à jour de la ceinture

Dans le bloc "Mise à jour du système solaire" :

```js
this.asteroidBelt.update(delta);
```

### 4d. `update()` — collision mortelle avec la ceinture

Dans le bloc des collisions mortelles, **après** la vérification planètes/Soleil :

```js
if (
  this.collision.checkPlayerPlanets(this.player, this.planets) ||
  this.collision.checkPlayerCircle(this.player, this.sunX, this.sunY, SUN_RADIUS) ||
  this.collision.checkPlayerBelt(
    this.player,
    this.asteroidBelt.asteroids,
    BELT_KILL_RADIUS,
    this.asteroidBelt.orbitAngle,   // propriété publique exposée par AsteroidBelt
    this.sunX,
    this.sunY,
  )
) {
  this._killPlayer();
  return;
}
```

> `AsteroidBelt` doit exposer `get orbitAngle()` (ou une propriété publique `_orbitAngle` renommée).

### 4e. Fix bug `_spawnAstronaut()` — exclusion de la planète précédente

Remplacer la méthode actuelle :

```js
// AVANT (bugué : peut respawn sur la même planète)
_spawnAstronaut() {
  if (this.astronaut) this.astronaut.destroy();
  const idx    = Math.floor(Math.random() * PLANET_KEYS.length);
  const planet = this.planets[idx];
  this.astronaut = new Astronaut(this, planet);
}
```

Par :

```js
// APRÈS (exclut la planète précédente du tirage)
_spawnAstronaut() {
  if (this.astronaut) this.astronaut.destroy();
  let idx;
  do {
    idx = Math.floor(Math.random() * PLANET_KEYS.length);
  } while (PLANET_KEYS.length > 1 && idx === this._lastAstronautPlanetIdx);
  this._lastAstronautPlanetIdx = idx;
  const planet = this.planets[idx];
  this.astronaut = new Astronaut(this, planet);
}
```

Initialiser `this._lastAstronautPlanetIdx = -1;` dans `create()` avant le premier appel à `_spawnAstronaut()`.

---

## Ordre d'implémentation recommandé

1. `constants.js` — ajouter les constantes `BELT_*`
2. `AsteroidBelt.js` — créer la classe complète
3. `CollisionSystem.js` — ajouter `checkPlayerBelt()`
4. `GameScene.js` — intégration + fix spawn

---

## Points de vigilance

| Point | Détail |
|-------|--------|
| `orbitAngle` exposé | `AsteroidBelt` doit exposer son `_orbitAngle` via une propriété ou getter public pour que `CollisionSystem` puisse recalculer les positions monde des astéroïdes |
| Depth HUD | Le HUD est à depth 20/25 ; la ceinture à depth 5 n'interfère pas |
| `fillPoints` Phaser | Vérifier que le tableau passé à `fillPoints` est `[{x, y}, ...]` (API Phaser) et non `[dx, dy, ...]` |
| Performance | À 240 astéroïdes + polygones 7–9 sommets, le rendu Graphics batch reste léger. Si des ralentissements apparaissent, réduire à 120 astéroïdes sans toucher à la logique |
| Son `crash` | Déjà chargé dans `preload()` et joué par `_killPlayer()` — aucun ajout nécessaire |

---

## Hors scope (confirmé)

- Halo / assombrissement d'approche (Open Questions #3, #4)
- Astéroïdes destructibles
- Interaction station/planètes avec la ceinture
- Effets sonores dédiés à la ceinture
