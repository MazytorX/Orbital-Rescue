# Résultats d'implémentation — Asteroid Belt Boundary

## Résumé

La ceinture d'astéroïdes est implémentée et intégrée au jeu. Elle forme un anneau
circulaire autour du Soleil, visuellement en avant-plan (devant le joueur), et provoque
la mort immédiate du joueur au contact ou lorsque celui-ci dépasse le rayon intérieur de
la ceinture. Le bug de spawn répété d'astronaute sur la même planète est également corrigé.

---

## Périmètre

**Frontend uniquement** — jeu navigateur Phaser.js, aucun backend.

---

## Fichiers modifiés / créés

| Fichier | Type | Description |
|---------|------|-------------|
| `src/config/constants.js` | Modification | 9 nouvelles constantes `BELT_*` |
| `src/objects/AsteroidBelt.js` | Création | Classe gérant rendu et données de la ceinture |
| `src/systems/CollisionSystem.js` | Modification | Nouvelle méthode `checkPlayerBelt()` |
| `src/scenes/GameScene.js` | Modification | Intégration + fix spawn astronaute |

---

## Détail des modifications

### `src/config/constants.js`

Constantes ajoutées en fin de fichier :

```
BELT_RADIUS               = 1150   rayon central de la bande (px)
BELT_HALF_WIDTH           = 40     demi-largeur visuelle (px)
BELT_KILL_RADIUS          = 1110   rayon intérieur = zone de kill radiale
BELT_OUTER_RADIUS         = 1190   rayon extérieur de la bande visuelle
BELT_ASTEROID_COUNT       = 240    nombre d'astéroïdes
BELT_ASTEROID_RADIUS_MIN  = 8      rayon d'affichage minimum (px)
BELT_ASTEROID_RADIUS_MAX  = 18     rayon d'affichage maximum (px)
BELT_ASTEROID_HITBOX_RADIUS = 12   rayon de hitbox uniforme (px)
BELT_ORBIT_SPEED          = 0.025  vitesse orbitale (rad/s)
```

### `src/objects/AsteroidBelt.js`

Classe `AsteroidBelt extends Phaser.GameObjects.Container`.

- **Rendu** : un seul `Phaser.GameObjects.Graphics` (batch) — pas de Container par astéroïde.
- **Forme** : polygones irréguliers (7–9 sommets pré-calculés en espace local, avec jitter angulaire ±10 % et rayon 65–100 % du rayon nominal).
- **Données par astéroïde** : `{ angle, orbitRadius, displayRadius, selfAngle, selfSpeed, color, vertices }`.
- **`update(delta)`** : incrémente `_orbitAngle`, `clear()` le Graphics, redessine chaque astéroïde après rotation propre + translation orbitale.
- **Getters publics** : `orbitAngle`, `asteroids` (utilisés par `CollisionSystem` et `GameScene`).
- **Depth** : `setDepth(5)` — devant planètes/joueur (0), sous HUD (20/25).

### `src/systems/CollisionSystem.js`

Nouvelle méthode `checkPlayerBelt(player, asteroids, beltKillRadius, orbitAngle, sunX, sunY)` :

1. Si `!player.isAlive` → `false`.
2. **Vérification radiale O(1)** : si `dist(player, sun) >= beltKillRadius` → `true` (filet de sécurité).
3. **Cercle–cercle** par astéroïde : recalcule la position monde de chaque astéroïde depuis son angle orbital + `orbitAngle` global → collision si `dist <= PLAYER_RADIUS + BELT_ASTEROID_HITBOX_RADIUS`.

### `src/scenes/GameScene.js`

- **Import** : `AsteroidBelt` + `BELT_KILL_RADIUS`.
- **`create()`** : instanciation `this.asteroidBelt` après le joueur + `this._lastAstronautPlanetIdx = -1`.
- **`update()`** : `this.asteroidBelt.update(delta)` dans la boucle système solaire.
- **Collisions mortelles** : `checkPlayerBelt(...)` ajouté au bloc existant (planètes + Soleil).
- **`_spawnAstronaut()`** : boucle `do/while` excluant `_lastAstronautPlanetIdx` du tirage.

---

## Hypothèses et décisions

| # | Décision |
|---|----------|
| 1 | Rendu polygone irrégulier (choix utilisateur) |
| 2 | Depth 5 — devant tout sauf HUD (choix utilisateur : "effet de menace") |
| 3 | Pas de halo ni d'assombrissement d'approche (choix utilisateur : hors scope) |
| 4 | La vérification radiale couvre tous les cas limites (gap visuel entre astéroïdes) |

---

## Tests

Ce projet ne contient pas de suite de tests automatisés. La vérification se fait manuellement (cf. checklist ci-dessous).

**Build** : `npm run build` → exit 0, 18 modules transformés.

---

## Checklist de vérification manuelle

- [ ] `npm run dev` — le jeu démarre sans erreur console.
- [ ] La ceinture est visible dès que le joueur s'éloigne vers les bords de la map (anneau de polygones gris/brun en rotation).
- [ ] Les astéroïdes tournent sur eux-mêmes (sens et vitesses variés).
- [ ] La ceinture s'affiche **devant** la fusée du joueur (effet de menace visuelle).
- [ ] Approcher un astéroïde et le toucher → explosion joueur + transition `GameOverScene`.
- [ ] Passer intentionnellement hors du rayon 1110 px (via devtools ou en se laissant dériver) → mort également sans collision directe visible.
- [ ] Les astronautes ne spawnent plus deux fois d'affilée sur la même planète (vérifier sur ~10 collectes).
- [ ] Aucun astronaute ne spawn à l'extérieur ou dans la ceinture.
- [ ] Le son `crash` se déclenche bien lors du contact avec la ceinture.
- [ ] Le HUD (inventaire, livrés, perdus) reste visible par-dessus la ceinture.

---

## Limitations connues / suites possibles

| # | Élément |
|---|---------|
| 1 | Performances non mesurées en production : si framerate < 60 fps avec 240 astéroïdes, réduire `BELT_ASTEROID_COUNT` à 120 dans `constants.js`. |
| 2 | Open Questions #3/#4 (halo d'approche, assombrissement) restent non implémentées. |
| 3 | La caméra suit le joueur sans limites de bounds ; le joueur mourant avant d'atteindre la ceinture, la caméra ne "sort" jamais — pas de `setBounds` nécessaire. |

---

## Références

- `_project/features/asteroid-belt-boundary/feature-analysis.md`
- `_project/features/asteroid-belt-boundary/frontend-implementation-plan.md`
