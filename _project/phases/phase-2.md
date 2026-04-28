# Phase 2 — Joueur et physique

**Durée estimée** : ~1.5 jours
**Statut** : À démarrer
**Dépendances** : Phase 1 (GameScene avec `this.planets`, `this.earth`, `this.station`)
**Débloque** : Phase 3 (Gameplay astronautes — nécessite Player avec inventaire et CollisionSystem étendu)

---

## Objectif

Rendre le jeu jouable : une fusée contrôlable au clavier (ZQSD) apparaît en orbite autour de la Terre, est soumise à la gravité de tous les corps célestes, et meurt si elle touche une planète. L'écran Game Over avec score et boutons est déjà construit (Phase 0) — il faut le câbler.

---

## Périmètre

### IN

- Classe `Player` : fusée triangulaire, spawn en orbite Terre, vitesse initiale orbitale
- Contrôles ZQSD :
  - `Z` = propulsion avant (dans la direction de la fusée)
  - `S` = propulsion arrière (frein rétrograde)
  - `Q` = rotation gauche
  - `D` = rotation droite
- `GravitySystem` : attraction newtonienne vectorielle de chaque planète + Soleil vers le joueur, appliquée à sa vitesse chaque frame
- `CollisionSystem` : détection cercle–cercle joueur/planète → événement `player:dead`
- Transition `player:dead` → `GameOverScene` avec `{ delivered: 0 }` (Phase 3 mettra la vraie valeur)
- Caméra reconfigurée pour suivre le joueur (zoom adapté)
- Propriétés `player.velocity` et `player.inventory` exposées (pour Phase 3)

### OUT

- Astronautes (Phase 3)
- HUD inventaire / compteur (Phase 3)
- Collision joueur/station (Phase 3)
- Collision joueur/astronaute (Phase 3)

---

## Tâches

- [ ] **Créer `src/objects/Player.js`**
  - Classe héritant de `Phaser.GameObjects.Container`
  - Dessin : triangle blanc pointant vers le haut (représente la direction de thrust)
  - Spawn à `earth.x + cos(angle) * (earth.config.radius + STATION_ORBIT_RADIUS * 0.5)`, `earth.y + sin(angle) * ...` — légèrement plus loin que la surface
  - Vitesse initiale : vecteur tangentiel à l'orbite (~`earth.config.orbitSpeed * orbitRadius` en norme, perpendiculaire au rayon) pour simuler une orbite naturelle
  - Propriétés publiques : `velocity` (`{ x, y }` en px/s), `rotation` (angle de la fusée), `isAlive`
  - Propriété `inventory` (nombre d'astronautes à bord, initialisé à 0) — pour Phase 3

- [ ] **Créer `src/systems/GravitySystem.js`**
  - Fonction ou classe `applyGravity(player, bodies, delta)`
  - `bodies` = tableau d'objets `{ x, y, mass }` (planètes + Soleil)
  - Pour chaque corps : calculer le vecteur distance `(dx, dy)`, la distance `d`, l'accélération `a = GRAVITY_CONSTANT * mass / d²`
  - Appliquer : `velocity.x += a * (dx/d) * dt`, `velocity.y += a * (dy/d) * dt`
  - Éviter la singularité si `d < minDistance` (ex : `d = max(d, planet.radius + player.radius)`)
  - Le Soleil est inclus avec une `mass` élevée (ex : `50`) à définir dans `constants.js`

- [ ] **Créer `src/systems/CollisionSystem.js`**
  - Fonction `checkPlayerPlanetCollisions(player, planets)`
  - Collision cercle–cercle : `distance(player, planet) <= player.radius + planet.config.radius`
  - Si collision → retourner `true` (GameScene émet `player:dead`)
  - **Phase 3** : cette fonction sera étendue pour joueur/astronaute et joueur/station

- [ ] **Mettre à jour `src/scenes/GameScene.js`**
  - `create()` :
    - Instancier `Player` (référencé `this.player`)
    - Instancier `GravitySystem` et `CollisionSystem`
    - Ajouter les corps gravitationnels : planètes + Soleil (créer un objet `{ x: sunX, y: sunY, mass: SUN_MASS }`)
    - Configurer les touches ZQSD : `this.keys = this.input.keyboard.addKeys({ up: 'Z', down: 'S', left: 'Q', right: 'D' })`
    - Reconfigurer la caméra pour suivre le joueur : `this.cameras.main.startFollow(this.player, true, 0.1, 0.1)`
  - `update(time, delta)` :
    - Appliquer rotation si Q/D enfoncé
    - Appliquer thrust si Z/S enfoncé → incrémenter `player.velocity` dans la direction `player.rotation`
    - Appliquer `GravitySystem`
    - Déplacer le joueur : `player.x += player.velocity.x * dt`, `player.y += player.velocity.y * dt`
    - Vérifier collisions planètes → si collision : `player.isAlive = false`, `this.scene.start('GameOverScene', { delivered: 0 })`

- [ ] **Ajouter `SUN_MASS` dans `constants.js`**
  - Valeur suggérée : `50` (tunable — plus élevée = gravité solaire plus forte)

- [ ] **Vérification jouabilité**
  - La fusée ne tombe pas immédiatement vers une planète
  - Les contrôles sont réactifs
  - La gravité tire perceptiblement la fusée vers les planètes proches
  - Toucher une planète → Game Over s'affiche avec score 0

---

## Détail physique — Formules

### Thrust (propulsion)

```
direction = player.rotation - π/2   (le triangle pointe vers le haut, rotation 0 = droite en Phaser)
ax = cos(direction) * PLAYER_THRUST
ay = sin(direction) * PLAYER_THRUST
velocity.x += ax * dt     (si Z pressé)
velocity.y += ay * dt     (si Z pressé)
velocity.x -= ax * dt     (si S pressé — frein)
velocity.y -= ay * dt     (si S pressé — frein)
```

### Gravité

```
pour chaque corps (planète ou soleil) :
  dx = corps.x - player.x
  dy = corps.y - player.y
  d  = max(√(dx² + dy²), minDist)
  a  = GRAVITY_CONSTANT * corps.mass / d²
  velocity.x += a * (dx / d) * dt
  velocity.y += a * (dy / d) * dt
```

### Collision

```
dx = planet.x - player.x
dy = planet.y - player.y
distance = √(dx² + dy²)
collision = distance <= PLAYER_RADIUS + planet.config.radius
```

---

## Constantes impliquées

| Constante | Valeur | Usage |
|---|---|---|
| `PLAYER_THRUST` | `120 px/s²` | Accélération par frame au thrust |
| `PLAYER_ROTATION_SPEED` | `2.5 rad/s` | Vitesse de rotation Q/D |
| `PLAYER_RADIUS` | `10 px` | Hitbox du joueur |
| `GRAVITY_CONSTANT` | `8000` | Coefficient G (tunable) |
| `SUN_MASS` | `50` (à créer) | Masse gravitationnelle du Soleil |
| `PLANETS.*.mass` | 1–3 | Masse gravitationnelle de chaque planète |

---

## Critères de sortie de phase

- [ ] La fusée apparaît en orbite autour de la Terre au démarrage
- [ ] ZQSD contrôle la fusée (rotation Q/D, thrust Z/S) de manière réactive
- [ ] La fusée dérive sous l'effet de la gravité quand les touches ne sont pas pressées
- [ ] Toucher une planète → écran Game Over avec score 0, boutons Rejouer / Menu
- [ ] La caméra suit la fusée dans tout le système
- [ ] La fusée peut s'approcher du Soleil sans crash JavaScript (protection distance min)

---

## Dépendances et impacts

### Prérequis (bloquants)

- `GameScene.planets` — tableau `Planet[]` avec `x`, `y`, `config.radius`, `config.mass` ✅ Phase 1
- `GameScene.earth` — instance `Planet` Terre pour le spawn ✅ Phase 1
- `GameScene.station` — instance `Station` (inutilisée Phase 2, câblée Phase 3) ✅ Phase 1
- `GameOverScene` — layout complet avec `init(data)` ✅ Phase 0
- Constantes `PLAYER_*`, `GRAVITY_CONSTANT` ✅ Phase 0 (dans `constants.js`)

### Débloque

- **Phase 3** — Gameplay astronautes :
  - `player.velocity` : norme utilisée pour déterminer si la collecte explose l'astronaute
  - `player.inventory` : compteur d'astronautes à bord (initialisé ici à 0)
  - `player.isAlive` : empêche les collisions si le joueur est déjà mort
  - `CollisionSystem` : sera étendu pour joueur/astronaute et joueur/station

---

## Références

- Analysis source : `_project/context/analysis.md` — section "Phase 2 — Joueur et physique"
- Initial context : `_project/context/initial.md`
- Phase 1 doc technique : `docs/phases/phase-1/implement.md` (interfaces publiques)
- Constants : `src/config/constants.js`
