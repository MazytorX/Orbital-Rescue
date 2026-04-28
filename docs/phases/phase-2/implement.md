# Phase 2 — Documentation technique

> Voir aussi : [Documentation opérationnelle](./main.md)

---

## Périmètre

Ajout du joueur (fusée), de la physique newtonienne (gravité + correction de marée), des collisions mortelles (planètes + Soleil), des contrôles ZQSD, de l'effet d'explosion et du reconfiguration de la caméra en mode "suivi".

---

## Fichiers créés / modifiés

```
src/
├── objects/
│   └── Player.js          ← CRÉÉ  — fusée joueur (Container)
├── systems/
│   ├── GravitySystem.js   ← CRÉÉ  — gravité newtonienne vectorielle
│   └── CollisionSystem.js ← CRÉÉ  — collision cercle–cercle
├── scenes/
│   └── GameScene.js       ← MODIFIÉ — physique + spawn + explosion + caméra
└── config/
    └── constants.js       ← MODIFIÉ — SUN_MASS ajouté, masses planètes tuned, G=10000
```

---

## Architecture

```
GameScene.create()
  ├── [Phase 1] Soleil, orbites, planètes, station    ← inchangé
  ├── _spawnPlayer()
  │     └── new Player(scene, px, py, vx, vy)
  ├── new GravitySystem()
  ├── new CollisionSystem()
  └── keyboard.addKeys({ thrust: 'Z', brake: 'S', rotLeft: 'Q', rotRight: 'D' })
      camera.setZoom(1.0).startFollow(player, true, 0.08, 0.08)

GameScene.update(delta)
  ├── [Phase 1] planets.update(delta) × 4, station.update(delta)
  ├── if player dead → return early
  ├── Contrôles : rotation (Q/D), thrust/brake (Z/S)
  ├── GravitySystem.apply(player, gravBodies, delta)
  ├── _applyTidalCorrection(dt)    ← correction de marée solaire
  ├── Déplacement : player.x += vx*dt, player.y += vy*dt
  └── CollisionSystem : checkPlayerPlanets || checkPlayerCircle(Soleil) → _killPlayer()

GameScene._killPlayer()
  ├── player.isAlive = false
  ├── _explodePlayer()             ← flash + fireball + débris + camera.shake
  └── time.delayedCall(800ms) → scene.start('GameOverScene', { delivered: 0 })
```

---

## `Player.js` — Classe détaillée

```js
class Player extends Phaser.GameObjects.Container
```

### Constructeur

| Paramètre | Type | Rôle |
|---|---|---|
| `scene` | `Phaser.Scene` | Scène parente |
| `x`, `y` | `number` | Position monde initiale |
| `vx`, `vy` | `number` | Vitesse initiale (px/s) — défaut 0 |

**Dessin :**
- Triangle blanc `fillTriangle(0, -14, -10, 8, 10, 8)` — nez en haut (`(0, -14)`)
- Flamme orange `fillTriangle(0, 12, -5, 22, 5, 22)` — visible uniquement pendant thrust Z

**Direction de thrust :**

Le nez du triangle est en position locale `(0, -14)` (haut = −Y local). Avec Phaser, `rotation = 0` aligne +X local sur +X monde. La direction monde du nez est donc :

```
thrust_direction = player.rotation − π/2
ax = cos(thrust_direction) × PLAYER_THRUST
ay = sin(thrust_direction) × PLAYER_THRUST
```

**Orientation initiale :**

```js
if (vx !== 0 || vy !== 0) {
  this.rotation = Math.atan2(vy, vx) + Math.PI / 2;
}
```

Aligne le nez visuel sur le vecteur vitesse initial.

### Propriétés publiques

| Propriété | Type | Rôle |
|---|---|---|
| `velocity` | `{ x, y }` px/s | Vecteur vitesse — modifié par GravitySystem et les contrôles |
| `isAlive` | `boolean` | `false` après mort — coupe les contrôles et la physique |
| `inventory` | `number` | Nombre d'astronautes à bord (initialisé à 0) — consommé Phase 3 |
| `speed` | `number` (getter) | Norme de la vitesse = `√(vx²+vy²)` |

---

## `GravitySystem.js` — Classe détaillée

```js
class GravitySystem
```

### `apply(player, bodies, delta)`

| Paramètre | Type | Rôle |
|---|---|---|
| `player` | `{ x, y, velocity, isAlive }` | Objet physique |
| `bodies` | `Array<{ x, y, mass, radius? }>` | Corps gravitationnels (Soleil + planètes) |
| `delta` | `number` ms | Durée de la frame (standard Phaser) |

**Formule :**

```
pour chaque corps :
  d  = max(hypot(dx, dy),  corps.radius + 5)   ← protection singularité
  a  = GRAVITY_CONSTANT × corps.mass / d²
  velocity += a × (dx/d, dy/d) × dt
```

**Protection singularité :** si `d < corps.radius + 5`, on clamp `d` pour éviter une accélération infinie quand le joueur est déjà à l'intérieur d'un corps.

---

## `CollisionSystem.js` — Classe détaillée

```js
class CollisionSystem
```

### `checkPlayerPlanets(player, planets) → boolean`

Itère sur le tableau de `Planet`. Collision si `hypot(dx, dy) ≤ PLAYER_RADIUS + planet.config.radius`.

### `checkPlayerCircle(player, bodyX, bodyY, bodyRadius) → boolean`

Collision générique joueur / corps statique (Soleil). `hypot(dx, dy) ≤ PLAYER_RADIUS + bodyRadius`.

Les deux méthodes retournent `false` immédiatement si `!player.isAlive`.

**Extensions Phase 3 :** `checkPlayerStation(player, station)` et `checkPlayerAstronaut(player, astronaut)` — voir [Phase 3 technique](../phase-3/implement.md).

---

## `GameScene.js` — Points clés

### `_spawnPlayer()` — Calcul de vitesse initiale

Le spawn vise une orbite basse circulaire stable autour de la Terre, dans le référentiel du système solaire.

```
spawnR    = earth.config.radius + STATION_ORBIT_RADIUS × 0.5   (= 72 px)
earthSpeed = earth.config.orbitSpeed × earth.config.orbitRadius (= 65 px/s)

vxEarth = -sin(earth.orbitAngle) × earthSpeed   ← vitesse tangentielle Terre
vyEarth =  cos(earth.orbitAngle) × earthSpeed

localSpeed = √(GRAVITY_CONSTANT × earth.config.mass / spawnR)  (≈ 33 px/s)
vxLocal = -sin(spawnAngle) × localSpeed    ← perpendiculaire au vecteur Terre→joueur
vyLocal =  cos(spawnAngle) × localSpeed

v_initial = vEarth + vLocal
```

La vitesse locale est calculée dynamiquement — elle s'ajuste automatiquement si `GRAVITY_CONSTANT` ou `earth.config.mass` changent.

### `_applyTidalCorrection(dt)` — Correction de marée solaire

**Problème :** les planètes sont sur rails (pas de physique). Le Soleil attire le joueur mais pas la Terre. Dans le référentiel terrestre, le joueur ressent une force parasite → éjection de l'orbite.

**Solution :** soustraire chaque frame la gravité solaire telle qu'elle s'exercerait sur la planète la plus proche :

```
nearest  = planète la plus proche du joueur
aSunOnNearest = GRAVITY_CONSTANT × SUN_MASS / dist(Soleil, nearest)²

velocity -= aSunOnNearest × direction(Soleil→nearest) × dt
```

Effet net : dans le référentiel de la planète la plus proche, la force de marée solaire résiduelle est quasi nulle. La correction s'adapte automatiquement quand le joueur change de planète dominante (passage Terre → Mars par exemple).

### `_killPlayer()` — Mort et transition

```js
_killPlayer() {
  if (!this.player.isAlive) return;   // garde — idempotent
  this.player.isAlive = false;
  this.player.showFlame(false);
  this._explodePlayer();
  this.time.delayedCall(800, () => scene.start('GameOverScene', { delivered: 0 }));
}
```

Le délai de 800 ms permet à l'animation d'explosion de se terminer avant la transition.

### `_explodePlayer()` — Effet visuel

Tous les objets créés sont des `Phaser.GameObjects.Arc` (cercles). Auto-détruits via `onComplete: () => obj.destroy()` dans le tween.

| Élément | Description | Durée |
|---|---|---|
| Flash blanc | Cercle r=18, scale 1→5, alpha 1→0 | 400 ms |
| Boule de feu | Cercle r=14, orange, scale 1→3.5, alpha→0 | 700 ms |
| 10 débris | Petits cercles (r=2–6, couleurs variées) projetés dans des directions aléatoires, alpha→0 | 450–800 ms |
| Shake caméra | `camera.shake(500 ms, 1.2%)` | 500 ms |

La fusée (`player.setVisible(false)`) est masquée immédiatement. La caméra continue de suivre le Container invisible (position gelée puisque `isAlive = false`).

### Caméra

Phase 1 : zoom calculé pour voir tout le système, centré sur le Soleil.
Phase 2 : zoom fixe 1.0, suivi lisse du joueur.

```js
this.cameras.main.setZoom(1.0);
this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
```

Le lerp de 0.08 donne un léger retard (sensation dynamique) sans perdre le joueur de vue.

---

## Constantes modifiées / ajoutées

| Constante | Avant | Après | Raison |
|---|---|---|---|
| `GRAVITY_CONSTANT` | 8 000 | **10 000** | Gravité planétaire plus perceptible |
| `SUN_MASS` | — | **8** (nouveau) | Faible pour minimiser la force de marée non compensée |
| `PLANETS.earth.mass` | 1 | **8** | Orbite du joueur stable sans commandes |
| `PLANETS.venus.mass` | 2 | **12** | Attraction perceptible au passage |
| `PLANETS.mars.mass` | 2 | **10** | Attraction perceptible au passage |
| `PLANETS.mercury.mass` | 1 | **6** | Cohérence |
| `PLANETS.*.spinSpeed` | valeurs Phase 1 | **×0.8** | Rotation propre moins rapide (retour utilisateur) |

---

## Interfaces publiques pour Phase 3

| Objet | Propriété / méthode | Consommateur Phase 3 |
|---|---|---|
| `Player.velocity` | `{ x, y }` px/s | `SPEED_THRESHOLD` — explosion astronaute si vitesse > 150 px/s |
| `Player.inventory` | `number` | Incrémenté à chaque collecte d'astronaute |
| `Player.isAlive` | `boolean` | Bloque collisions / astronautes après mort |
| `Player.speed` | getter `number` | Comparé à `SPEED_THRESHOLD` pour collecte astronaute (Phase 3) |
| `CollisionSystem.checkPlayerPlanets` | méthode | Inchangé Phase 3 |
| `CollisionSystem.checkPlayerCircle` | méthode | Réutilisé pour `checkPlayerStation` (pattern identique) |
| `GameScene.station` | `Station` | Livraison astronautes (`delivered` → Game Over passage) |

---

## Tests

Aucun test automatisé — jeu solo sans serveur. Vérification manuelle suffisante (cf. `main.md`).

Éléments à tester manuellement à chaque changement de physique :
1. Spawn : la fusée reste proche de la Terre pendant 30 s sans input
2. Thrust Z : la fusée accélère visuellement dans la direction du nez
3. Crash planète : explosion + Game Over
4. Crash Soleil : explosion + Game Over

---

## Performance

| Élément | Coût | Note |
|---|---|---|
| `gravBodies` array (5 objets) | Négligeable | Reconstruit chaque frame ; pas de pooling nécessaire |
| `_applyTidalCorrection` | O(n) planètes | 1 `Math.hypot` par planète pour trouver la plus proche |
| Explosion | Ponctuel | 12 tweens × 1 objet — se terminent en < 800 ms, auto-détruits |
| Camera lerp | GPU | Géré par Phaser — coût fixe |

---

## Sécurité / robustesse

- **Isalive guard** : `_killPlayer()` et les deux méthodes de `CollisionSystem` vérifient `isAlive` → pas de double transition Game Over possible
- **Singularité gravité** : `d = max(d, corps.radius + 5)` — aucun `NaN` possible même si le joueur est exactement au centre d'un corps
- **Spawn aléatoire** : `Math.random() * 2π` → chaque partie commence avec une configuration différente

---

## Dette technique

| Item | Décision | Phase de résolution |
|---|---|---|
| Zoom caméra fixe (1.0) | Intentionnel Phase 2 — tunable selon retours | Phase 3 ou après |
| Correction de marée approximative | Suffit pour gameplay — pas du vrai n-body | Accepté comme contrainte du design |
| Orbites planètes non physiques (rails) | Intentionnel — choix de design jeu | Permanent |
| `delivered: 0` hardcodé dans `_killPlayer` | Corrigé en Phase 3 — `this.delivered` | ✅ résolu |

---

## Liens

- [Documentation opérationnelle](./main.md)
- [Spec de phase](../../../_project/phases/phase-2.md)
- [Résultats](../../../_project/phases/phase-2.results.md)
- [Review](../../../_project/phases/phase-2-review-2026-04-27.md)
- [Phase 1 technique](../phase-1/implement.md)
