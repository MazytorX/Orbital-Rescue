# Phase 3 — Documentation technique

> Voir aussi : [Documentation opérationnelle](./main.md)

---

## Périmètre

Ajout de la boucle de gameplay complète : astronautes en orbite, collecte avec contrôle de vitesse, livraison à la station, compteur de victoire, HUD permanent 3 compteurs, feedbacks visuels collecte/explosion/livraison.

---

## Fichiers créés / modifiés

```
src/
├── objects/
│   └── Astronaut.js          ← CRÉÉ  — astronaute orbital (Container)
├── systems/
│   └── CollisionSystem.js    ← MODIFIÉ — +checkPlayerAstronaut, +checkPlayerStation
├── scenes/
│   └── GameScene.js          ← MODIFIÉ — gameplay, HUD, feedbacks, spawn, victoire
└── config/
    └── constants.js          ← MODIFIÉ — ASTRONAUT_ORBIT_SPEED corrigé, ASTRONAUT_ORBIT_RADIUS ajusté
```

---

## Architecture

```
GameScene.create()
  ├── [Phase 1+2] Soleil, orbites, planètes, station, joueur, systèmes physiques  ← inchangé
  ├── this.delivered = 0  /  this.killed = 0  /  this._touchingStation = false
  ├── _spawnAstronaut()        ← premier astronaute
  ├── HUD : _hudInventory, _hudKilled, _hudDelivered (setScrollFactor(0), setDepth(20))
  ├── scale.on('resize', _onResize)
  └── events.once('shutdown', () => scale.off('resize', _onResize))   ← nettoyage

GameScene.update(delta)
  ├── [Phase 1] planets × 4, station
  ├── astronaut.update(delta)        ← suit sa planète hôte
  ├── _updateHUD()                   ← 3 compteurs, chaque frame, avant guard isAlive
  ├── [guard] if !player.isAlive → return
  ├── [Phase 2] contrôles, gravité, marée, déplacement
  ├── [Phase 2] checkPlayerPlanets || checkPlayerCircle(Soleil) → _killPlayer() + return
  ├── checkPlayerAstronaut → collecte ou _explodeAstronaut()
  └── checkPlayerStation  → livraison (front-edge), test victoire

GameScene._killPlayer()
  └── scene.start('GameOverScene', { delivered: this.delivered })   ← score réel (corrigé Phase 2)

GameScene._spawnAstronaut()
  └── astronaut.destroy() si existant → new Astronaut(scene, planète aléatoire)

GameScene._explodeAstronaut()
  ├── killed++  /  isActive = false  /  setVisible(false)
  ├── flash rouge (tween) → onComplete → _spawnAstronaut()
  └── 7 particules rouges dispersées (tweens indépendants, auto-détruits)

GameScene._showCheckmark(x, y)
  └── Text '✓' vert, monte de 45 px, alpha → 0 en 700 ms, auto-détruit

GameScene._updateHUD()
  ├── _hudInventory : `À BORD  ${inventory} / ${INVENTORY_MAX}`
  ├── _hudKilled    : `PERDUS  ${killed}`
  └── _hudDelivered : `LIVRÉS  ${delivered} / ${VICTORY_TARGET}`
```

---

## `Astronaut.js` — Classe détaillée

```js
class Astronaut extends Phaser.GameObjects.Container
```

### Constructeur — `Astronaut(scene, planet)`

| Paramètre | Type | Rôle |
|---|---|---|
| `scene` | `Phaser.Scene` | Scène parente |
| `planet` | `Planet` | Planète hôte — doit exposer `.x` et `.y` |

**Positionnement initial :**
```js
startAngle = Math.random() * 2π
startX = planet.x + cos(startAngle) × ASTRONAUT_ORBIT_RADIUS
startY = planet.y + sin(startAngle) × ASTRONAUT_ORBIT_RADIUS
```

**Dessin :**
- Halo : `Arc` vert, rayon `ASTRONAUT_RADIUS × 2.5`, alpha `0.18`
- Corps : `Arc` vert plein, rayon `ASTRONAUT_RADIUS` (8 px)

### Propriétés publiques

| Propriété | Type | Rôle |
|---|---|---|
| `planet` | `Planet` | Planète hôte courante |
| `orbitAngle` | `number` rad | Angle orbital courant |
| `isActive` | `boolean` | `false` pendant l'animation d'explosion → bloque les collisions |

### `update(delta)`

```js
orbitAngle += ASTRONAUT_ORBIT_SPEED × (delta / 1000)
this.x = planet.x + cos(orbitAngle) × ASTRONAUT_ORBIT_RADIUS
this.y = planet.y + sin(orbitAngle) × ASTRONAUT_ORBIT_RADIUS
```

L'astronaute suit automatiquement sa planète hôte en mouvement puisqu'il lit `planet.x` / `planet.y` chaque frame.

---

## `CollisionSystem.js` — Nouvelles méthodes

### `checkPlayerAstronaut(player, astronaut) → boolean`

```
si !player.isAlive || !astronaut.isActive → false
si hypot(astronaut - player) ≤ PLAYER_RADIUS + ASTRONAUT_RADIUS (18 px) → true
```

La garde `!astronaut.isActive` empêche une double collecte pendant l'animation de respawn.

### `checkPlayerStation(player, station) → boolean`

```
si !player.isAlive → false
si hypot(station - player) ≤ PLAYER_RADIUS + STATION_RADIUS (24 px) → true
```

---

## Logique de collecte et livraison dans `GameScene.update()`

### Collecte astronaute

```js
if (checkPlayerAstronaut) {
  if (player.speed > SPEED_THRESHOLD || player.inventory >= INVENTORY_MAX) {
    _explodeAstronaut();          // killed++, giclée rouge, respawn différé
  } else {
    _showCheckmark(astronaut.x, astronaut.y);
    player.inventory++;
    _spawnAstronaut();            // respawn immédiat
  }
}
```

### Livraison station — détection front-edge

```js
const touchingStation = checkPlayerStation(player, station);
if (touchingStation && !this._touchingStation && player.inventory > 0) {
  delivered += player.inventory;
  player.inventory = 0;
  _showCheckmark(station.x, station.y);
  _spawnAstronaut();
  if (delivered >= VICTORY_TARGET) { scene.start('VictoryScene'); return; }
}
this._touchingStation = touchingStation;
```

La variable `_touchingStation` (flag du frame précédent) assure que la livraison ne se déclenche qu'une seule fois par entrée dans la zone station. Elle est réinitialisée à `false` dans `create()` à chaque démarrage de partie.

---

## HUD — Implémentation

### Création dans `create()`

```js
this._hudInventory = this.add.text(16, 16, '', hudStyle)
  .setScrollFactor(0).setDepth(20);

this._hudKilled = this.add.text(scale.width / 2, 16, '', hudStyle)
  .setScrollFactor(0).setDepth(20).setOrigin(0.5, 0);

this._hudDelivered = this.add.text(scale.width - 16, 16, '', hudStyle)
  .setScrollFactor(0).setDepth(20).setOrigin(1, 0);
```

- `setScrollFactor(0)` : épingle au viewport (insensible au déplacement caméra)
- `setDepth(20)` : au-dessus de tous les objets de jeu
- `setOrigin` : alignement gauche / centré / droite

### Responsive — `_onResize()`

```js
_onResize() {
  this._hudDelivered.setX(this.scale.width - 16);
  this._hudKilled.setX(this.scale.width / 2);
}
```

Enregistré sur `this.scale` (Scale Manager global). **Nettoyé au shutdown :**
```js
this.events.once('shutdown', () => this.scale.off('resize', this._onResize, this));
```
Sans ce nettoyage, les listeners s'accumuleraient à chaque REJOUER et les callbacks appelleraient `.setX()` sur des objets détruits.

### Mise à jour — chaque frame

`_updateHUD()` est appelé avant le guard `if (!player.isAlive)` → les compteurs restent visibles pendant l'animation de mort.

---

## Effets visuels

### `_showCheckmark(x, y)` — Collecte réussie / Livraison

```
Text '✓' vert (26 px, bold), en coordonnées monde
→ tween : y - 45 px, alpha 0, 700 ms, Power2
→ onComplete : destroy()
```

En coordonnées monde (pas `setScrollFactor(0)`) → flotte à la position de l'événement.

### `_explodeAstronaut()` — Astronaute perdu

```
Flash rouge (r = ASTRONAUT_RADIUS × 1.5, scale → 3, alpha → 0, 380 ms)
  → onComplete : flash.destroy() + _spawnAstronaut()
7 particules rouges/oranges (r = 2–5 px)
  → dispersées à 16–40 px, alpha → 0, 280–480 ms
  → onComplete individuel : particle.destroy()
```

Toutes les éventuels tweens en cours sont annulés par Phaser si la scène se ferme (`scene.start('...')`) → pas de `_spawnAstronaut()` parasite après mort du joueur.

---

## Constantes modifiées

| Constante | Avant | Après | Raison |
|---|---|---|---|
| `ASTRONAUT_ORBIT_SPEED` | `0.012` | **`0.4` rad/s** | Valeur placeholder Phase 0 — hors échelle (9 min/tour) |
| `ASTRONAUT_ORBIT_RADIUS` | `50 px` | **`90 px`** | Trop proche de la surface — gameplay punitif |

---

## Interfaces publiques pour Phase 4

| Objet | Propriété | Consommateur Phase 4 |
|---|---|---|
| `GameScene.delivered` | `number` | HUD avancé, GameOverScene |
| `GameScene.killed` | `number` | Statistiques fin de partie |
| `GameScene.player.inventory` | `number` | HUD avancé |
| `Astronaut.isActive` | `boolean` | Extension effets visuels |
| `_explodeAstronaut()` | méthode | Amélioration visuelle |

---

## Tests

Aucun test automatisé — jeu solo Phaser sans framework configuré.

Éléments à vérifier manuellement après tout changement de gameplay :

1. **Collecte lente** : approche en freinant (S) → `✓` vert + inventaire +1
2. **Collecte rapide** : approche à pleine vitesse → giclée rouge + PERDUS +1
3. **Inventaire plein** : 2 astronautes à bord → approcher le 3ème → explosion
4. **Livraison** : station → LIVRÉS +n + inventaire 0
5. **Front-edge** : rester sur la station → une seule livraison (pas de boucle)
6. **Victoire** : 10 livraisons → VictoryScene
7. **Rejeu multiple** : REJOUER 3 fois → HUD toujours correct, pas d'erreur console

---

## Performance

| Élément | Coût | Note |
|---|---|---|
| `astronaut.update(delta)` | O(1) | 2 `Math.cos/sin` + 2 affectations |
| `_updateHUD()` 3× `setText` | Négligeable | Reconstruction de string légère |
| `checkPlayerAstronaut` / `checkPlayerStation` | O(1) | 1 `Math.hypot` chacun |
| `_explodeAstronaut` | Ponctuel | 8 tweens, auto-détruits en < 500 ms |
| `_showCheckmark` | Ponctuel | 1 tween Text, auto-détruit en 700 ms |

---

## Sécurité / robustesse

- **`isActive` guard** : empêche double collecte pendant l'animation de respawn astronaute
- **`_touchingStation` front-edge** : empêche livraison en boucle au contact continu
- **Shutdown cleanup** : `events.once('shutdown', ...)` évite les callbacks sur objets détruits après REJOUER
- **`_killPlayer()` idempotent** : guard `if (!player.isAlive) return` — Phase 2, inchangé
- **Tween annulé sur scene.start()** : Phaser détruit le TweenManager au shutdown — `_spawnAstronaut()` dans `onComplete` ne s'exécute jamais après fermeture

---

## Dette technique

| Item | Décision | Phase de résolution |
|---|---|---|
| Spawn peut retomber sur la même planète | Acceptable v1 — filtrer la planète précédente (1 ligne) | Phase 4 / polish |
| `killed` non transmis à GameOverScene | Hors périmètre Phase 3 | Phase 4 (écran stats) |
| Tests unitaires `CollisionSystem` | Code pur sans dépendance Phaser — candidat Vitest | Post-v1 |
| `_explodeAstronaut` et `_explodePlayer` partagent un pattern de particules | Non dédupliqué (visuels distincts) | Acceptable |

---

## Liens

- [Documentation opérationnelle](./main.md)
- [Spec de phase](../../../_project/phases/phase-3.md)
- [Résultats](../../../_project/phases/phase-3.results.md)
- [Review 1](../../../_project/phases/phase-3-review-2026-04-27.md)
- [Review 2](../../../_project/phases/phase-3-review-2026-04-27b.md)
- [Phase 2 technique](../phase-2/implement.md)
