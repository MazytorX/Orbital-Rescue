# Phase 3 — Gameplay astronautes

**Durée estimée** : ~1 jour
**Statut** : À démarrer
**Dépendances** : Phase 2 (Player avec `velocity`, `inventory`, `isAlive` ; CollisionSystem extensible ; GameScene câblée)
**Débloque** : Phase 4 (HUD, polish, responsive final)

---

## Objectif

Fermer la boucle de jeu complète : un astronaute orbite autour d'une planète aléatoire, le joueur le collecte en s'approchant doucement, ramène sa cargaison à la station spatiale, et recommence jusqu'à 10 livraisons = victoire. Toucher l'astronaute trop vite ou avec l'inventaire plein le fait exploser et le respawn ailleurs.

---

## Périmètre

### IN

- Classe `Astronaut` : petit cercle vert en orbite autour d'une planète, propriétés `x`, `y`, `isActive`
- Spawn aléatoire au démarrage et après chaque collect / explosion : planète tirée au hasard parmi `PLANET_KEYS`, angle orbital aléatoire
- `CollisionSystem` — 2 nouvelles méthodes :
  - `checkPlayerAstronaut(player, astronaut)` : collision + vérification `player.speed`
  - `checkPlayerStation(player, station)` : collision joueur/station
- Logique de collecte : `player.speed ≤ SPEED_THRESHOLD` → `inventory++` + respawn astronaute
- Logique d'explosion astronaute : `player.speed > SPEED_THRESHOLD` OR `inventory ≥ INVENTORY_MAX` → effet visuel + respawn
- Logique de livraison : contact station avec `inventory > 0` → `delivered += inventory`, `inventory = 0`, respawn astronaute
- Compteur `delivered` dans GameScene (remplace le `0` hardcodé dans `_killPlayer`)
- Victoire : `delivered >= VICTORY_TARGET` → transition `VictoryScene`
- Correction `ASTRONAUT_ORBIT_SPEED` (valeur actuelle `0.012` hors échelle — à ajuster ≥ `0.3`)

### OUT

- HUD (inventaire + compteur) — Phase 4
- Effets visuels avancés pour l'astronaute (clignotement, aura) — Phase 4
- Feedback sonore — hors périmètre v1
- Contrôles tactiles — hors périmètre v1

---

## Tâches

### T-3.1 — Créer `src/objects/Astronaut.js`

- Classe héritant de `Phaser.GameObjects.Container`
- Dessin : cercle vert (`ASTRONAUT_COLOR = 0x00FF88`) de rayon `ASTRONAUT_RADIUS` (8 px) + petit halo semi-transparent pour la lisibilité
- Constructeur : `Astronaut(scene, planet)` — stocke `this.planet`, initialise `this.orbitAngle = Math.random() * 2π`
- `update(delta)` :
  ```
  orbitAngle += ASTRONAUT_ORBIT_SPEED * dt
  x = planet.x + cos(orbitAngle) * ASTRONAUT_ORBIT_RADIUS
  y = planet.y + sin(orbitAngle) * ASTRONAUT_ORBIT_RADIUS
  ```
- Propriété `isActive` (boolean) — `false` pendant l'animation d'explosion avant respawn
- `scene.add.existing(this)`

**Constante à corriger :**
- `ASTRONAUT_ORBIT_SPEED` : `0.012` → `0.4` rad/s (valeur héritée du placeholder Phase 0, hors échelle avec les vitesses actuelles)

### T-3.2 — Spawn aléatoire de l'astronaute

Méthode privée `_spawnAstronaut()` dans `GameScene` :

```js
_spawnAstronaut() {
  const key    = PLANET_KEYS[Math.floor(Math.random() * PLANET_KEYS.length)];
  const planet = this.planets[PLANET_KEYS.indexOf(key)];
  if (this.astronaut) this.astronaut.destroy();
  this.astronaut = new Astronaut(this, planet);
}
```

- Appelée dans `create()` (spawn initial)
- Appelée après collecte réussie
- Appelée après explosion astronaute
- Appelée après livraison à la station

> **RG-02 :** Toutes les planètes (Mercure, Vénus, Terre, Mars) sont candidates — le Soleil n'est pas dans `PLANET_KEYS`.
> **RG-03 :** Si l'astronaute spawn sur Terre, il orbite à `ASTRONAUT_ORBIT_RADIUS` (différent de `STATION_ORBIT_RADIUS`) — pas de conflit visuel avec la station.

### T-3.3 — Étendre `CollisionSystem`

Ajouter deux méthodes dans `src/systems/CollisionSystem.js` :

**`checkPlayerAstronaut(player, astronaut)`**

```
si !player.isAlive || !astronaut.isActive → false
si Math.hypot(astronaut.x - player.x, astronaut.y - player.y) ≤ PLAYER_RADIUS + ASTRONAUT_RADIUS
  → true
sinon → false
```

**`checkPlayerStation(player, station)`**

```
si !player.isAlive → false
si Math.hypot(station.x - player.x, station.y - player.y) ≤ PLAYER_RADIUS + STATION_RADIUS
  → true
sinon → false
```

### T-3.4 — Intégrer la logique dans `GameScene.update()`

Après les collisions existantes (planètes + Soleil), ajouter :

**Collision joueur / astronaute :**

```js
if (this.collision.checkPlayerAstronaut(this.player, this.astronaut)) {
  if (this.player.inventory >= INVENTORY_MAX || this.player.speed > SPEED_THRESHOLD) {
    // Astronaute explose
    this._explodeAstronaut();
  } else {
    // Collecte réussie
    this.player.inventory++;
    this._spawnAstronaut();
  }
}
```

**Collision joueur / station :**

```js
if (this.collision.checkPlayerStation(this.player, this.station)) {
  if (this.player.inventory > 0) {
    this.delivered += this.player.inventory;
    this.player.inventory = 0;
    this._spawnAstronaut();

    if (this.delivered >= VICTORY_TARGET) {
      this.scene.start('VictoryScene');
    }
  }
}
```

> **RG-06 :** Si `inventory >= INVENTORY_MAX` → l'astronaute explose (pas de collecte).
> **RG-07 :** Contact station avec `inventory === 0` → aucune action.
> **RG-10 :** Victoire dès `delivered >= VICTORY_TARGET` (= 10).

### T-3.5 — Mettre à jour `_killPlayer()` dans `GameScene`

Remplacer le `delivered: 0` hardcodé par le vrai compteur :

```js
this.scene.start('GameOverScene', { delivered: this.delivered });
```

### T-3.6 — Initialiser `this.delivered` dans `GameScene.create()`

```js
this.delivered = 0;
```

Et appeler `this._spawnAstronaut()` dans `create()` pour le premier astronaute.

### T-3.7 — Ajouter `_explodeAstronaut()` dans `GameScene`

Effet visuel minimal (flash vert) puis respawn :

```js
_explodeAstronaut() {
  const x = this.astronaut.x;
  const y = this.astronaut.y;
  this.astronaut.isActive = false;  // bloque les collisions pendant l'effet

  // Flash vert
  const flash = this.add.circle(x, y, ASTRONAUT_RADIUS * 3, ASTRONAUT_COLOR, 0.8);
  this.tweens.add({
    targets:  flash,
    scaleX:   3, scaleY: 3, alpha: 0,
    duration: 400,
    ease:     'Power2',
    onComplete: () => {
      flash.destroy();
      this._spawnAstronaut();
    },
  });
}
```

### T-3.8 — Mettre à jour `Astronaut.update()` dans la boucle `GameScene.update()`

Ajouter l'appel `this.astronaut.update(delta)` dans `GameScene.update()` (au même niveau que `this.planets.forEach(p => p.update(delta))`).

### T-3.9 — Importer `ASTRONAUT_COLOR` dans GameScene

Ajouter `ASTRONAUT_COLOR`, `ASTRONAUT_RADIUS`, `INVENTORY_MAX`, `VICTORY_TARGET`, `SPEED_THRESHOLD`, `STATION_RADIUS` aux imports de `constants.js` dans `GameScene.js`.

---

## Règles métier — Récapitulatif

| # | Règle | Vérification |
|---|---|---|
| RG-01 | Un seul astronaute actif à la fois | `_spawnAstronaut()` détruit l'ancien avant créer le nouveau |
| RG-02 | Spawn sur une des 4 planètes (pas Soleil) | `PLANET_KEYS` ne contient pas `'sun'` |
| RG-04 | Vitesse d'approche = norme de `player.velocity` | `player.speed` (getter existant) |
| RG-05 | Seuil 150 px/s (`SPEED_THRESHOLD`) | Comparé à `player.speed` |
| RG-06 | Inventaire max = 2 | `player.inventory >= INVENTORY_MAX` → explosion |
| RG-07 | Station : pas d'action si inventaire vide | Guard `if (this.player.inventory > 0)` |
| RG-09 | Game Over → repart de zéro | `GameScene` est recréée à chaque `scene.start('GameScene')` |
| RG-10 | Victoire = 10 livraisons | `delivered >= VICTORY_TARGET` → VictoryScene |

---

## Critères de sortie de phase

- [ ] Un astronaute vert apparaît en orbite autour d'une planète aléatoire dès le démarrage de la partie
- [ ] S'approcher doucement de l'astronaute (speed ≤ 150 px/s) le collecte (`inventory` passe de 0 à 1)
- [ ] Un nouvel astronaute spawne immédiatement après chaque collecte
- [ ] S'approcher trop vite (speed > 150 px/s) fait exploser l'astronaute (flash + respawn)
- [ ] Avec `inventory ≥ 2` : toucher un astronaute le fait exploser (pas de collecte)
- [ ] Toucher la station avec au moins 1 astronaute à bord → livraison, inventaire remis à 0
- [ ] Toucher la station avec inventaire vide → aucune action
- [ ] Après 10 livraisons → écran Victoire
- [ ] Game Over passe le vrai score (ex : "Astronautes livrés : 3 / 10")

---

## Dépendances et impacts

### Prérequis (bloquants)

- `Player.velocity`, `Player.inventory`, `Player.isAlive`, `Player.speed` ✅ Phase 2
- `CollisionSystem` avec pattern `checkPlayerCircle` réutilisable ✅ Phase 2
- `GameScene.planets` (array) et `GameScene.station` (instance) ✅ Phase 1
- `GameOverScene.init({ delivered })` ✅ Phase 0
- `VictoryScene` skeleton ✅ Phase 0
- `ASTRONAUT_*`, `SPEED_THRESHOLD`, `INVENTORY_MAX`, `VICTORY_TARGET` dans `constants.js` ✅ Phase 0

### Débloque

- **Phase 4 — HUD :** `this.delivered` et `this.player.inventory` sont les données sources du HUD
- **Phase 4 — Polish :** `_explodeAstronaut()` pourra recevoir des effets visuels améliorés

---

## Références

- Analysis source : `_project/context/analysis.md` — section "Phase 3 — Gameplay astronautes"
- Règles métier : `_project/context/analysis.md` — section "6. Règles métier" (RG-01 à RG-10)
- Flux utilisateur : `_project/context/analysis.md` — section "2. Flux utilisateurs"
- Initial context : `_project/context/initial.md`
- Phase 2 résultats : `_project/phases/phase-2.results.md`
- Phase 2 doc technique : `docs/phases/phase-2/implement.md`
