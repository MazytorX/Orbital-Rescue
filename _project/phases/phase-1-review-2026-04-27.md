# Review — Phase 1 — 27 avril 2026

**Type** : phase
**Statut après review** : ✅ Propre

---

## Scope & inputs lus

- `_project/phases/phase-1.md`
- `_project/phases/phase-1.results.md`
- `src/objects/Planet.js`
- `src/objects/Station.js`
- `src/scenes/GameScene.js`
- `src/config/constants.js`
- `_project/phases/phase-0-review-2026-04-27.md` (alignement conventions)

---

## Résumé

2 problèmes identifiés et corrigés (1 medium, 1 low). Aucune duplication. Vite démarre sans erreur avant et après les corrections. Comportement visuel identique — seule la robustesse du lookup `this.earth` change.

---

## Problèmes trouvés & corrigés

### [MEDIUM] `this.earth` trouvée par `p.config.name === 'Terre'`

**Fichier :** `src/scenes/GameScene.js`

**Problème :** La recherche de la Terre par comparaison de chaîne (`'Terre'`) est fragile :
- Si `PLANETS.earth.name` est modifié dans `constants.js`, `find()` retourne `undefined` silencieusement.
- `new Station(this, undefined)` plante immédiatement avec une erreur non évidente.

**Correction :** Indexation par clé via `PLANET_KEYS` :
```js
this.earth = this.planets[PLANET_KEYS.indexOf('earth')];
```
Robuste par construction : `PLANET_KEYS` est le tableau de référence, `'earth'` est la clé du dictionnaire `PLANETS`.

---

### [LOW] Planètes créées via `Object.entries(PLANETS)` au lieu de `PLANET_KEYS`

**Fichier :** `src/scenes/GameScene.js`

**Problème :** `Object.entries(PLANETS)` ne garantit pas l'ordre d'itération de manière explicite dans le code (bien que les moteurs JS modernes le respectent pour les clés non-entières). La constante `PLANET_KEYS = ['mercury', 'venus', 'earth', 'mars']` existe précisément pour fixer cet ordre — elle n'était pas utilisée.

**Correction :**
```js
this.planets = PLANET_KEYS.map(key => new Planet(this, sunX, sunY, PLANETS[key]));
```
`PLANET_KEYS` est maintenant importé dans `GameScene.js`.

---

## Dedup pass — Aucune duplication détectée

| Zone analysée | Résultat |
|---|---|
| `Planet.update()` vs `Station.update()` | Logique différente (orbite soleil vs orbite planète), pas de factorisation pertinente |
| Constructeurs `Planet` / `Station` | Patterns distincts, pas de duplication |
| `GameScene.create()` | Monolithique mais justifié pour une scène de jeu |

---

## Changements effectués

| Fichier | Action |
|---|---|
| `src/scenes/GameScene.js` | Import de `PLANET_KEYS` ajouté, `Object.entries` → `PLANET_KEYS.map`, lookup `this.earth` par index |

Fichiers **non modifiés** : `src/objects/Planet.js`, `src/objects/Station.js`, `src/config/constants.js`.

---

## Recommandations restantes (sans changement de code)

| # | Priorité | Recommandation |
|---|---|---|
| R-01 | Low | `Planet` n'a pas de méthode `destroy()` explicite. Phaser nettoie automatiquement les containers en `scene.shutdown`, mais si des scènes sont redémarrées fréquemment, un `preDestroy()` explicite éviterait des fuites mémoire sur des `Graphics` imbriqués |
| R-02 | Low | Le zoom de la caméra est calculé une seule fois dans `create()` — connu et documenté dans les résultats. À recalculer en Phase 2/4 via `this.scale.on('resize', ...)` |
| R-03 | Info | `Planet.js` importe `Phaser` uniquement pour `extends Phaser.GameObjects.Container`. C'est correct et intentionnel — pas un dead import |

---

## Vérification

### Automatique
Pas de tests automatisés (Phase 1 purement visuelle). Vite démarre sans erreur : ✅

### Manuelle (checklist)
- [ ] `npm run dev` → clic "JOUER"
- [ ] Soleil doré visible au centre
- [ ] 4 planètes de couleurs distinctes (gris, beige, bleu, rouge)
- [ ] Les planètes orbitent — Mercure nettement plus rapide que Mars
- [ ] L'indicateur blanc tourne sur chaque planète (rotation propre)
- [ ] Vénus : l'indicateur tourne dans le sens inverse des autres
- [ ] Croix blanche (station) suit la planète bleue (Terre) en orbite rapprochée
- [ ] Tout le système est visible sans scroll
- [ ] Pas d'erreur dans la console du navigateur

---

## Références

- Spec : `_project/phases/phase-1.md`
- Résultats : `_project/phases/phase-1.results.md`
- Review Phase 0 : `_project/phases/phase-0-review-2026-04-27.md`
