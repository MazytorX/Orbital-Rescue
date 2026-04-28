# Ceinture d'astéroïdes — Documentation technique

> Documentation technique · Orbital Rescue · feature `asteroid-belt-boundary`
> Voir aussi : [Documentation fonctionnelle](./main.md)

---

## Périmètre du changement

| Fichier | Type | Résumé |
|---------|------|--------|
| `src/config/constants.js` | Modifié | 8 constantes `BELT_*` ajoutées |
| `src/objects/AsteroidBelt.js` | Créé | Classe de rendu et données de la ceinture |
| `src/systems/CollisionSystem.js` | Modifié | Ajout de `checkPlayerBelt()` |
| `src/scenes/GameScene.js` | Modifié | Intégration ceinture + fix bug spawn astronaute |

---

## Architecture & modules

```
src/
├── config/
│   └── constants.js          ← constantes BELT_* (tuning sans toucher au code)
├── objects/
│   └── AsteroidBelt.js       ← rendu + données (Container Phaser, Graphics batch)
├── systems/
│   └── CollisionSystem.js    ← checkPlayerBelt() (logique pure, pas Phaser)
└── scenes/
    └── GameScene.js          ← orchestration : preload, create, update, collision
```

### `AsteroidBelt` — classe principale

Étend `Phaser.GameObjects.Container`. Suit la convention du projet (Planet, Station, Player).

**Responsabilités :**
- Générer et stocker les données des 240 astéroïdes dans `this._asteroids[]`
- Maintenir l'angle orbital global `_orbitAngle`
- Redessiner tous les astéroïdes à chaque frame via **un seul `Graphics` batch** (performance)
- Exposer `asteroids` et `orbitAngle` en lecture pour `CollisionSystem`

**Profondeur visuelle :** `setDepth(5)` — devant les planètes et le joueur (depth 0), sous le HUD (depth 20/25).

---

## Structure de données d'un astéroïde

```js
{
  angle,         // rad — angle orbital initial, équidistribué + jitter
  orbitRadius,   // px — BELT_RADIUS ± 32 px (jitter dans la bande)
  displayRadius, // px — entre BELT_ASTEROID_RADIUS_MIN (8) et MAX (18)
  selfAngle,     // rad — angle de rotation propre courant
  selfSpeed,     // rad/s — ±0.3–1.2, signé aléatoirement
  color,         // hex — 0x888888–0xAAAAAAA (gris varié)
  vertices,      // [{dx, dy}] — 7–9 sommets polygone irrégulier, espace local
}
```

Les sommets sont **pré-calculés** une seule fois au constructeur via `_buildVertices(n, radius)`. À chaque frame, seule une rotation 2D + translation est appliquée (pas de recalcul de forme).

---

## Flux de mise à jour (par frame)

```
GameScene.update(delta)
  └─ asteroidBelt.update(delta)
       ├─ _orbitAngle += BELT_ORBIT_SPEED * dt
       ├─ _gfx.clear()
       └─ for each asteroid:
            ├─ asteroid.selfAngle += selfSpeed * dt
            ├─ worldAngle = asteroid.angle + _orbitAngle
            ├─ (wx, wy) = sunXY + (cos/sin) * orbitRadius
            ├─ points = vertices.map(rotation 2D selfAngle + translate wx,wy)
            └─ _gfx.fillStyle(color) + _gfx.fillPoints(points, true)
```

---

## Logique de collision — `CollisionSystem.checkPlayerBelt()`

Signature :
```js
checkPlayerBelt(player, asteroids, beltKillRadius, orbitAngle, sunX, sunY): boolean
```

**Deux niveaux de détection (ordre prioritaire) :**

1. **Radiale O(1)** — filet de sécurité contre les interstices visuels :
   ```js
   dist = Math.hypot(player.x - sunX, player.y - sunY)
   if (dist >= beltKillRadius) → true  // mort immédiate
   ```

2. **Cercle–cercle par astéroïde** — mort "au contact" visible :
   ```js
   for each asteroid:
     worldAngle = asteroid.angle + orbitAngle
     ax, ay = sunXY + cos/sin(worldAngle) * orbitRadius
     if hypot(ax-px, ay-py) <= PLAYER_RADIUS + BELT_ASTEROID_HITBOX_RADIUS → true
   ```

> La hitbox des astéroïdes (`BELT_ASTEROID_HITBOX_RADIUS = 12 px`) est uniforme et indépendante du `displayRadius` visuel — simplifie les calculs et donne un comportement cohérent.

---

## Intégration dans `GameScene`

### `create()`
```js
// Après l'instanciation du joueur — depth 5 > depth joueur
this.asteroidBelt = new AsteroidBelt(this, this.sunX, this.sunY);
```

### `update()`
```js
// Parmi les mises à jour système solaire
this.asteroidBelt.update(delta);

// Dans le bloc collisions mortelles (OR-chain)
this.collision.checkPlayerBelt(
  this.player,
  this.asteroidBelt.asteroids,
  BELT_KILL_RADIUS,
  this.asteroidBelt.orbitAngle,
  this.sunX, this.sunY,
)
```

---

## Fix bug spawn astronaute (FR8)

**Problème :** `_spawnAstronaut()` pouvait tirer la même planète deux fois de suite.

**Correction :** mémorisation de `_lastAstronautPlanetIdx` et exclusion via boucle `do-while` :

```js
_spawnAstronaut() {
  if (this.astronaut) this.astronaut.destroy();
  let idx;
  do {
    idx = Math.floor(Math.random() * PLANET_KEYS.length);
  } while (PLANET_KEYS.length > 1 && idx === this._lastAstronautPlanetIdx);
  this._lastAstronautPlanetIdx = idx;
  this.astronaut = new Astronaut(this, this.planets[idx]);
}
```

Initialisé à `-1` dans `create()` (jamais égal à un index valide au premier spawn).

---

## Performance

| Aspect | Décision | Justification |
|--------|----------|---------------|
| 1 seul `Graphics` batch | Oui | 240 containers individuels = 240 objets Phaser, trop lourd |
| Sommets pré-calculés | Oui | Recalcul des polygones à chaque frame serait inutile |
| Hitbox uniforme (12 px) | Oui | Évite un calcul de rayon variable, cohérent avec CollisionSystem |
| Boucle complète O(n) sur 240 astéroïdes | Acceptable | La vérification radiale court-circuite avant la boucle si le joueur est loin |

---

## Sécurité & robustesse

- `if (!player.isAlive) return false` dans toutes les méthodes de `CollisionSystem` — pas de double kill
- Protection contre la singularité gravitationnelle dans `GravitySystem.apply()` : `minDist = radius + 5`
- La zone de kill radiale couvre les rares frames où le joueur passerait entre deux astéroïdes à haute vitesse (gap sub-frame)

---

## Tests

Pas de suite de tests automatisés dans le projet. Vérification manuelle uniquement.

Voir [checklist de vérification](./main.md#checklist-de-vérification-manuelle).

---

## Améliorations futures

| Amélioration | Priorité estimée |
|--------------|-----------------|
| Effet visuel d'approche (halo, assombrissement) | LOW — purement cosmétique |
| Extraire la depth 5 de `AsteroidBelt` vers `constants.js` | VERY LOW |
| Tests unitaires pour `CollisionSystem.checkPlayerBelt()` | MEDIUM si la logique évolue |

---

## Liens

- [Documentation fonctionnelle](./main.md)
- [Feature analysis](./../../../_project/features/asteroid-belt-boundary/feature-analysis.md)
- [Plan d'implémentation](./../../../_project/features/asteroid-belt-boundary/frontend-implementation-plan.md)
- [Review 2026-04-28](./../../../_project/features/asteroid-belt-boundary/reviews/2026-04-28-asteroid-belt-boundary.md)
