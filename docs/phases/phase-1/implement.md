# Phase 1 — Documentation technique

> Voir aussi : [Documentation opérationnelle](./main.md)

---

## Périmètre

Création du système solaire animé. Aucune logique de jeu — uniquement des objets visuels animés et leur intégration dans la `GameScene`.

---

## Fichiers créés / modifiés

```
src/
├── objects/
│   ├── Planet.js       ← CRÉÉ  — planète orbitale avec rotation propre
│   └── Station.js      ← CRÉÉ  — station spatiale orbitant autour de la Terre
├── scenes/
│   └── GameScene.js    ← MODIFIÉ — squelette → implémentation complète
└── config/
    └── constants.js    ← MODIFIÉ — rayons/vitesses augmentés, ORBIT_LINE_* ajoutés
```

---

## Architecture

```
GameScene.create()
  ├── Soleil (Arc statique)
  ├── Orbites planètes (Graphics statique — dessiné une fois)
  ├── Planet × 4  (Container dynamique — mis à jour chaque frame)
  │     └── earth = planets[PLANET_KEYS.indexOf('earth')]
  ├── Station  (Container dynamique — mis à jour chaque frame)
  └── stationOrbitGraphics (Graphics dynamique — redessiné chaque frame)

GameScene.update(delta)
  ├── planet.update(delta)  × 4
  ├── station.update(delta)
  └── stationOrbitGraphics.clear() + strokeCircle(earth.x, earth.y, STATION_ORBIT_RADIUS)
```

### Pourquoi deux types de Graphics ?

| Élément | Statique / Dynamique | Raison |
|---|---|---|
| Orbites planètes | **Statique** | Le Soleil est fixe → les orbites ne bougent jamais |
| Orbite station | **Dynamique** | La Terre se déplace → le cercle doit suivre sa position |

---

## `Planet.js` — Classe détaillée

```js
class Planet extends Phaser.GameObjects.Container
```

### Constructeur

| Paramètre | Type | Rôle |
|---|---|---|
| `scene` | `Phaser.Scene` | Scène parente |
| `sunX`, `sunY` | `number` | Position du Soleil dans le monde |
| `config` | `object` | Entrée de `PLANETS` (radius, orbitRadius, orbitSpeed, spinSpeed, color, mass, name) |

- Angle orbital initial aléatoire (`Math.random() * Math.PI * 2`) → évite l'alignement au démarrage
- Deux enfants dans le Container : cercle principal (couleur planète) + indicateur blanc (petit cercle décalé)
- `scene.add.existing(this)` pour s'inscrire dans le display list

### `update(delta)`

```
orbitAngle += orbitSpeed * (delta / 1000)
x = sunX + cos(orbitAngle) * orbitRadius
y = sunY + sin(orbitAngle) * orbitRadius
rotation += spinSpeed * (delta / 1000)   ← fait tourner tout le Container
```

**Propriétés publiques exposées pour Phase 2 :**
- `x`, `y` — position monde courante (utilisée par GravitySystem, CollisionSystem)
- `config.radius` — rayon pour les collisions
- `config.mass` — masse pour l'intensité gravitationnelle

---

## `Station.js` — Classe détaillée

```js
class Station extends Phaser.GameObjects.Container
```

### Constructeur

| Paramètre | Type | Rôle |
|---|---|---|
| `scene` | `Phaser.Scene` | Scène parente |
| `earth` | `Planet` | Instance de la planète Terre |

- Angle orbital initial aléatoire
- Dessin par `Graphics` : deux `fillRect` formant une croix + cercle halo semi-transparent
- Référence `this.earth` stockée pour `update()`

### `update(delta)`

```
orbitAngle += STATION_ORBIT_SPEED * (delta / 1000)
x = earth.x + cos(orbitAngle) * STATION_ORBIT_RADIUS
y = earth.y + sin(orbitAngle) * STATION_ORBIT_RADIUS
```

**Propriétés publiques exposées pour Phase 3 :**
- `x`, `y` — position monde (utilisée par CollisionSystem pour la livraison astronaute)

---

## `GameScene.js` — Points clés

### Référence `this.earth`

```js
this.earth = this.planets[PLANET_KEYS.indexOf('earth')];
```

Indexation par clé dans `PLANET_KEYS` — robuste contre un changement du champ `name` dans `PLANETS`.

### Caméra

```js
const systemDiameter = (PLANETS.mars.orbitRadius + 150) * 2;
const zoom = Math.min(width / systemDiameter, height / systemDiameter);
this.cameras.main.setZoom(zoom);
this.cameras.main.centerOn(sunX, sunY);
```

`setBounds` est intentionnellement absent : avec `Scale.RESIZE`, le viewport zoomé peut dépasser les bounds du monde, ce qui empêche le centrage correct.

### Orbite station (Graphics dynamique)

Le `stationOrbitGraphics` est créé vide dans `create()` et redessiné chaque frame dans `update()` :

```js
this.stationOrbitGraphics.clear();
this.stationOrbitGraphics.lineStyle(ORBIT_LINE_WIDTH, 0xFFFFFF, ORBIT_LINE_ALPHA);
this.stationOrbitGraphics.strokeCircle(earth.x, earth.y, STATION_ORBIT_RADIUS);
```

Impact performance : négligeable (1 `clear()` + 1 `strokeCircle()` par frame, pour un seul cercle).

---

## Constantes modifiées

### Nouvelles constantes

| Constante | Valeur | Rôle |
|---|---|---|
| `ORBIT_LINE_WIDTH` | `1` | Épaisseur partagée des lignes d'orbite |
| `ORBIT_LINE_ALPHA` | `0.6` | Opacité partagée des lignes d'orbite |

### Valeurs mises à jour (visual tuning)

| Constante | Avant | Après | Raison |
|---|---|---|---|
| `SUN_RADIUS` | 80 | 100 | Plus visible |
| `PLANETS.earth.orbitSpeed` | 0.001 | 0.1 | ×100 — orbite en ~63s au lieu de ~104 min |
| `PLANETS.earth.spinSpeed` | 0.003 | 1.5 | Rotation visible (~4s/tour) |
| `STATION_ORBIT_SPEED` | 0.008 | 0.5 | Orbite rapide et visible (~12s/tour) |
| (tous les rayons) | 12–22 | 20–32 | +50–70% — meilleure lisibilité à l'écran |

---

## Interfaces publiques pour phases suivantes

| Objet | Propriété / méthode | Consommateur |
|---|---|---|
| `GameScene.planets` | Tableau de `Planet` (index = ordre `PLANET_KEYS`) | Phase 2 : `GravitySystem` |
| `GameScene.earth` | Instance `Planet` Terre | Phase 2 : spawn joueur ; Phase 3 : spawn astronaute |
| `GameScene.station` | Instance `Station` | Phase 3 : livraison astronaute |
| `Planet.x`, `Planet.y` | Position monde courante | Phase 2 : gravité, collision |
| `Planet.config.radius` | Rayon pour hitbox | Phase 2 : collision planète |
| `Planet.config.mass` | Masse gravitationnelle | Phase 2 : `GravitySystem` |
| `Station.x`, `Station.y` | Position monde courante | Phase 3 : collision livraison |

---

## Tests

Aucun test automatisé — Phase 1 est purement visuelle. Vérification manuelle suffisante (cf. `main.md`).

---

## Performance

- 4 Containers × 2 enfants chacun = 8 GameObjects dans le display list
- 1 Graphics `clear()`/`strokeCircle()` par frame → coût fixe très faible
- Pas de Physics Arcade en Phase 1 — activée en Phase 2

## Dette technique

| Item | Décision | Phase de résolution |
|---|---|---|
| Caméra fixe sur le Soleil | Intentionnel Phase 1 — reconfigurée pour suivre le joueur | Phase 2 |
| Zoom non recalculé au resize | Hors périmètre Phase 1 | Phase 4 |
| `ASTRONAUT_ORBIT_SPEED = 0.012` hors échelle | Non impacté en Phase 1 | Phase 3 |

---

## Liens

- [Documentation opérationnelle](./main.md)
- [Spec de phase](../../../_project/phases/phase-1.md)
- [Résultats](../../../_project/phases/phase-1.results.md)
- [Review](../../../_project/phases/phase-1-review-2026-04-27b.md)
