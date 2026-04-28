# Review — Phase 1 (correctifs visuels) — 27 avril 2026

**Type** : phase
**Contexte** : Review post-correctifs visuels (centrage, lignes d'orbite, tailles, vitesses)
**Statut après review** : ✅ Propre

---

## Scope & inputs lus

- `_project/phases/phase-1.md`
- `_project/phases/phase-1.results.md`
- `_project/phases/phase-1-review-2026-04-27.md` (review précédente)
- `src/scenes/GameScene.js`
- `src/config/constants.js`
- `src/objects/Planet.js` (inchangé)
- `src/objects/Station.js` (inchangé)

---

## Changements post-review précédente (scope de cette review)

| Fichier | Changement |
|---|---|
| `constants.js` | Rayons ×1.5–2×, orbitSpeeds ×40–100×, spinSpeeds ×500×, STATION_ORBIT_RADIUS 60→80 |
| `GameScene.js` | `setBounds` supprimé, orbite station dynamique (`stationOrbitGraphics`), alpha lignes 0.1→0.6 |

---

## Résumé

1 dedup corrigé (alpha de ligne dupliqué). 2 observations sans correction. Vite inchangé (aucune vérification de démarrage requise — seules des constantes et une valeur inline ont changé).

---

## Problèmes trouvés & corrigés

### [LOW — dedup] `lineStyle(1, 0xFFFFFF, 0.6)` dupliqué

**Fichiers :** `GameScene.js` — `create()` ligne 29 et `update()` ligne 62
**Problème :** La valeur `0.6` (alpha) et `1` (width) des lignes d'orbite étaient hardcodées à deux endroits. Changer l'une sans l'autre aurait créé une incohérence visuelle entre orbites planètes et orbite station.
**Correction :** Ajout de `ORBIT_LINE_WIDTH = 1` et `ORBIT_LINE_ALPHA = 0.6` dans `constants.js`, utilisés dans les deux usages.

---

## Observations sans correction

| # | Sévérité | Observation |
|---|---|---|
| R-01 | Info | `ASTRONAUT_ORBIT_SPEED = 0.012` dans `constants.js` est hors échelle avec les nouvelles vitesses (station à 0.5, planètes 0.053–0.4). À corriger en Phase 3 lors de l'implémentation de l'astronaute. |
| R-02 | Info | `SUN_RADIUS * 1.4` (halo) et `150` (marge caméra) dans `GameScene.create()` restent des magic numbers. Acceptable en Phase 1 — à extraire si les valeurs doivent être modifiées fréquemment. |

---

## Changements effectués

| Fichier | Action |
|---|---|
| `src/config/constants.js` | Ajout `ORBIT_LINE_WIDTH` et `ORBIT_LINE_ALPHA` |
| `src/scenes/GameScene.js` | Import des deux constantes, remplacement des deux `lineStyle` hardcodés |

---

## Vérification

### Manuelle
- [ ] `npm run dev` → clic "JOUER"
- [ ] Système solaire centré dans la fenêtre
- [ ] Lignes d'orbite blanches et visibles (planètes + station)
- [ ] Orbite de la station suit la Terre en temps réel
- [ ] Aucune régression visuelle (mêmes couleurs/tailles qu'avant la review)

---

## Références

- Review précédente : `_project/phases/phase-1-review-2026-04-27.md`
- Spec : `_project/phases/phase-1.md`
