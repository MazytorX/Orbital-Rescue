# Ceinture d'astéroïdes — Limite de zone

> Documentation fonctionnelle · Orbital Rescue · feature `asteroid-belt-boundary`
> Voir aussi : [Documentation technique](./implement.md)

---

## Vue d'ensemble

La ceinture d'astéroïdes forme un anneau circulaire autour du système solaire (Soleil–Mars). Elle remplit deux rôles :

1. **Limite visuelle** — un anneau dense de rochers en rotation lente indique clairement le bord de la zone jouable.
2. **Barrière mécanique** — tout contact avec un astéroïde tue le joueur instantanément (game over), comme une collision avec une planète.

Une **zone de kill invisible** (rayon `BELT_KILL_RADIUS = 1110 px`) agit en filet de sécurité : si le joueur parvient à se glisser entre deux astéroïdes, il est quand même tué dès qu'il dépasse ce rayon.

---

## Comportement en jeu

### Situation normale
Le joueur évolue dans la zone Soleil–Mars (rayon ≤ ~1000 px). La ceinture est visible à l'horizon, formant un cercle de rochers grisâtres qui tournent lentement dans le sens antihoraire.

### Approche de la ceinture
Les astéroïdes sont suffisamment denses pour être visuellement impraticables. Le joueur ne peut pas traverser sans toucher un astéroïde.

### Contact avec un astéroïde
→ Explosion + Game Over immédiat (même comportement qu'une collision planète).

### Passage entre deux astéroïdes (cas limite)
Si un léger gap visuel existe, la zone de kill radiale prend le relais : dès que le joueur dépasse 1110 px du centre, il est tué sans contact direct.

### Spawn des astronautes
Les astronautes n'apparaissent qu'en orbite autour des planètes (Mercure à Mars, toutes < 900 px du centre). Ils ne peuvent jamais spawn dans la ceinture ni au-delà.

---

## Dimensions de la ceinture

```
Centre                : position du Soleil (1500, 1500)
Rayon de kill (inner) : 1110 px   ← BELT_KILL_RADIUS
Rayon central         : 1150 px   ← BELT_RADIUS
Demi-largeur visuelle :   40 px   ← BELT_HALF_WIDTH
Mars orbit radius     :  900 px   (référence — bien en-deçà de la ceinture)
```

```
   Soleil
    [0px]
      │
      │  système solaire jouable
      │
   [900px]  ← orbite Mars
      │
   [1110px] ← zone de kill radiale (mur invisible)
   [1110–1190px] ← bande visuelle de la ceinture
      │
   [1500px] ← bord du monde
```

---

## Paramètres configurables

Toutes les constantes sont dans `src/config/constants.js` et modifiables sans toucher au code :

| Constante | Valeur | Rôle |
|-----------|--------|------|
| `BELT_RADIUS` | 1150 | Rayon central de l'anneau (px) |
| `BELT_HALF_WIDTH` | 40 | Demi-largeur visuelle (px) |
| `BELT_KILL_RADIUS` | 1110 | Rayon intérieur de la zone de kill (px) |
| `BELT_ASTEROID_COUNT` | 240 | Nombre d'astéroïdes |
| `BELT_ASTEROID_RADIUS_MIN` | 8 | Taille minimale d'affichage (px) |
| `BELT_ASTEROID_RADIUS_MAX` | 18 | Taille maximale d'affichage (px) |
| `BELT_ASTEROID_HITBOX_RADIUS` | 12 | Rayon de hitbox uniforme (px) |
| `BELT_ORBIT_SPEED` | 0.025 | Vitesse orbitale de la ceinture (rad/s) |

---

## Lancer et vérifier

```bash
npm run dev
```
→ http://localhost:5173/

### Checklist de vérification manuelle

- [ ] La ceinture d'astéroïdes est visible depuis la Terre (en s'éloignant)
- [ ] Les astéroïdes tournent lentement dans le sens antihoraire
- [ ] Chaque astéroïde tourne légèrement sur lui-même (rotation propre)
- [ ] Toucher un astéroïde → explosion + Game Over
- [ ] S'éloigner très vite vers la ceinture sans toucher d'astéroïde → Game Over quand même (zone radiale)
- [ ] Les astronautes ne spawnnent jamais dans la ceinture ou au-delà
- [ ] Deux astronautes consécutifs n'apparaissent jamais sur la même planète (fix bug spawn)
- [ ] Aucune erreur console JS

---

## Limitations connues

| Limitation | Note |
|------------|------|
| Pas d'effet visuel d'approche | Pas de halo, assombrissement ou indicateur de danger — hors scope v1 |
| Astéroïdes non destructibles | Hors scope — interaction uniquement létale |
| La ceinture est cosmétiquement entre Mars et une ceinture astronomique réaliste | Fiction narrative, pas contrainte de réalisme |
| Aucune interaction planètes/station avec la ceinture | Hors scope — seul le joueur est affecté |

---

## Liens

- [Documentation technique](./implement.md)
- [Feature analysis](./../../../_project/features/asteroid-belt-boundary/feature-analysis.md)
- [Plan d'implémentation](./../../../_project/features/asteroid-belt-boundary/frontend-implementation-plan.md)
- [Review 2026-04-28](./../../../_project/features/asteroid-belt-boundary/reviews/2026-04-28-asteroid-belt-boundary.md)
