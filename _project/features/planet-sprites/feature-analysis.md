# Feature Analysis — Planet Sprites

## Overview

**Ce que fait la feature :** remplacer les planètes dessinées procéduralement (cercles Phaser + indicateur blanc) par des sprites PNG photo-réalistes fournis par l'utilisateur.

**Pourquoi elle existe :** améliorer l'aspect visuel du jeu sans toucher à la physique, aux orbites ni aux collisions.

**Qui l'utilise :** le joueur — impact purement visuel.

---

## User Flows

### Happy path
1. Le joueur lance la partie.
2. Le Soleil, Mercure, Vénus, la Terre et Mars s'affichent avec leurs sprites PNG.
3. Chaque planète tourne sur elle-même (rotation du Container Phaser → le sprite tourne avec).
4. Les collisions, la gravité et les orbites fonctionnent exactement comme avant.

### Variants
- Aucune variant fonctionnelle : c'est un changement purement visuel.

---

## Functional Requirements

| # | Exigence |
|---|----------|
| FR-1 | Charger les 5 sprites PNG via `this.load.image()` dans `GameScene.preload()` |
| FR-2 | Remplacer le `scene.add.circle()` du corps de chaque planète (dans `Planet.js`) par un `scene.add.image()` avec le sprite correspondant |
| FR-3 | Dimensionner chaque sprite avec `setDisplaySize(diameter, diameter)` pour que sa taille visuelle corresponde exactement à `config.radius * 2` |
| FR-4 | Supprimer l'indicateur de rotation (petit cercle blanc décalé) — la rotation du sprite le rend inutile |
| FR-5 | Remplacer le Soleil (`this.add.circle` dans `GameScene.create()`) par `this.add.image()` avec `sun.png` |
| FR-6 | Conserver le halo semi-transparent du Soleil (deuxième cercle, alpha 0.15) pour l'effet glow |
| FR-7 | Ajouter une clé `spriteKey` dans chaque entrée de `PLANETS` (constants.js) pour découpler la config du nom de fichier |
| FR-8 | Ne pas modifier `config.radius` — utilisé par le CollisionSystem et le GravitySystem comme hitbox |

---

## API Contracts / Data Flow

Cette feature ne touche pas d'API. Flux de données modifié :

```
constants.js  ──► PLANETS[key].spriteKey  ──►  Planet.js constructor
                                                └─ scene.add.image(0, 0, spriteKey)
                                                   .setDisplaySize(r*2, r*2)

GameScene.preload()
  └─ this.load.image('sun',     'sprites/sun.png')
  └─ this.load.image('mercury', 'sprites/mercury.png')
  └─ this.load.image('venus',   'sprites/venus.png')
  └─ this.load.image('earth',   'sprites/earth.png')
  └─ this.load.image('mars',    'sprites/mars.png')

GameScene.create()
  └─ this.add.image(sunX, sunY, 'sun').setDisplaySize(SUN_RADIUS*2, SUN_RADIUS*2)
```

---

## Data Model

Modification de `PLANETS` dans `constants.js` — ajout du champ `spriteKey` :

```js
mercury: {
  name:        'Mercure',
  spriteKey:   'mercury',   // ← NOUVEAU
  radius:      20,
  ...
}
```

Même pattern pour `venus`, `earth`, `mars`.

Le Soleil n'est pas dans `PLANETS` — sa clé est `'sun'`, codée en dur dans `GameScene`.

---

## Business Rules & Validations

- **La hitbox ne change pas :** `config.radius` reste la seule source de vérité pour les collisions (CollisionSystem) et la gravité. Le sprite est purement cosmétique.
- **Cohérence du Container :** le sprite PNG est ajouté en tant qu'enfant du `Phaser.GameObjects.Container` existant. La rotation du Container tourne le sprite → la rotation propre reste fonctionnelle.
- **Taille d'affichage :** `setDisplaySize(config.radius * 2, config.radius * 2)` garantit que le visuel correspond exactement à la hitbox, quel que soit le format natif du PNG.
- **Transparence PNG :** les sprites ont un fond transparent → pas de rectangle noir visible.

---

## Non-Functional Requirements

| Catégorie | Exigence |
|-----------|----------|
| Performance | Les 5 textures sont chargées une seule fois dans `preload()` et réutilisées → pas d'impact sur les framerate. |
| Mémoire | 5 PNG (~28–33 Ko chacun) → ~160 Ko au total, négligeable. |
| Lisibilité | Supprimer le champ `color` de `PLANETS` si et seulement si aucun autre code ne s'en sert (vérifier avant). |

---

## Codebase Conventions to Follow

| Convention | Source observée |
|------------|-----------------|
| Les objets visuels utilisent `Phaser.GameObjects.Container` comme classe de base | `Planet.js`, `Player.js`, `Station.js` |
| Les enfants graphiques sont créés via `scene.add.*()` puis ajoutés au Container avec `this.add()` | `Planet.js` ligne 28–33 |
| `scene.add.existing(this)` est appelé à la fin du constructeur | `Planet.js`, `Player.js` |
| Les constantes de config sont dans `src/config/constants.js`, exportées individuellement | `constants.js` |
| Les assets audio sont chargés dans `GameScene.preload()` — même endroit pour les images | `GameScene.js` ligne 37–44 |
| Les chemins d'assets sont relatifs au dossier `public/` (Vite) | `vite.config.js` + usage audio `'sounds/...'` |
| Aucun sprite chargé actuellement → pas de `this.load.atlas()` ou spritesheets à imiter | `GameScene.preload()` |

---

## Assets & Chemins

Les sprites ont été copiés dans :

| Fichier | Clé Phaser | Planète |
|---------|-----------|---------|
| `assets/sprites/sun.png` | `'sun'` | Soleil |
| `assets/sprites/mercury.png` | `'mercury'` | Mercure |
| `assets/sprites/venus.png` | `'venus'` | Vénus |
| `assets/sprites/earth.png` | `'earth'` | Terre |
| `assets/sprites/mars.png` | `'mars'` | Mars |

> **Attention Vite :** le dossier servi statiquement est `public/`. Les assets doivent donc être dans `public/sprites/` **ou** la config Vite doit exposer `assets/`. À vérifier avant l'implémentation (voir Open Questions #1).

---

## Out of Scope

- Modification des paramètres orbitaux ou de gravité
- Animations de texture (scrolling pour simuler la rotation de surface)
- Ajout d'effets visuels supplémentaires (atmosphères, anneaux, lens flare)
- Remplacement des autres objets visuels (fusée, astronautes, station, astéroïdes)
- Optimisation via atlas de sprites

---

## Open Questions & Assumptions

| # | Question / Hypothèse |
|---|----------------------|
| OQ-1 | ~~**Chemin Vite :**~~ **Résolu.** Vite sert uniquement `public/` à la racine. Les sons sont dans `public/sounds/` → les sprites doivent être déplacés de `assets/sprites/` vers `public/sprites/` lors de l'implémentation. |
| OQ-2 | Le champ `color` dans `PLANETS` n'est plus utilisé après ce remplacement. Faut-il le retirer de `constants.js` pour garder le code propre, ou le conserver pour documenter la couleur d'origine ? |
| OQ-3 | Le halo du Soleil (cercle semi-transparent) est-il à conserver ou à supprimer maintenant que le sprite sun.png est photo-réaliste ? |
| OQ-4 | Le sprite `sun.png` fourni semble être sur fond sombre/transparent — vérifier que l'effet glow (halo) derrière lui reste cohérent visuellement. |
| OQ-5 | Les sprites sont des PNGs carrés mais leur taille native est inconnue sans inspection. `setDisplaySize()` les étire à la taille voulue — si les sprites ne sont pas carrés, il faudra `setDisplaySize` avec les deux dimensions égales (légère déformation acceptable). |
