# Phase 2 — Joueur et physique

> Documentation opérationnelle · Solar System Game
> Voir aussi : [Implémentation technique](./implement.md)

---

## Vue d'ensemble

La Phase 2 rend le jeu jouable : une fusée contrôlée au clavier (ZQSD) apparaît en orbite basse autour de la Terre, est soumise à la gravité newtonienne de chaque corps céleste, et explose si elle touche une planète ou le Soleil.

C'est la première phase avec une vraie boucle de jeu : entrée clavier → physique → rendu → mort.

---

## Ce que le joueur voit et fait

```
 [ Z ] propulsion avant     [ S ] frein rétrograde
 [ Q ] rotation gauche      [ D ] rotation droite
```

**Au démarrage de la partie :**
- La fusée blanche (▲) apparaît en orbite basse autour de la Terre, à un angle aléatoire
- Elle hérite de la vitesse orbitale de la Terre — elle suit la Terre dans son orbite solaire
- Une flamme orange s'allume sous la fusée pendant le thrust (touche Z)

**Gravité :**
- Toutes les planètes et le Soleil exercent une attraction sur la fusée
- Sans les commandes, la fusée reste en orbite basse stable autour de la planète la plus proche
- Plus on s'éloigne d'une planète, plus la gravité des autres corps prend de l'importance

**Mort :**
- Toucher la surface d'une planète ou du Soleil → explosion visuelle + tremblement de caméra → Game Over 800 ms plus tard
- L'écran Game Over affiche le score (0 astronautes livrés en Phase 2) et propose Rejouer / Menu

---

## Écran impacté : GameScene

La `GameScene` hérite de la Phase 1 (système solaire animé) et ajoute :

1. **Joueur** — fusée triangulaire blanche, positionnée en orbite Terre au spawn
2. **Contrôles** — ZQSD reconnus via `this.keys`
3. **Physique** — gravité calculée chaque frame, appliquée à la vitesse du joueur
4. **Caméra** — passe du mode "vue système" (Phase 1) au mode "suit le joueur"
5. **Explosion** — effet visuel sur impact, tremblement de caméra

---

## Configuration

Aucune variable d'environnement. Tous les paramètres physiques sont dans `src/config/constants.js`.

### Paramètres ajustables — joueur

| Constante | Valeur | Rôle |
|---|---|---|
| `PLAYER_THRUST` | `120 px/s²` | Accélération de propulsion (Z ou S) |
| `PLAYER_ROTATION_SPEED` | `2.5 rad/s` | Vitesse de rotation (Q / D) |
| `PLAYER_RADIUS` | `10 px` | Rayon de la hitbox du joueur |

### Paramètres ajustables — gravité

| Constante | Valeur | Rôle |
|---|---|---|
| `GRAVITY_CONSTANT` | `10 000` | Coefficient G global (plus élevé = gravité plus forte) |
| `SUN_MASS` | `8` | Masse gravitationnelle du Soleil |
| `PLANETS.earth.mass` | `8` | Masse Terre — orbite stable sans commandes |
| `PLANETS.venus.mass` | `12` | Masse Vénus — attraction perceptible au passage |
| `PLANETS.mars.mass` | `10` | Masse Mars |
| `PLANETS.mercury.mass` | `6` | Masse Mercure |

> **Pourquoi SUN_MASS est-il faible (8) ?** Les planètes sont animées sur rails — elles ne répondent pas à la physique. Sans correction, le Soleil éjecterait le joueur de l'orbite planétaire. `SUN_MASS = 8` + une correction de marée (voir `implement.md`) maintiennent les orbites stables.

---

## Lancer et vérifier

```cmd
npm run dev    ← depuis cmd.exe
```
→ http://localhost:5173/ → clic "JOUER"

**Checklist de jouabilité :**
- [ ] Fusée blanche apparaît en orbite Terre (à ~72 px de son centre), angle aléatoire
- [ ] Q / D : la fusée tourne à gauche / droite
- [ ] Z : propulsion, flamme orange visible sous la fusée
- [ ] S : freinage (pas de flamme)
- [ ] Sans action ~15–30 s : la fusée reste proche de la Terre sans s'en éloigner significativement
- [ ] Piloter vers une planète et s'y écraser → explosion (flash + boule de feu + débris) + shake
- [ ] Foncer dans le Soleil → même résultat
- [ ] Écran Game Over avec "Astronautes livrés : 0 / 10" et boutons Rejouer / Menu
- [ ] Rejouer → nouvelle partie, nouveau spawn aléatoire

---

## Critères d'acceptation — Phase 2

| Critère | Statut |
|---|---|
| Fusée apparaît en orbite Terre au démarrage | ✅ |
| ZQSD contrôle rotation et thrust | ✅ |
| Flamme visible pendant le thrust avant (Z) | ✅ |
| Gravité des planètes et du Soleil s'applique | ✅ |
| Orbite basse autour de la Terre naturellement stable | ✅ |
| Collision planète → Game Over | ✅ |
| Collision Soleil → Game Over | ✅ |
| Explosion visuelle + caméra shake | ✅ |
| Caméra suit le joueur dans tout le système | ✅ |
| `player.velocity` et `player.inventory` exposés (pour Phase 3) | ✅ |

---

## Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| Fusée non visible au démarrage | `_spawnPlayer()` échoue si `this.earth` est `undefined` | Vérifier que `PLANET_KEYS.indexOf('earth')` retourne `2` |
| Fusée immédiatement éjectée | `GRAVITY_CONSTANT` ou `SUN_MASS` trop élevé | Réduire `SUN_MASS` ; vérifier la correction de marée dans `GameScene._applyTidalCorrection` |
| Contrôles ZQSD sans effet | Conflit de focus navigateur | Cliquer sur le canvas avant de jouer |
| Game Over immédiat au spawn | Spawn à l'intérieur d'une planète | `earth.config.radius + STATION_ORBIT_RADIUS * 0.5` doit être > `earth.config.radius` (toujours vrai) |
| Pas d'explosion visible | Zoom trop faible → débris trop petits | Vérifier `cameras.main.zoom` — valeur courante : 1.0 |
| Transition Game Over absente | `player.isAlive` jamais mis à false | Vérifier la garde dans `_killPlayer()` |

---

## Limitations connues

- **Zoom caméra fixe à 1.0** — peut être ajusté selon les retours de jouabilité ; candidat à une constante `CAMERA_ZOOM_GAMEPLAY`
- **Orbite long terme** — la correction de marée est une approximation ; sur plusieurs minutes sans input, une légère dérive peut apparaître (comportement acceptable)

> Astronautes, HUD et collision joueur/station : implémentés en [Phase 3](../phase-3/main.md).

---

## Liens

- [Documentation technique](./implement.md)
- [Spec de phase](../../../_project/phases/phase-2.md)
- [Résultats d'implémentation](../../../_project/phases/phase-2.results.md)
- [Review](../../../_project/phases/phase-2-review-2026-04-27.md)
- [Phase 1](../phase-1/main.md)
