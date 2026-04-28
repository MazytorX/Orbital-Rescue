# Phase 2 — Rapport de revue — 2026-04-27

**Type de contexte** : phase
**Périmètre** : `src/objects/Player.js`, `src/systems/GravitySystem.js`, `src/systems/CollisionSystem.js`, `src/scenes/GameScene.js`, `src/config/constants.js`

---

## Fichiers d'entrée consultés

- `_project/phases/phase-2.md` (spécification)
- `_project/phases/phase-2.results.md` (résultats)
- `src/objects/Player.js`
- `src/systems/GravitySystem.js`
- `src/systems/CollisionSystem.js`
- `src/scenes/GameScene.js`
- `src/config/constants.js`
- `src/objects/Station.js` (pour interface publique Phase 3)

---

## Résumé

La phase 2 est correctement implémentée. Les systèmes physiques fonctionnent ; la correction de marée solaire résout le problème d'éjection des orbites planétaires. Trois corrections de qualité ont été appliquées : unification des blocs de collision, homogénéisation du calcul de distance, et documentation de l'unité `delta` dans `GravitySystem`.

---

## Problèmes trouvés et traitement

### MEDIUM — Double appel `_killPlayer()` et `return` redondant ✅ corrigé

**Fichier** : `src/scenes/GameScene.js`

**Avant** :
```js
if (this.collision.checkPlayerPlanets(...)) {
  this._killPlayer();
  return;              // return inutile : _killPlayer() a sa propre garde isAlive
}
if (this.collision.checkPlayerCircle(...)) {
  this._killPlayer();  // duplication de l'appel
}
```

**Après** :
```js
if (
  this.collision.checkPlayerPlanets(this.player, this.planets) ||
  this.collision.checkPlayerCircle(this.player, this.sunX, this.sunY, SUN_RADIUS)
) {
  this._killPlayer();
}
```

Le `return` était redondant car `_killPlayer()` commence par `if (!this.player.isAlive) return;`.

---

### MEDIUM — Calcul de distance incohérent ✅ corrigé

**Fichiers** : `GravitySystem.js`, `CollisionSystem.js`, `GameScene._applyTidalCorrection`

`GameScene` utilisait déjà `Math.hypot` dans `_applyTidalCorrection` (distance planète-joueur).
`GravitySystem` et `CollisionSystem` utilisaient `Math.sqrt(dx*dx + dy*dy)`.

Uniformisé vers `Math.hypot(dx, dy)` partout :
- Plus lisible
- Gère les dépassements numériques (sans risque pratique ici, mais meilleure pratique)

---

### LOW — Unité `delta` non documentée dans `GravitySystem.apply` ✅ corrigé

**Fichier** : `src/systems/GravitySystem.js`

Ajout d'un JSDoc explicite : `@param {number} delta - temps en **millisecondes** (standard Phaser)`.
Cohérent avec `Planet.update(delta)` et `Station.update(delta)`.

---

### LOW — `phase-2.results.md` contient des données obsolètes ⚠️ non modifié

Ce fichier reflète l'état au moment de l'implémentation initiale de la phase. Les corrections post-implémentation (SUN_MASS 50→8, explosion ajoutée, collision Soleil ajoutée) ne sont pas documentées dedans. À mettre à jour lors du `/doc phase 2` si la documentation finale doit refléter l'état réel.

Écarts constatés :
- `SUN_MASS` indiqué à `50` → valeur actuelle `8`
- "Explosion visuelle — OUT (Phase 3)" → explosion implémentée dans `_explodePlayer()`
- "Soleil pas dans CollisionSystem — À corriger Phase 3" → collision Soleil déjà implémentée via `checkPlayerCircle`

---

## Analyse de conformité spec → implémentation

| Critère spec (`phase-2.md`) | Statut |
|---|---|
| `Player` : triangle, spawn orbite Terre, velocity, inventory, isAlive | ✅ |
| Z = thrust avant, S = frein, Q = rot gauche, D = rot droite | ✅ |
| `GravitySystem` : G·M/d² vectoriel, Soleil + planètes | ✅ |
| `CollisionSystem` : cercle–cercle joueur/planète | ✅ |
| Collision Soleil → Game Over | ✅ (ajouté post-spec) |
| Caméra startFollow, zoom adapté | ✅ |
| Transition `player:dead` → `GameOverScene { delivered: 0 }` | ✅ |
| `player.velocity` et `player.inventory` exposés | ✅ |
| Protection singularité gravité (d < minDist) | ✅ |

---

## Architecture et qualité

### Points positifs

- **Séparation des responsabilités** : `GravitySystem` et `CollisionSystem` sont des classes sans état, proches de fonctions pures. Facilement testables et extensibles.
- **Correction de marée** bien commentée dans `GameScene._applyTidalCorrection` : le raisonnement physique est documenté en ligne.
- **`_killPlayer()`** protégé par `isAlive` : idempotent, appelable depuis plusieurs points sans effet de bord.
- **`_explodePlayer()`** : auto-nettoyage via `onComplete: () => obj.destroy()` pour tous les objets animés. Aucune fuite mémoire.
- **`_spawnPlayer()`** : calcul physiquement correct (vitesse Terre + vitesse locale), spawn aléatoire anti-répétition.

### Observations sans action requise

- **`gravBodies` reconstruit chaque frame** : 5 objets à 60 fps = négligeable. Le commentaire dans `phase-2.results.md` le documente.
- **`GravitySystem` et `CollisionSystem` sans état** : auraient pu être de simples fonctions exportées. Les classes ont été préférées pour la cohérence avec `Planet`/`Station` et l'extension Phase 3.
- **Zoom caméra 1.0 hardcodé** : acceptable pour Phase 2. Candidat à une constante `CAMERA_ZOOM_GAMEPLAY` en Phase 3 si le HUD nécessite un ajustement.

---

## Risques résiduels

| Risque | Probabilité | Mitigation |
|---|---|---|
| Orbite instable si `GRAVITY_CONSTANT` ou masses modifiés sans recalculer la vitesse de spawn | Moyenne | La vitesse de spawn est calculée dynamiquement via `sqrt(G*M/r)` — elle s'adapte automatiquement |
| Tween de débris orphelins si la scène est fermée avant leur fin | Faible | Phaser stoppe les tweens au `scene.shutdown()` ; les objets sont nettoyés par la scène |
| Collision Soleil fonctionne mais la correction de marée utilise la **planète la plus proche**, pas forcément Terre | Intentionnel | Correctement documenté dans `_applyTidalCorrection` |

---

## Fichiers modifiés par cette revue

| Fichier | Modification |
|---|---|
| `src/systems/GravitySystem.js` | `Math.hypot` + JSDoc `delta` en ms |
| `src/systems/CollisionSystem.js` | `Math.hypot` (×2) |
| `src/scenes/GameScene.js` | Collision planète+soleil unifiée en un seul `if` ; `Math.hypot` dans `_applyTidalCorrection` |

---

## Recommandations (sans code)

1. **Phase 3 — `CollisionSystem`** : ajouter `checkPlayerStation(player, station)` et `checkPlayerAstronaut(player, astronaut)` en suivant le même pattern que `checkPlayerCircle`.
2. **Phase 3 — `gravBodies`** : si les astronautes ont une masse gravitationnelle, les ajouter au tableau `gravBodies`. Sinon, les ignorer.
3. **Phase 3 — HUD vitesse** : `player.speed` (getter déjà exposé) pourra alimenter un indicateur de vitesse pour aider le joueur à respecter le `SPEED_THRESHOLD`.
4. **Phase 3 — Rejouer** : vérifier que `this.input.keyboard.removeAllKeys()` n'est pas nécessaire au restart (Phaser réinitialise le keyboard à chaque `create()`, donc normalement OK).

---

## Vérification post-revue

```
npm run dev
```
1. La fusée apparaît en orbite Terre sans dériver (correction de marée active)
2. ZQSD : rotations et thrust réactifs
3. Crash planète → explosion + tremblement + Game Over
4. Crash Soleil → même comportement
5. REJOUER → nouveau spawn, nouvelle position aléatoire
