# Phase 3 — Gameplay astronautes

> Documentation opérationnelle · Solar System Game
> Voir aussi : [Implémentation technique](./implement.md)

---

## Vue d'ensemble

La Phase 3 ferme la boucle de jeu complète. Un astronaute (cercle vert) orbite autour d'une planète aléatoire ; le joueur doit l'approcher doucement pour le collecter, puis livrer sa cargaison à la station spatiale. Dix livraisons = victoire. Aller trop vite ou essayer de collecter avec l'inventaire plein détruit l'astronaute.

---

## Ce que le joueur voit et fait

### HUD permanent (3 compteurs)

```
[ À BORD  1 / 2 ]   [ PERDUS  3 ]   [ LIVRÉS  4 / 10 ]
  haut gauche          haut milieu       haut droite
```

- **À BORD** : astronautes actuellement dans la fusée (0–2)
- **PERDUS** : astronautes détruits accidentellement
- **LIVRÉS** : astronautes déposés à la station (objectif : 10)

### Astronaute

- Apparaît dès le début de la partie : petit cercle vert + halo, en orbite autour d'une planète aléatoire (Mercure, Vénus, Terre ou Mars)
- Tourne autour de sa planète à 0,4 rad/s (~15 s par tour) et **suit la planète dans son orbite solaire**
- Orbite à **90 px du centre de la planète hôte** (≥ 58 px au-dessus de la surface)

### Collecte — approche lente

Conditions requises pour collecter :
- Vitesse du joueur **≤ 150 px/s** (`SPEED_THRESHOLD`)
- Inventaire **< 2** (`INVENTORY_MAX`)

**Résultat :** `✓` vert qui monte depuis l'astronaute → inventaire +1 → nouvel astronaute spawn immédiatement sur une planète aléatoire.

### Collecte — approche trop rapide ou inventaire plein

Si l'une des conditions n'est pas remplie :

**Résultat :** giclée de particules rouges → astronaute perdu → compteur PERDUS +1 → nouvel astronaute spawn après ~380 ms.

### Livraison à la station

- S'approcher de la station spatiale avec au moins 1 astronaute à bord → livraison automatique au **premier contact**
- `✓` vert depuis la station → inventaire remis à 0 → LIVRÉS + n

> **Important :** rester sur place ne relance pas la livraison — il faut quitter la zone et revenir (détection front-edge).

### Victoire

10 astronautes livrés → écran **VICTOIRE !** avec bouton retour Menu.

### Mort

Toujours valable : toucher une planète ou le Soleil → explosion + tremblement de caméra → écran **GAME OVER** avec le score réel (`LIVRÉS X / 10`).

---

## Paramètres ajustables

Tous dans `src/config/constants.js` :

| Constante | Valeur | Rôle |
|---|---|---|
| `ASTRONAUT_ORBIT_RADIUS` | `90 px` | Distance de l'astronaute au centre de sa planète hôte |
| `ASTRONAUT_ORBIT_SPEED` | `0.4 rad/s` | Vitesse orbitale (~15 s/tour) |
| `ASTRONAUT_RADIUS` | `8 px` | Rayon visuel et hitbox de l'astronaute |
| `SPEED_THRESHOLD` | `150 px/s` | Vitesse max pour une collecte réussie |
| `INVENTORY_MAX` | `2` | Nombre max d'astronautes transportables simultanément |
| `VICTORY_TARGET` | `10` | Nombre de livraisons pour gagner |

---

## Lancer et vérifier

```cmd
npm run dev    ← depuis cmd.exe
```
→ http://localhost:5173/ → clic **JOUER**

**Checklist de jouabilité :**

- [ ] Un cercle vert orbite autour d'une planète dès le début de la partie
- [ ] L'astronaute suit sa planète dans son orbite solaire
- [ ] HUD visible : 3 compteurs (haut gauche / milieu / droite)
- [ ] S'approcher lentement → `✓` vert, inventaire +1, nouvel astronaute immédiat
- [ ] S'approcher vite → giclée rouge, PERDUS +1, nouvel astronaute après ~400 ms
- [ ] Avec inventaire = 2, approcher un 3ème → explosion rouge (pas de collecte)
- [ ] Toucher la station avec inventaire > 0 → `✓` vert, LIVRÉS +n, inventaire remis à 0
- [ ] Toucher la station avec inventaire = 0 → aucune action
- [ ] Quitter et retoucher la station → nouvelle livraison déclenchée
- [ ] 10 livraisons → VictoryScene ("VICTOIRE !")
- [ ] Crash sur planète/Soleil → GameOverScene avec score réel (ex : "Astronautes livrés : 3 / 10")
- [ ] REJOUER plusieurs fois → HUD se réinitialise correctement, pas d'erreur console

---

## Critères d'acceptation — Phase 3

| Critère | Statut |
|---|---|
| Astronaute vert visible en orbite au démarrage | ✅ |
| Astronaute suit sa planète hôte en mouvement | ✅ |
| Collecte lente → inventaire +1 + feedback ✓ vert | ✅ |
| Collecte rapide → astronaute détruit + feedback rouge | ✅ |
| Inventaire plein (2/2) → astronaute détruit si approché | ✅ |
| Livraison station → LIVRÉS +n + feedback ✓ vert | ✅ |
| Livraison station vide → aucune action | ✅ |
| 10 livraisons → VictoryScene | ✅ |
| GameOverScene affiche le vrai score de livraisons | ✅ |
| HUD 3 compteurs — mis à jour en temps réel | ✅ |
| HUD responsive (recentrage sur redimensionnement) | ✅ |

---

## Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| Astronaute invisible | Planète hôte hors champ caméra | Naviguer vers les planètes, l'astronaute orbite autour de l'une d'elles |
| Collecte impossible malgré faible vitesse | Hitboxes : distance < `PLAYER_RADIUS + ASTRONAUT_RADIUS` (18 px) | S'approcher davantage ; vérifier `SPEED_THRESHOLD = 150` |
| Livraison ne se déclenche pas | Contact station insuffisant | Zone = `PLAYER_RADIUS + STATION_RADIUS` = 24 px du centre station |
| Livraison se déclenche plusieurs fois d'affilée | Bug front-edge | Vérifier `this._touchingStation` initialisé à `false` dans `create()` |
| HUD s'empile au redimensionnement | Listener `resize` non nettoyé | Vérifier `events.once('shutdown', ...)` dans `create()` — corrigé en revue |
| Score Game Over = 0 malgré livraisons | `this.delivered` non initialisé | Vérifier `this.delivered = 0` dans `create()` |

---

## Limitations connues

- **Un seul astronaute à la fois** — par conception (INVENTORY_MAX peut être augmenté mais les spawns restent séquentiels)
- **Spawn sur même planète possible** — le tirage aléatoire peut choisir la même planète deux fois de suite (acceptable en v1)
- **Score `killed` non transmis à GameOverScene** — affiché uniquement dans le HUD en cours de partie
- **Pas de feedback sonore** — hors périmètre v1

---

## Liens

- [Documentation technique](./implement.md)
- [Spec de phase](_project/phases/phase-3.md)
- [Résultats d'implémentation](_project/phases/phase-3.results.md)
- [Review 1](_project/phases/phase-3-review-2026-04-27.md)
- [Review 2](_project/phases/phase-3-review-2026-04-27b.md)
- [Phase 2](../phase-2/main.md)
- [Phase 4](../phase-4/main.md)
