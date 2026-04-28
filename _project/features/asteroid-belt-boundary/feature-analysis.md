# Feature Analysis — Asteroid Belt Boundary

## Overview

Ajout d'une ceinture d'astéroïdes circulaire qui délimite visuellement et mécaniquement le bord de la zone de jeu.
La ceinture tourne dans le même sens que les planètes autour du Soleil.
Chaque astéroïde tourne également sur lui-même.
Toucher un astéroïde = mort immédiate du joueur (game over).
La ceinture est suffisamment dense pour être impraticable ; une zone de kill invisible au-delà du rayon extérieur agit comme filet de sécurité.
Aucun astronaute ne spawn dans la ceinture ou au-delà.

---

## User Flows

### Happy path
1. Le joueur évolue normalement dans le système Soleil–Mars.
2. La ceinture est visible à l'horizon, formant un anneau d'astéroïdes en rotation.
3. Le joueur ne s'approche pas de la ceinture → aucun effet.

### Variante : joueur s'approche de la ceinture
1. Le joueur se dirige vers la ceinture.
2. Un astéroïde entre en contact avec la hitbox du joueur (cercle-cercle).
3. `_killPlayer()` est appelé → explosion + transition vers `GameOverScene`.

### Variante : joueur passe à travers un interstice (cas limite)
1. Pour une raison graphique, un léger gap existe entre deux astéroïdes.
2. Le joueur franchit le rayon intérieur de la ceinture (`BELT_KILL_RADIUS`).
3. La vérification radiale (`distance au centre > BELT_KILL_RADIUS`) détecte la sortie.
4. `_killPlayer()` est appelé → même résultat.

---

## Functional Requirements

| ID  | Exigence |
|-----|----------|
| FR1 | La ceinture est un anneau circulaire centré sur le Soleil (`sunX`, `sunY`). |
| FR2 | La ceinture tourne autour du Soleil dans le sens antihoraire (sens positif, identique aux planètes). |
| FR3 | Chaque astéroïde a une rotation propre (sens et vitesse légèrement aléatoires). |
| FR4 | La densité est telle que les astéroïdes sont visuellement jointifs (pas de gap traversable visible). |
| FR5 | Toucher un astéroïde (collision cercle-cercle) déclenche `_killPlayer()`. |
| FR6 | Si le joueur dépasse `BELT_KILL_RADIUS` (rayon intérieur de la ceinture), il est tué même sans collision directe. |
| FR7 | Aucun astronaute ne peut spawner au-delà de `BELT_INNER_RADIUS` (déjà respecté car toutes les planètes sont dans Mars à 900px). |
| FR8 | Le bug de spawn répété d'astronaute sur la même planète doit être corrigé (planète précédente exclue du tirage). |

---

## Dimensions et constantes proposées

```
Soleil center         : (1500, 1500)  — WORLD_WIDTH/2, WORLD_HEIGHT/2
Mars orbit radius     : 900 px
Belt center radius    : 1150 px       — BELT_RADIUS (milieu de la bande visuelle)
Belt half-width       : 40 px         — BELT_HALF_WIDTH
Belt inner radius     : 1110 px       — BELT_KILL_RADIUS (zone de kill)
Belt outer radius     : 1190 px
World edge (radius)   : 1500 px       — marge de 310 px après la ceinture
```

### Astéroïdes

```
Nombre                : ~240          — BELT_ASTEROID_COUNT
Rayon min/max display : 8–18 px       — BELT_ASTEROID_RADIUS_MIN / MAX
Rayon hitbox (uniform): 12 px         — BELT_ASTEROID_HITBOX_RADIUS
Vitesse orbitale belt : 0.025 rad/s   — BELT_ORBIT_SPEED (plus lent que Mars)
Vitesse spin propre   : ±0.3–1.2 rad/s aléatoire par astéroïde
Couleur               : 0x888888 à 0xAAAAAA (variation aléatoire)
```

---

## Architecture et conventions codebase à respecter

### Structure de fichiers
```
src/
  objects/
    AsteroidBelt.js      ← nouvelle classe
  config/
    constants.js         ← nouvelles constantes BELT_*
  systems/
    CollisionSystem.js   ← nouvelle méthode checkPlayerBelt()
  scenes/
    GameScene.js         ← instanciation + update + collision
```

### Patterns observés

| Aspect | Convention dans le projet |
|---|---|
| Objets de jeu | Classes ES6 étendant `Phaser.GameObjects.Container` |
| Rendu graphique | `scene.add.graphics()` ajouté comme enfant du container via `this.add()` |
| Enregistrement dans la scène | `scene.add.existing(this)` dans le constructeur |
| Boucle de mise à jour | Méthode `update(delta)` recevant `delta` en ms ; conversion interne `dt = delta/1000` |
| Configuration | Toutes les constantes dans `constants.js`, importées nommément dans la scène |
| Systèmes | Classes pures (pas Phaser) dans `src/systems/`, stateless ou très légères |
| Kill joueur | Appel de `this._killPlayer()` dans `GameScene.update()` |
| Langue | Commentaires en français |

### Stratégie de rendu recommandée
Utiliser **un seul objet `Phaser.GameObjects.Graphics`** (rendu batch) plutôt que 240 containers séparés pour des raisons de performance :
- Un tableau JS `this._asteroids[]` stocke les données de chaque astéroïde : `{ angle, orbitRadius, radius, selfAngle, selfSpeed, color }`.
- Dans `update(delta)`, on incrémente les angles, on `clear()` le Graphics, puis on redessine tous les astéroïdes en un seul pass.
- La collision est vérifiée par : distance joueur–centre ≥ `BELT_KILL_RADIUS` (radiale, O(1)) et boucle sur les astéroïdes proches uniquement (filtrage par bande de rayon).

### Rendu visuel
- Chaque astéroïde : polygone irrégulier ou ellipse légèrement aplatie (via `fillEllipse` ou points aléatoires autour du centre).
- Couleur légèrement variée par astéroïde (tirage dans une palette de gris/brun).
- Pas de halo ni d'indicateur (contrairement aux planètes), look rocheux.

---

## Gestion des collisions

### Méthode à ajouter dans `CollisionSystem`

```js
checkPlayerBelt(player, asteroids, beltKillRadius, sunX, sunY)
```

**Logique** :
1. Si `!player.isAlive` → `false`.
2. Vérification radiale (prioritaire, O(1)) :
   - `dist = Math.hypot(player.x - sunX, player.y - sunY)`
   - Si `dist >= beltKillRadius` → `true` (joueur sorti de la zone safe).
3. Boucle sur astéroïdes (collision cercle-cercle per-asteroid) :
   - Calcule position monde de l'astéroïde à partir de son angle orbital.
   - Si `Math.hypot(dx, dy) <= PLAYER_RADIUS + asteroid.radius` → `true`.
4. Sinon → `false`.

> Remarque : la vérification radiale seule suffit comme filet de sécurité ; la collision per-asteroid donne le comportement riche (mort "au contact" visible).

---

## Intégration dans `GameScene`

### `create()`
1. Instancier `this.asteroidBelt = new AsteroidBelt(this, this.sunX, this.sunY)`.
2. Le placer **avant** le joueur (depth inférieur) pour que la fusée passe par-dessus.

### `update(_time, delta)`
1. Appeler `this.asteroidBelt.update(delta)` parmi les mises à jour du système solaire.
2. Dans le bloc de collisions mortelles, ajouter :
   ```js
   this.collision.checkPlayerBelt(
     this.player,
     this.asteroidBelt.asteroids,
     BELT_KILL_RADIUS,
     this.sunX, this.sunY
   )
   ```

---

## Fix Bug : spawn répété sur la même planète

### Problème
`_spawnAstronaut()` tire `Math.random()` sur l'ensemble de `PLANET_KEYS` sans exclure la planète courante → même planète deux fois d'affilée possible.

### Correction
Mémoriser `this._lastAstronautPlanetIdx` et le réexclure du tirage :
```js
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

---

## Non-functional Requirements

| Aspect | Contrainte |
|---|---|
| Performance | ≤ 250 astéroïdes, rendu via un seul Graphics batch — pas de 250 containers |
| Readability | Code en français, JSDoc sur les méthodes publiques |
| Cohérence visuelle | La ceinture doit être visible dès que le joueur s'éloigne vers le bord de la map |
| Testabilité | La logique de collision (radiale + per-asteroid) doit être dans `CollisionSystem`, pas dans `GameScene` |

---

## Out of Scope

- Interaction des planètes ou de la station avec la ceinture.
- Astéroïdes destructibles ou minables.
- Astronautes dans la ceinture (déjà impossible par la logique de spawn).
- Effets sonores spécifiques à la ceinture (le son `crash` existant sera réutilisé).
- Ceinture astronomiquement réaliste entre Mars et Jupiter.

---

## Open Questions & Assumptions

| # | Question / Hypothèse |
|---|---|
| 1 | **Hypothèse** : le rendu Graphics batch est suffisamment lisse à 60fps pour ~240 astéroïdes. À valider en test. Si performance insuffisante, réduire à 120 + kill zone radiale. |
| 2 | **Hypothèse** : la camera ne sort pas de la ceinture (elle suit le joueur, et le joueur meurt avant). Pas besoin de `setBounds` sur la caméra. |
| 3 | **Open** : faut-il un fond étoilé ou un assombrissement visuel pour renforcer l'effet de bord de map ? (Hors scope pour l'instant.) |
| 4 | **Open** : la ceinture doit-elle avoir un léger halo ou reflet pour être bien visible dès qu'on s'en approche ? À décider lors de l'implémentation. |
| 5 | **Hypothèse** : `BELT_ORBIT_SPEED = 0.025 rad/s` (≈ moitié de Mars). Ajustable dans `constants.js` sans code. |
