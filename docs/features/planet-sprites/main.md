# Sprites des planètes

> Documentation fonctionnelle · Orbital Rescue · feature `planet-sprites`
> Voir aussi : [Documentation technique](./implement.md)

---

## Vue d'ensemble

Les planètes du système solaire (Soleil, Mercure, Vénus, Terre, Mars) s'affichent désormais avec des **sprites PNG photo-réalistes** fournis par l'utilisateur, en remplacement des cercles colorés générés procéduralement.

Ce changement est **purement visuel** : la physique, les orbites, les collisions et la gravité sont identiques à l'état précédent. Seule l'apparence des corps célestes change.

---

## Ce qui change en jeu

### Avant
Chaque planète était représentée par un cercle de couleur unie avec un petit point blanc indiquant la rotation propre.

### Après
Chaque planète affiche une texture PNG photo-réaliste dimensionnée précisément à la taille de sa hitbox. Le Soleil conserve son halo orange diffus derrière le sprite pour améliorer la lisibilité sur fond noir.

| Corps | Fichier sprite | Taille d'affichage |
|-------|---------------|-------------------|
| Soleil | `public/sprites/sun.png` | 200 × 200 px (`SUN_RADIUS * 2`) |
| Mercure | `public/sprites/mercury.png` | 40 × 40 px |
| Vénus | `public/sprites/venus.png` | 56 × 56 px |
| Terre | `public/sprites/earth.png` | 64 × 64 px |
| Mars | `public/sprites/mars.png` | 48 × 48 px |

> Les tailles d'affichage correspondent exactement à `config.radius * 2` — la hitbox de collision reste inchangée.

---

## Rotation propre

La rotation propre de chaque planète (visible sur les anciens cercles via l'indicateur blanc) reste active. Le sprite tourne avec le `Container` Phaser qui l'encapsule. Sur des sprites sphériques et symétriques, la rotation peut être peu perceptible visuellement — c'est une limitation connue, hors scope.

---

## Assets

Les sprites sont dans `public/sprites/` et servis statiquement par Vite :

```
public/
  sprites/
    sun.png
    mercury.png
    venus.png
    earth.png
    mars.png
```

Aucune configuration supplémentaire n'est requise.

---

## Lancer et vérifier

```bash
npm run dev
```
→ http://localhost:5173/

### Checklist de vérification manuelle

- [ ] Soleil : sprite `sun.png` affiché, halo orange diffus visible derrière
- [ ] Mercure : petit sprite grisâtre, orbite rapide (~16s/tour)
- [ ] Vénus : sprite orangé, tourne à l'envers (rotation rétrograde)
- [ ] Terre : sprite bleu-vert, rotation propre visible
- [ ] Mars : sprite rougeâtre, orbite lente (~119s/tour)
- [ ] Chaque planète tourne sur elle-même (le sprite suit le Container)
- [ ] Collision : la fusée explose au contact de n'importe quelle planète
- [ ] Gravité : attraction perceptible au passage près d'une planète
- [ ] Aucune erreur console (pas de texture manquante)
- [ ] Build prod : `npm run build` → exit 0

---

## Dépannage

| Symptôme | Cause probable | Solution |
|----------|---------------|----------|
| Planète invisible / rectangle violet | Texture non chargée | Vérifier que les PNG sont dans `public/sprites/` (pas `assets/sprites/`) |
| Planète visible mais pas de rotation | Aucun — la rotation du Container entraîne le sprite | Vérifier `spinSpeed` dans `constants.js` |
| Halo du Soleil absent | `this.add.circle()` appelé après `add.image()` | Vérifier l'ordre dans `GameScene.create()` : le cercle glow doit être créé **avant** l'image |
| Build Vite échoue | Import cassé | Vérifier qu'aucune référence à `SUN_COLOR` ou `config.color` ne subsiste |

---

## Limitations connues

| Limitation | Note |
|------------|------|
| Rotation propre peu visible sur sprites symétriques | La rotation est active mais imperceptible sur Mercure/Mars — hors scope |
| Pas d'animation de texture (scrolling de surface) | Hors scope explicite |
| Sprites figés à `radius * 2` — aspect aplati si PNG non carré | `setDisplaySize` force le carré ; les PNGs fournis sont sphériques, donc acceptable |

---

## Liens

- [Documentation technique](./implement.md)
- [Feature analysis](./../../../_project/features/planet-sprites/feature-analysis.md)
- [Plan d'implémentation](./../../../_project/features/planet-sprites/frontend-implementation-plan.md)
- [Review 2026-04-28](./../../../_project/features/planet-sprites/reviews/2026-04-28-planet-sprites.md)
