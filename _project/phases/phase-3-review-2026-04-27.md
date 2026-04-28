# Phase 3 — Revue de code & déduplication — 2026-04-27

## Contexte

- **Type** : phase
- **Artefacts lus** : `_project/phases/phase-3.md`, `_project/phases/phase-3.results.md`
- **Code examiné** :
  - `src/objects/Astronaut.js` (nouveau)
  - `src/systems/CollisionSystem.js` (étendu)
  - `src/scenes/GameScene.js` (étendu)
  - `src/objects/Player.js` (existant — revue de cohérence)
  - `src/config/constants.js` (correctif `ASTRONAUT_ORBIT_SPEED`)

---

## Résumé

L'implémentation de la Phase 3 est fidèle à la spécification. La boucle gameplay (spawn / collecte / livraison / victoire) est correcte, les règles métier sont respectées, et les patterns établis en Phase 2 sont conservés.

**Un seul défaut corrigé** : `Player.speed` utilisait `Math.sqrt(vx**2 + vy**2)` au lieu de `Math.hypot(vx, vy)`, en contradiction avec le standard de la base de code établi en Phase 2.

---

## Problèmes trouvés

### 🟡 MEDIUM — `Player.speed` : incohérence `Math.sqrt` vs `Math.hypot`

| Champ | Valeur |
|-------|--------|
| **Sévérité** | Medium |
| **Fichier** | `src/objects/Player.js` ligne 49 |
| **Statut** | **Corrigé** |

**Avant :**
```js
get speed() {
  return Math.sqrt(this.velocity.x ** 2 + this.velocity.y ** 2);
}
```

**Après :**
```js
get speed() {
  return Math.hypot(this.velocity.x, this.velocity.y);
}
```

**Justification** : Ce getter est le point d'entrée de `SPEED_THRESHOLD` dans la logique de collecte astronaute. La Phase 2 avait standardisé `Math.hypot` dans `GravitySystem`, `CollisionSystem` et `GameScene._applyTidalCorrection` — ce getter avait été manqué. `Math.hypot` est plus lisible et évite un overflow théorique sur très grandes valeurs.

---

### 🟢 LOW — Aucun autre problème de déduplication

Tous les calculs de distance utilisent désormais `Math.hypot`. Aucune logique dupliquée n'a été identifiée entre `_explodePlayer()` et `_explodeAstronaut()` : les deux fonctions ont des signatures visuelles distinctes (couleur, taille, effets) qui justifient leur séparation.

---

## Vérification des règles métier (spec → code)

| # | Règle | Statut | Note |
|---|-------|--------|------|
| RG-01 | Un seul astronaute actif | ✅ | `_spawnAstronaut()` détruit l'ancien avant de créer le nouveau |
| RG-02 | Spawn sur 4 planètes uniquement | ✅ | Index sur `PLANET_KEYS` (Soleil absent) |
| RG-04 | Vitesse = norme de `velocity` | ✅ | `player.speed` (getter corrigé) |
| RG-05 | Seuil 150 px/s | ✅ | Comparé à `player.speed` via `SPEED_THRESHOLD` |
| RG-06 | Inventaire max = 2 → explosion | ✅ | `inventory >= INVENTORY_MAX` testé avant collecte |
| RG-07 | Station : pas d'action si inventaire = 0 | ✅ | Guard `inventory > 0` dans le bloc livraison |
| RG-09 | Game Over → repart de zéro | ✅ | `GameScene.create()` réinitialise tout |
| RG-10 | Victoire = 10 livraisons | ✅ | `delivered >= VICTORY_TARGET` → `VictoryScene` |

---

## Points d'architecture validés

### `Astronaut.update()` appelé avant la garde `player.isAlive`
**Intentionnel et correct.** L'astronaute continue d'orbiter pendant l'animation de mort du joueur (800 ms). Aucun accès au joueur dans `Astronaut.update()`.

### Livraison : détection front-edge (`_touchingStation`)
**Meilleure implémentation possible sans timer.** Le flag `_touchingStation` est remis à `false` à chaque `create()` (reset de scène). Aucun risque de livraison en boucle.

### `_explodeAstronaut()` + `_spawnAstronaut()` dans le même tween `onComplete`
**Sûr vis-à-vis de la transition de scène.** Lorsque `_killPlayer()` démarre la transition vers `GameOverScene` via `scene.start()`, Phaser détruit le `TweenManager` de `GameScene` et annule tous les tweens en cours — le callback `onComplete` n'est donc jamais exécuté après la mort du joueur.

### Collecte + livraison dans le même frame
Théoriquement possible si l'astronaute et la station sont au même endroit. Dans ce cas, deux `_spawnAstronaut()` successifs : le second détruit immédiatement le premier. Comportement sans conséquence et géométriquement impossible dans la configuration du jeu.

---

## Passe déduplication

Aucune extraction nécessaire :
- `_explodePlayer` et `_explodeAstronaut` — visuels distincts, pas de logique commune extractable sans sur-abstraction.
- Les calculs de distance dans `CollisionSystem` sont déjà homogènes (`Math.hypot`).
- `_spawnAstronaut` / `_spawnPlayer` — objectifs différents, pas de duplication.

---

## Modifications apportées

| Fichier | Modification |
|---------|-------------|
| `src/objects/Player.js` | `Math.sqrt(vx**2 + vy**2)` → `Math.hypot(vx, vy)` dans le getter `speed` |

---

## Recommandations restantes (sans modification de code)

1. **[LOW] Tests unitaires pour `CollisionSystem`** : les 4 méthodes sont du code pur (pas de dépendance Phaser à l'exécution). Elles sont candidates à des tests Vitest simples. Envisager en Phase 4 ou post-v1.

2. **[LOW] Spawn astronaute : éviter la planète précédente** : le tirage aléatoire peut tomber sur la même planète deux fois de suite. Pour un meilleur game feel, filtrer la planète précédente dans `_spawnAstronaut()` (1 ligne). Non bloquant pour v1.

3. **[LOW] Indicateur visuel de collecte réussie** : aucun feedback quand l'inventaire augmente (pas de son, pas de flash). À adresser en Phase 4 avec le HUD.

---

## Comment vérifier

```bash
npm run dev
```

Checklist manuelle (voir `_project/phases/phase-3.results.md` — section "Checklist de vérification manuelle").

Critères de sortie de phase couverts : tous les 9 critères de `_project/phases/phase-3.md`.
