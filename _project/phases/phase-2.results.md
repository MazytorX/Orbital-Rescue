# Phase 2 — Résultats : Joueur et physique

**Date** : 2026-04-27
**Statut** : ✅ Implémenté

---

## Résumé

La fusée du joueur est désormais présente dans `GameScene`. Elle apparaît en orbite basse autour de la Terre, hérite de la vitesse orbitale terrestre, est soumise à la gravité de tous les corps célestes (Soleil + 4 planètes), et réagit aux contrôles ZQSD. Toucher une planète déclenche le Game Over après 300 ms.

---

## Périmètre confirmé

### IN
- `Player` : triangle blanc avec flamme de propulsion, vitesse initiale orbitale, `velocity`, `inventory`, `isAlive`
- Contrôles ZQSD : Z = propulsion avant, S = propulsion arrière, Q = rotation gauche, D = rotation droite
- `GravitySystem` : attraction newtonienne vectorielle, Soleil + planètes, protection singularité
- `CollisionSystem` : collision cercle–cercle joueur/planète → `GameOverScene` avec `{ delivered: 0 }`
- Caméra reconfigurée : zoom 1.0, `startFollow` sur le joueur (lerp 0.08)
- `SUN_MASS = 50` ajouté dans `constants.js`

### OUT (repoussé Phase 3)
- Astronautes (spawn, collecte, livraison)
- HUD inventaire / compteur
- Collision joueur/station
- Explosion visuelle (Phase 3 optionnel)

---

## Décisions techniques

### Spawn du joueur
Le joueur spawn à `earth.config.radius + STATION_ORBIT_RADIUS * 0.5 = 72 px` du centre de la Terre, à un angle aléatoire.  
La vitesse initiale combine deux vecteurs :
1. **Vitesse de la Terre** (tangente à son orbite solaire) : `(-sin(orbitAngle) * orbitSpeed * orbitRadius, cos(orbitAngle) * ...)`
2. **Vitesse orbitale locale** autour de la Terre : `sqrt(G * earthMass / spawnR) ≈ 16 px/s`

Cela place le joueur dans une orbite proche de la Terre, naturellement stable pendant quelques secondes avant que les perturbations gravitationnelles n'imposent de piloter.

### Direction de thrust
Le triangle du `Player` est dessiné pointant vers le haut en espace local (`(0, -14)` = nez).  
La direction monde du thrust est donc `rotation - π/2`, ce qui est aligné avec la formule :
```
nez_monde = (cos(rotation - π/2), sin(rotation - π/2))
```

### Corps gravitationnels
Un tableau `gravBodies` est reconstruit à chaque frame dans `GameScene.update()` pour refléter les positions courantes des planètes (qui bougent). Coût négligeable pour 5 objets à 60 fps.

### Caméra
Zoom fixé à `1.0` (tunable dans `GameScene.create()`). La caméra suit le joueur avec un lerp de 0.08 (légèrement en retard = sensation dynamique).

---

## Fichiers créés

| Fichier | Description |
|---|---|
| `src/objects/Player.js` | Classe `Player` (Container Phaser) — rocket, vitesse, inventaire |
| `src/systems/GravitySystem.js` | `apply(player, bodies, delta)` — gravité newtonienne |
| `src/systems/CollisionSystem.js` | `checkPlayerPlanets(player, planets)` — collision cercle–cercle |

## Fichiers modifiés

| Fichier | Modification |
|---|---|
| `src/config/constants.js` | `SUN_MASS = 50` ajouté |
| `src/scenes/GameScene.js` | Intégration complète Player + systèmes physiques + caméra follow |

---

## Vérification manuelle

1. `npm run dev` → ouvrir dans le navigateur
2. Cliquer **JOUER**
3. La fusée blanche apparaît en orbite autour de la Terre (à ~72px de son centre)
4. Presser **Q / D** → la fusée tourne à gauche / droite
5. Presser **Z** → propulsion, une flamme orange s'allume sous la fusée
6. Presser **S** → freinage
7. Sans action : la fusée dérive lentement sous l'effet de la gravité
8. Piloter vers une planète et toucher sa surface → écran Game Over s'affiche avec score 0
9. Cliquer **REJOUER** → nouvelle partie avec nouvelle position de spawn

---

## Constantes impliquées (récapitulatif)

| Constante | Valeur | Fichier |
|---|---|---|
| `PLAYER_THRUST` | 120 px/s² | `constants.js` |
| `PLAYER_ROTATION_SPEED` | 2.5 rad/s | `constants.js` |
| `PLAYER_RADIUS` | 10 px | `constants.js` |
| `GRAVITY_CONSTANT` | 8000 | `constants.js` |
| `SUN_MASS` | 50 | `constants.js` (nouveau) |
| `STATION_ORBIT_RADIUS` | 80 px | `constants.js` (utilisé pour le rayon de spawn) |

---

## Limitations connues / suites

- Le joueur n'a pas d'effet visuel d'explosion (Game Over instantané). Phase 3 peut ajouter une animation.
- Le Soleil n'est pas dans le `CollisionSystem` (pas de Game Over si le joueur y entre). À corriger en Phase 3 si nécessaire.
- Le HUD (vitesse, inventaire) est absent — Phase 3.
- Le zoom caméra (1.0) est un réglage initial : la valeur sera peut-être à ajuster selon les retours de jouabilité.

---

## Références

- Spécification : `_project/phases/phase-2.md`
- Phase 1 technique : `docs/phases/phase-1/implement.md`
- Constantes : `src/config/constants.js`
- Contexte initial : `_project/context/initial.md`
