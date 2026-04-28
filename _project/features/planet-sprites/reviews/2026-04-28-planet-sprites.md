# Review — Planet Sprites
**Date :** 2026-04-28
**Type :** fromscratch
**Reviewer :** agent

---

## Scope & inputs

| Artifact | Chemin |
|----------|--------|
| Description | `_project/features/planet-sprites/description.md` |
| Feature analysis | `_project/features/planet-sprites/feature-analysis.md` |
| Plan frontend | `_project/features/planet-sprites/frontend-implementation-plan.md` |
| Résultats | `_project/features/planet-sprites/implementation-results.md` |
| Code revu | `src/objects/Planet.js`, `src/scenes/GameScene.js`, `src/config/constants.js`, `public/sprites/*.png` |

---

## Résumé

L'implémentation est **conforme au plan** sur tous les points fonctionnels. Les 8 exigences de la feature analysis sont satisfaites. Un seul défaut mineur (import mort préexistant) a été corrigé. Le build Vite passe sans erreur.

---

## Vérification des exigences fonctionnelles

| ID | Exigence | Statut | Note |
|----|----------|--------|------|
| FR-1 | 5 `load.image()` dans `GameScene.preload()` | ✅ | `'sun'`, `'mercury'`, `'venus'`, `'earth'`, `'mars'` — chemins `sprites/*.png` |
| FR-2 | `scene.add.image(0, 0, config.spriteKey)` dans `Planet.js` | ✅ | Remplace `scene.add.circle()` |
| FR-3 | `setDisplaySize(radius*2, radius*2)` sur chaque sprite | ✅ | Hitbox = visuel quel que soit le format PNG natif |
| FR-4 | Indicateur de rotation supprimé | ✅ | Petit cercle blanc supprimé du constructeur |
| FR-5 | Soleil remplacé par `add.image('sun')` | ✅ | `setDisplaySize(SUN_RADIUS*2, SUN_RADIUS*2)` |
| FR-6 | Halo du Soleil conservé | ✅ | `add.circle(SUN_RADIUS*1.4, 0xFFD700, 0.15)` avant le sprite |
| FR-7 | Champ `spriteKey` dans chaque entrée de `PLANETS` | ✅ | `'mercury'`, `'venus'`, `'earth'`, `'mars'` |
| FR-8 | `config.radius` inchangé (hitbox/gravité intacts) | ✅ | CollisionSystem et GravitySystem non modifiés |

---

## Problèmes trouvés

### 🔴 HIGH — Aucun

### 🟡 MEDIUM — Aucun

### 🟢 LOW

| # | Fichier | Description | Statut |
|---|---------|-------------|--------|
| L1 | `src/scenes/GameScene.js` | `ASTRONAUT_COLOR` importé depuis `constants.js` mais jamais utilisé dans le fichier (l'astronaute le référence via son propre import dans `Astronaut.js`). Préexistant à la feature, détecté lors de la review. | **Corrigé** |

---

## Passe Dedup

| Zone inspectée | Résultat |
|----------------|----------|
| `this.load.image()` × 5 dans `preload()` | Acceptable — 5 assets distincts, pas de boucle pertinente sans refactoring excessif |
| `setDisplaySize(config.radius * 2, config.radius * 2)` — utilisé dans Planet.js et GameScene.js pour le Soleil | Deux contextes distincts (Container vs scène directe), pas d'abstraction justifiée |
| Couleur du halo Soleil `0xFFD700` inline dans GameScene.js | LOW — après suppression de `SUN_COLOR`, la couleur est hardcodée. Acceptable pour un seul usage |
| `PLANETS[key].spriteKey` — utilisé uniquement dans Planet.js | Couplage minimal et correct |

**Aucune extraction recommandée.**

---

## Build & qualité

| Outil | Résultat |
|-------|----------|
| `npm run build` (Vite) avant correction | ✅ exit 0, 18 modules, 0 erreur |
| `npm run build` (Vite) après correction L1 | ✅ exit 0, 18 modules, 0 erreur |
| ESLint | Non configuré dans le projet |

---

## Changements effectués par cette review

| Fichier | Modification |
|---------|--------------|
| `src/scenes/GameScene.js` | Suppression de l'import `ASTRONAUT_COLOR` (dead import — jamais utilisé dans GameScene) |

---

## Recommandations restantes (sans changement de code)

| # | Priorité | Recommandation |
|---|----------|----------------|
| R1 | LOW | La couleur du halo Soleil (`0xFFD700`) est inline. Si d'autres objets ont besoin de cette teinte, envisager une constante `SUN_GLOW_COLOR` dans `constants.js` |
| R2 | INFO | La rotation propre (`Container.rotation`) est peu visible sur les sprites sphériques et symétriques (ex : Mercure). Hors scope — à traiter si une animation de texture est ajoutée ultérieurement |
| R3 | INFO | Les sprites sont dans `public/sprites/` et servis par Vite directement. Si le projet passe à un bundler différent, s'assurer que le dossier statique est correctement configuré |

---

## Comment vérifier

```bash
npm run dev
```

| # | Test | Attendu |
|---|------|---------|
| 1 | Lancer le jeu | Aucune erreur console (pas de texture manquante) |
| 2 | Écran de jeu | Soleil : sprite `sun.png` avec halo orange diffus derrière |
| 3 | Mercure | Petit sprite grisâtre, orbite très rapide |
| 4 | Vénus | Sprite orangé, rotation rétrograde (sens antihoraire) |
| 5 | Terre | Sprite bleu-vert |
| 6 | Mars | Sprite rougeâtre, orbite lente |
| 7 | Rotation | Chaque planète tourne sur elle-même (sprite suit le Container) |
| 8 | Collision | La fusée meurt au contact de n'importe quelle planète |
| 9 | Gravité | Attraction perceptible au passage près d'une planète |
| 10 | Build prod | `npm run build` → exit 0 |
