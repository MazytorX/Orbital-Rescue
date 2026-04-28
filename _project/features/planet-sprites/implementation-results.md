# Implementation Results — Planet Sprites

## Résumé

Les planètes dessinées procéduralement (cercles Phaser colorés) ont été remplacées par des sprites PNG photo-réalistes. Le Soleil, Mercure, Vénus, la Terre et Mars s'affichent maintenant avec leurs textures réelles. La physique, les collisions, les orbites et la gravité sont intactes.

## Scope

Frontend uniquement (jeu Phaser, pas d'API serveur).

## Fichiers modifiés

| Fichier | Type | Description |
|---------|------|-------------|
| `public/sprites/sun.png` | **Déplacé** depuis `assets/sprites/` | Sprite du Soleil |
| `public/sprites/mercury.png` | **Déplacé** depuis `assets/sprites/` | Sprite de Mercure |
| `public/sprites/venus.png` | **Déplacé** depuis `assets/sprites/` | Sprite de Vénus |
| `public/sprites/earth.png` | **Déplacé** depuis `assets/sprites/` | Sprite de la Terre |
| `public/sprites/mars.png` | **Déplacé** depuis `assets/sprites/` | Sprite de Mars |
| `src/config/constants.js` | **Modifié** | `spriteKey` ajouté dans chaque planète ; `color` et `SUN_COLOR` supprimés |
| `src/objects/Planet.js` | **Modifié** | `scene.add.circle` → `scene.add.image().setDisplaySize()` ; indicateur de rotation supprimé |
| `src/scenes/GameScene.js` | **Modifié** | `preload()` : 5 `load.image` ajoutés ; `create()` : cercles du Soleil remplacés par `add.image` |

## Détail des changements

### `src/config/constants.js`
- Suppression de `export const SUN_COLOR = 0xFFD700`
- Suppression du champ `color` dans chaque entrée de `PLANETS`
- Ajout du champ `spriteKey` (`'mercury'`, `'venus'`, `'earth'`, `'mars'`) dans chaque entrée de `PLANETS`

### `src/objects/Planet.js`
- Suppression du cercle procédural (`scene.add.circle`) et de l'indicateur de rotation (petit cercle blanc)
- Ajout d'un `scene.add.image(0, 0, config.spriteKey).setDisplaySize(config.radius * 2, config.radius * 2)` comme corps visuel du Container
- Mise à jour du JSDoc (mention `color` supprimée, `spriteKey` ajouté)

### `src/scenes/GameScene.js`
- Suppression de l'import `SUN_COLOR`
- `preload()` : ajout de 5 `this.load.image()` pour sun, mercury, venus, earth, mars (chemin `sprites/*.png`)
- `create()` : remplacement des deux `this.add.circle(sunX, sunY, ...)` du Soleil par un halo glow (circle alpha 0.15, couleur inline `0xFFD700`) + `this.add.image(..., 'sun').setDisplaySize(SUN_RADIUS*2, SUN_RADIUS*2)`

## Assumptions & décisions

| Décision | Justification |
|----------|---------------|
| Sprites déplacés dans `public/sprites/` (pas `assets/sprites/`) | Vite sert uniquement `public/` en statique |
| `setDisplaySize(r*2, r*2)` appliqué à tous les sprites | Garantit l'alignement hitbox/visuel quel que soit le format natif du PNG |
| Halo orange du Soleil conservé | Lisibilité sur fond noir ; le cercle `add.circle` (alpha 0.15) est rendu avant l'image |
| `SUN_COLOR` et `color` supprimés de `constants.js` | Plus aucun code ne les référençait après le remplacement |

## Tests

Pas de suite de tests automatisés existante dans le projet. Vérification manuelle ci-dessous.

## Checklist de vérification manuelle

```
npm run dev
```

| # | Test | Attendu |
|---|------|---------|
| 1 | Lancer le jeu (`npm run dev`) | Aucune erreur console (pas de texture manquante) |
| 2 | Écran de jeu | Le Soleil affiche `sun.png` avec un halo orange diffus derrière |
| 3 | Mercure | Petit sprite photo-réaliste, orbite rapide (~16s/tour) |
| 4 | Vénus | Sprite orangé, tourne à l'envers (sens antihoraire) |
| 5 | Terre | Sprite bleu-vert, visible à l'œil — rotation visible |
| 6 | Mars | Sprite rougeâtre, orbite lente (~119s/tour) |
| 7 | Rotation propre | Chaque planète tourne sur elle-même (le sprite tourne avec le Container) |
| 8 | Collision | La fusée meurt en touchant n'importe quelle planète |
| 9 | Gravité | Le joueur est attiré par les planètes au passage |
| 10 | Station | La station spatiale (croix blanche) tourne autour de la Terre |

## Limitations connues / suites possibles

| Limitation | Note |
|------------|------|
| Rotation propre peu lisible sur sprites symétriques (Mercure, Mars) | Hors scope de cette feature |
| Pas d'animation de texture (scrolling de surface) | Hors scope explicite |
| Taille du Soleil : `SUN_RADIUS * 2 = 200px` — le sprite est étiré à cette taille | Acceptable ; peut être ajusté via `SUN_RADIUS` si besoin |

## Références

- [`_project/features/planet-sprites/feature-analysis.md`](./feature-analysis.md)
- [`_project/features/planet-sprites/frontend-implementation-plan.md`](./frontend-implementation-plan.md)
