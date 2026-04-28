# Phase 1 — Système solaire animé

> Documentation opérationnelle · Solar System Game
> Voir aussi : [Implémentation technique](./implement.md)

---

## Vue d'ensemble

La Phase 1 donne vie à la `GameScene` : le système solaire est désormais entièrement animé. Le Soleil occupe le centre, les quatre planètes (Mercure, Vénus, Terre, Mars) orbitent autour de lui, et la station spatiale orbite autour de la Terre. Tout est représenté par des formes géométriques colorées.

Cette phase ne contient aucune logique de jeu — elle pose la fondation visuelle et les objets de référence (positions planètes, station) que les phases suivantes consommeront.

---

## Ce que le joueur voit

```
               · Mercure (gris)      ← orbite rapide ~16s
            ·  Vénus (beige)         ← orbite ~39s, rotation rétrograde
          ☀️  Terre (bleue) ✚        ← ✚ = station spatiale
                  Mars (rouge)       ← orbite lente ~119s

      Lignes d'orbite blanches fines pour chaque planète + station
      Indicateur blanc sur chaque planète (montre la rotation propre)
```

**Vitesses (jeu) :**

| Corps | Durée d'une orbite | Rotation propre |
|---|---|---|
| Mercure | ~16 s | très lente |
| Vénus | ~39 s | très lente, rétrograde |
| Terre | ~63 s | ~4 s / tour |
| Mars | ~119 s | ~4 s / tour |
| Station | ~12 s | — |

---

## Écran impacté : GameScene

Après clic sur "JOUER" depuis le menu, la `GameScene` affiche :

1. **Soleil** — cercle doré avec halo lumineux, fixe au centre du monde (1500, 1500)
2. **Lignes d'orbite** — cercles blancs fins pour chaque planète et pour la station
3. **Planètes** — cercles colorés en orbite continue, indicateur blanc de rotation
4. **Station** — croix blanche en orbite rapprochée autour de la Terre
5. **Caméra** — zoomée automatiquement pour que tout le système soit visible d'emblée, centrée sur le Soleil

---

## Configuration

Aucune variable d'environnement. Tous les paramètres visuels et cinématiques sont dans `src/config/constants.js`.

### Paramètres ajustables

| Constante | Valeur actuelle | Rôle |
|---|---|---|
| `SUN_RADIUS` | `100` | Rayon visuel du Soleil |
| `PLANETS.*.radius` | 20 / 28 / 32 / 24 | Rayon visuel de chaque planète |
| `PLANETS.*.orbitRadius` | 300 / 450 / 650 / 900 | Distance orbitale au Soleil (px) |
| `PLANETS.*.orbitSpeed` | 0.4 / 0.16 / 0.1 / 0.053 | Vitesse de révolution (rad/s) |
| `PLANETS.*.spinSpeed` | 0.05 / -0.02 / 1.5 / 1.4 | Vitesse rotation propre (rad/s, négatif = rétrograde) |
| `STATION_ORBIT_RADIUS` | `80` | Distance Terre–Station (px) |
| `STATION_ORBIT_SPEED` | `0.5` | Vitesse orbitale station (rad/s) |
| `ORBIT_LINE_WIDTH` | `1` | Épaisseur des lignes d'orbite |
| `ORBIT_LINE_ALPHA` | `0.6` | Opacité des lignes d'orbite (0–1) |

---

## Lancer et vérifier

```cmd
npm run dev    ← depuis cmd.exe
```
→ http://localhost:5173/ → clic "JOUER"

**Checklist visuelle :**
- [ ] Soleil doré au centre, halo visible
- [ ] 4 planètes de couleurs distinctes en orbite
- [ ] Lignes d'orbite blanches fines (planètes + station)
- [ ] Mercure nettement plus rapide que Mars
- [ ] Indicateur blanc tourne sur chaque planète
- [ ] Vénus : rotation propre en sens inverse des autres
- [ ] Croix blanche (station) suit la Terre en orbite rapprochée
- [ ] Tout le système visible sans scroll

---

## Critères d'acceptation — Phase 1

| Critère | Statut |
|---|---|
| GameScene affiche Soleil, 4 planètes et station | ✅ |
| Planètes orbitent en continu sans se figer | ✅ |
| Ratios de vitesse cohérents (Mercure > Terre > Mars) | ✅ |
| Rotation propre visuellement identifiable | ✅ |
| Station suit la Terre | ✅ |
| Caméra affiche tout le système | ✅ |
| Aucune erreur console | ✅ |

---

## Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| Système non centré | Ancienne version avec `setBounds` | Vérifier que `setBounds` est absent de `GameScene.create()` |
| Station immobile ou décalée | `this.earth` est `undefined` | Vérifier `PLANET_KEYS.indexOf('earth')` retourne `2` |
| Lignes d'orbite invisibles | `ORBIT_LINE_ALPHA` trop bas | Augmenter `ORBIT_LINE_ALPHA` dans `constants.js` |
| Planètes toutes immobiles | `update()` non appelé | Vérifier que `GameScene.update()` appelle `planet.update(delta)` |

---

## Limitations connues

- La caméra est fixe sur le Soleil — reconfigurée en Phase 2 pour suivre le joueur
- Le zoom est calculé à `create()` uniquement — pas de recalcul si la fenêtre est redimensionnée en cours de jeu (Phase 4)
- Pas d'assets graphiques — formes géométriques uniquement (intentionnel v1)
- `ASTRONAUT_ORBIT_SPEED = 0.012` dans `constants.js` est hors échelle avec les vitesses actuelles — sera corrigé en Phase 3

---

## Liens

- [Documentation technique](./implement.md)
- [Spec de phase](_project/phases/phase-1.md)
- [Résultats d'implémentation](_project/phases/phase-1.results.md)
- [Review](_project/phases/phase-1-review-2026-04-27b.md)
- [Phase 0](_project/../phase-0/main.md)
