# Phase 3 — Revue de code & déduplication (2ème passe) — 2026-04-27

## Contexte

- **Type** : phase (revue des ajouts post-implémentation initiale)
- **Revue précédente** : `phase-3-review-2026-04-27.md` (correction `Player.speed → Math.hypot`)
- **Périmètre de cette passe** : ajouts entre les deux revues :
  - Feedback visuel collecte : `_showCheckmark()`
  - Feedback explosion astronaute : giclée rouge dans `_explodeAstronaut()`
  - HUD : 3 compteurs (`À BORD`, `PERDUS`, `LIVRÉS`) + resize responsive
  - Compteur `killed`
- **Code examiné** : `src/scenes/GameScene.js` (état complet)

---

## Résumé

Les trois feedbacks visuels et le HUD sont correctement implémentés. Un seul défaut corrigé : le listener `resize` enregistré sur le Scale Manager (niveau jeu) n'était pas nettoyé à la fermeture de la scène, provoquant une fuite mémoire et une erreur potentielle sur des objets détruits lors de relances successives.

---

## Problèmes trouvés

### 🔴 HIGH → corrigé — Fuite du listener `resize` sur le Scale Manager

| Champ | Valeur |
|-------|--------|
| **Sévérité** | High (erreur silencieuse sur relance répétée) |
| **Fichier** | `src/scenes/GameScene.js` — `create()` |
| **Statut** | **Corrigé** |

**Problème** : `this.scale.on('resize', this._onResize, this)` enregistre un callback sur le Scale Manager global (singleton du jeu). À chaque `scene.start('GameScene')`, un nouveau listener s'accumule sans que les anciens soient retirés. Après arrêt de la scène, les objets HUD (`_hudDelivered`, `_hudKilled`) sont détruits. Si un redimensionnement survient entre la fermeture et le redémarrage complet de la scène, `_onResize()` appelle `.setX()` sur des objets détruits → erreur.

**Correction appliquée** :
```js
this.events.once('shutdown', () => this.scale.off('resize', this._onResize, this));
```
Cette ligne, ajoutée à la fin de `create()`, supprime le listener du Scale Manager dès que la scène se ferme, proprement et sans effet de bord.

---

## Vérifications passées sans problème

### `_showCheckmark(x, y)`
- Coordonnées monde : correct — le ✓ flotte depuis la position de l'astronaute/station dans l'espace monde, visible car la caméra suit le joueur qui est à cette position au moment de la collecte/livraison.
- `y - 45` = déplacement vers le haut (axe Y Phaser croît vers le bas) : correct.
- `onComplete: () => mark.destroy()` : pas de fuite mémoire.

### HUD — scroll factor et profondeur
- `setScrollFactor(0)` : épingle correctement au viewport.
- `setDepth(20)` : au-dessus de tous les objets de jeu (planètes, joueur, effets).
- Positions initiales correctes : `16` (gauche), `width/2` (centre), `width - 16` (droite).
- `_onResize` met à jour uniquement les éléments dont la position dépend de la largeur (`_hudDelivered`, `_hudKilled`). `_hudInventory` à x=16 est invariant.

### Compteur `killed`
- Incrémenté au début de `_explodeAstronaut()`, avant toute animation : correct (compte immédiatement, pas après la tween).
- Non transmis à `GameOverScene` : hors périmètre défini, pas d'anomalie.
- HUD mis à jour via `_updateHUD()` en tête de `update()`, avant le guard `isAlive` : le compteur reste visible pendant l'animation de mort.

### Giclée rouge (`_explodeAstronaut`)
- Structure identique à `_explodePlayer` (flash + particules) mais distincts visuellement : justifié, pas de déduplication forcée.
- `onComplete` du flash déclenche `_spawnAstronaut()` : cohérent avec l'ancienne implémentation verte.
- Particules : `onComplete: () => particle.destroy()` sur chaque tween individuel → pas de fuite.

---

## Passe déduplication

### Pattern de particules (`_explodeAstronaut` / `_explodePlayer`)
Les deux méthodes partagent la même boucle "scatter particles". Une extraction `_scatterParticles(x, y, count, palette, distRange, durationRange)` serait possible mais introduirait une indirection sans gain de lisibilité pour seulement deux call sites avec des paramètres très différents. **Non extrait — correct.**

### `_spawnAstronaut()` appelé depuis 4 endroits
Intentionnel et correct. Chaque déclencheur est une situation gameplay distincte. **Pas de déduplication nécessaire.**

---

## Modifications apportées

| Fichier | Modification |
|---------|-------------|
| `src/scenes/GameScene.js` | Ajout `this.events.once('shutdown', ...)` pour nettoyer le listener `resize` du Scale Manager |

---

## Recommandations restantes (sans modification de code)

1. **[LOW] Tests unitaires `CollisionSystem`** : les 4 méthodes sont du code pur candidat à Vitest.
2. **[LOW] Spawn astronaute : éviter la planète précédente** : 1 ligne dans `_spawnAstronaut()` pour le game feel.
3. **[LOW] `killed` non affiché dans GameOverScene** : pourrait enrichir l'écran de fin sans casser aucune règle métier.

---

## Comment vérifier

```bash
npm run dev
```

**Test de la correction du leak** : jouer une partie → Game Over → REJOUER → redimensionner la fenêtre → les 3 HUD se repositionnent correctement et aucune erreur console.
