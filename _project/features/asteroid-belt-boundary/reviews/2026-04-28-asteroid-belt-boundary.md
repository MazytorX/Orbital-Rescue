# Review — Asteroid Belt Boundary
**Date :** 2026-04-28
**Type :** fromscratch
**Reviewer :** agent

---

## Scope & inputs

| Artifact | Chemin |
|----------|--------|
| Description | `_project/features/asteroid-belt-boundary/description.md` |
| Feature analysis | `_project/features/asteroid-belt-boundary/feature-analysis.md` |
| Plan frontend | `_project/features/asteroid-belt-boundary/frontend-implementation-plan.md` |
| Code revu | `src/objects/AsteroidBelt.js`, `src/systems/CollisionSystem.js`, `src/systems/GravitySystem.js`, `src/scenes/GameScene.js`, `src/config/constants.js` |

---

## Résumé

L'implémentation est **conforme au plan** sur tous les points fonctionnels. Les 8 exigences de la feature analysis sont satisfaites. Trois défauts mineurs ont été détectés et corrigés dans cette review (JSDoc dupliqué, deux constantes mortes).

---

## Vérification des exigences fonctionnelles

| ID | Exigence | Statut | Note |
|----|----------|--------|------|
| FR1 | Ceinture circulaire centrée sur le Soleil | ✅ | `AsteroidBelt(this, sunX, sunY)` |
| FR2 | Rotation orbitale dans le sens positif (anti-horaire) | ✅ | `_orbitAngle += BELT_ORBIT_SPEED * dt` |
| FR3 | Rotation propre par astéroïde (sens et vitesse aléatoires) | ✅ | `selfSpeed = ±0.3–1.2 rad/s` |
| FR4 | Densité visuelle jointive (240 astéroïdes) | ✅ | Jitter équidistribué, pas de gap traversable |
| FR5 | Collision cercle-cercle → `_killPlayer()` | ✅ | `checkPlayerBelt()` via `CollisionSystem` |
| FR6 | Kill zone radiale `dist >= BELT_KILL_RADIUS` | ✅ | Vérification O(1) prioritaire dans `checkPlayerBelt()` |
| FR7 | Aucun astronaute dans/hors ceinture | ✅ | Spawn planètes ≤ 900px < `BELT_KILL_RADIUS` (1110px) |
| FR8 | Fix bug spawn répété astronaute | ✅ | `_lastAstronautPlanetIdx` + boucle do-while |

---

## Problèmes trouvés

### 🔴 HIGH — Aucun

### 🟡 MEDIUM

| # | Fichier | Description | Statut |
|---|---------|-------------|--------|
| M1 | `src/systems/GravitySystem.js` | JSDoc dupliqué sur la méthode `apply()` : un premier bloc (lignes 10–15, incomplet) suivi d'un second bloc (lignes 16–20, correct) attaché à la même méthode. Le premier est un résidu d'édition, le second est la version définitive. | **Corrigé** |

### 🟢 LOW

| # | Fichier | Description | Statut |
|---|---------|-------------|--------|
| L1 | `src/config/constants.js` | `COLOR_HUD_TEXT = '#FFFFFF'` exporté mais jamais importé (GameScene utilise `'#FFFFFF'` inline). Dead export. | **Supprimé** |
| L2 | `src/config/constants.js` | `BELT_OUTER_RADIUS = 1190` exporté mais jamais importé ni utilisé dans aucun fichier source. | **Supprimé** |

---

## Passe Dedup

| Zone inspectée | Résultat |
|----------------|----------|
| `const dt = delta / 1000` — répété dans Planet, Station, Astronaut, AsteroidBelt, GravitySystem | Acceptable : conversion locale triviale, pas de valeur à centraliser |
| `Math.hypot` pour collisions — répété dans chaque méthode de CollisionSystem | Acceptable : chaque appel est contextuel, pas de logique commune à extraire |
| `if (!player.isAlive) return false` — garde identique dans 5 méthodes de CollisionSystem | Acceptable : guard clause standard, extraction prématurée |
| Constantes BELT_* — cohérentes entre constants.js, AsteroidBelt.js et CollisionSystem.js | OK |

**Aucune extraction recommandée** — le code est déjà bien découplé.

---

## Changements effectués par cette review

| Fichier | Modification |
|---------|--------------|
| `src/systems/GravitySystem.js` | Suppression du bloc JSDoc orphelin (lignes 10–15) — fusion en un seul JSDoc complet |
| `src/config/constants.js` | Suppression de `COLOR_HUD_TEXT` (dead export) |
| `src/config/constants.js` | Suppression de `BELT_OUTER_RADIUS` (dead export) |

---

## Recommandations restantes (sans changement de code)

| # | Priorité | Recommandation |
|---|----------|----------------|
| R1 | LOW | GameScene.js : la couleur HUD `'#FFFFFF'` est inline (x3). Envisager de la remplacer par `COLOR_BACKGROUND` → non, par `COLOR_HUD_TEXT`... mais puisque `COLOR_HUD_TEXT` vient d'être supprimé, considérer de réintroduire la constante si d'autres composants UI sont ajoutés dans le futur. |
| R2 | LOW | La ceinture est instanciée avec `setDepth(5)` dans son constructeur — cette valeur magique n'est pas dans `constants.js`. Pas critique mais à extraire si le système de depth devient complexe. |
| R3 | INFO | Open Questions #3 et #4 de l'analyse (halo d'approche, assombrissement de bord) restent hors scope et non implémentés — comportement attendu. |

---

## Comment vérifier

### Lancer le jeu
```bash
npm run dev
```

### Checklist manuelle

| # | Test | Attendu |
|---|------|---------|
| 1 | Lancer la partie | Ceinture d'astéroïdes visible à l'horizon, tournant lentement |
| 2 | S'approcher de la ceinture | Les astéroïdes bouchent visuellement le passage |
| 3 | Toucher un astéroïde | Explosion + Game Over |
| 4 | Passer entre deux astéroïdes (si gap) | Game Over immédiat (kill zone radiale) |
| 5 | Jouer normalement | Aucun effet de la ceinture tant qu'on reste < 1110px du Soleil |
| 6 | Vérifier le spawn des astronautes | Jamais deux fois d'affilée sur la même planète |
| 7 | Console browser | Aucune erreur JS |
