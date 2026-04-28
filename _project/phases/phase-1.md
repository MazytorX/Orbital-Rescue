# Phase 1 — Système solaire animé

**Durée estimée** : ~1 jour
**Statut** : À démarrer
**Dépendances** : Phase 0 (projet Vite + Phaser fonctionnel, constants.js)
**Débloque** : Phase 2 (Joueur & physique — nécessite les objets Planet et Station comme références pour la gravité et les collisions)

---

## Objectif

Afficher dans la `GameScene` un système solaire entièrement animé : Soleil au centre, Mercure, Vénus, Terre et Mars en orbite, station spatiale en orbite autour de la Terre. Chaque planète tourne sur elle-même (rotation propre) et autour du Soleil (révolution orbitale) à des vitesses respectant les ratios réels. Tout est représenté par des formes géométriques colorées (cercles).

---

## Périmètre

### IN

- Soleil (cercle doré, `radius: 80`) au centre du monde (`WORLD_WIDTH/2`, `WORLD_HEIGHT/2`)
- 4 planètes (cercles colorés) en orbite elliptique circulaire autour du Soleil avec :
  - Révolution orbitale (`orbitSpeed`) respectant les ratios relatifs à la Terre
  - Rotation propre (`spinSpeed`) visible par un marqueur de repère
- Station spatiale (rectangle ou cercle blanc) en orbite autour de la Terre
- Caméra `GameScene` centrée sur le Soleil au démarrage, affichant tout le système
- `GameScene.create()` instancie et `update()` anime tous les objets
- Accès public aux instances planètes et station depuis `GameScene` (nécessaire pour la gravité en Phase 2)

### OUT

- Joueur / fusée — Phase 2
- Gravité, collisions — Phase 2
- Astronautes — Phase 3
- HUD, UI — Phase 4
- Assets graphiques (sprites) — Phase 4
- Étoiles en fond / starfield — Phase 4 (polish)

---

## Tâches

- [ ] **Créer `src/objects/Planet.js`** — classe `Planet` héritant de `Phaser.GameObjects.Container`
  - Constructeur : `(scene, config)` où `config` est une entrée de `PLANETS`
  - Dessin d'un cercle rempli (`Phaser.GameObjects.Arc` ou `Graphics`) à l'origine du container
  - Dessin d'un petit marqueur de repère (ligne ou point décalé) pour rendre la rotation propre visible
  - Propriétés : `orbitAngle` (angle orbital courant, initialisé aléatoirement), `config`
  - Méthode `update(delta)` :
    - Incrémenter `orbitAngle` de `config.orbitSpeed * delta / 1000`
    - Recalculer `x, y` = `sunX + cos(orbitAngle) * config.orbitRadius`, `sunY + sin(orbitAngle) * config.orbitRadius`
    - Incrémenter la rotation propre du container : `this.rotation += config.spinSpeed * delta / 1000`
  - Exposer `worldX` / `worldY` (ou `x`/`y` du container) pour la gravité en Phase 2

- [ ] **Créer `src/objects/Station.js`** — classe `Station` héritant de `Phaser.GameObjects.Container`
  - Constructeur : `(scene, earthPlanet)` — référence à l'instance Terre
  - Dessin d'un rectangle ou croix blanche représentant la station
  - Propriété `orbitAngle` (initialisé aléatoirement)
  - Méthode `update(delta)` :
    - Incrémenter `orbitAngle` de `STATION_ORBIT_SPEED * delta / 1000`
    - Position = `earth.x + cos(orbitAngle) * STATION_ORBIT_RADIUS`, `earth.y + sin(orbitAngle) * STATION_ORBIT_RADIUS`

- [ ] **Mettre à jour `src/scenes/GameScene.js`** — instancier et animer les objets
  - `create()` :
    - Définir les limites du monde : `this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)` (si Arcade Physics activée) ou juste note pour Phase 2
    - Dessiner le Soleil (cercle fixe au centre : `WORLD_WIDTH/2`, `WORLD_HEIGHT/2`)
    - Instancier les 4 planètes avec leurs configs depuis `PLANETS`
    - Instancier la Station en lui passant l'instance Terre
    - Configurer la caméra pour afficher tout le système (zoom adapté)
    - Stocker les instances : `this.planets`, `this.station`
  - `update(time, delta)` :
    - Appeler `planet.update(delta)` pour chaque planète
    - Appeler `this.station.update(delta)`

- [ ] **Configurer la caméra dans GameScene** :
  - Centrer sur le Soleil : `this.cameras.main.centerOn(WORLD_WIDTH/2, WORLD_HEIGHT/2)`
  - Zoom out pour voir tout le système — Mars est à `orbitRadius: 900` donc le rayon total est ~1000px. Calculer le zoom : `Math.min(screenW, screenH) / (900 * 2 + marge)`.
  - Ou fixer à `this.cameras.main.setZoom(0.5)` comme valeur de départ et affiner visuellement

- [ ] **Vérification visuelle** :
  - Mercure tourne ~4× plus vite que la Terre ✓
  - Vénus tourne ~1.6× plus vite que la Terre ✓
  - Mars tourne ~0.53× la vitesse de la Terre ✓
  - La rotation propre de la Terre est visible (marqueur qui tourne)
  - Vénus tourne à l'envers (spinSpeed négatif) ✓
  - La station suit la Terre en orbite ✓

---

## Constantes impliquées

| Constante | Valeur | Usage |
|---|---|---|
| `WORLD_WIDTH / WORLD_HEIGHT` | `3000 × 3000` | Position centrale du Soleil = (1500, 1500) |
| `SUN_RADIUS` | `80` | Rayon du cercle Soleil |
| `SUN_COLOR` | `0xFFD700` | Couleur jaune/or |
| `PLANETS.mercury.orbitRadius` | `300` | Distance Soleil-Mercure |
| `PLANETS.venus.orbitRadius` | `450` | Distance Soleil-Vénus |
| `PLANETS.earth.orbitRadius` | `650` | Distance Soleil-Terre |
| `PLANETS.mars.orbitRadius` | `900` | Distance Soleil-Mars (rayon max du système) |
| `STATION_ORBIT_RADIUS` | `60` | Distance Terre-Station |
| `STATION_ORBIT_SPEED` | `0.008` | Vitesse orbitale de la station |

---

## Critères de sortie de phase

- [ ] La `GameScene` affiche le Soleil, les 4 planètes et la station au lancement
- [ ] Les planètes orbitent autour du Soleil en continu sans se figer
- [ ] Les vitesses relatives sont cohérentes : Mercure plus rapide que la Terre, Mars plus lente
- [ ] La rotation propre d'au moins une planète est visuellement identifiable (marqueur)
- [ ] La station suit la Terre dans son orbite
- [ ] La caméra affiche tout le système visible sans scroll manuel
- [ ] Pas d'erreur console en dev

---

## Dépendances et impacts

### Prérequis (bloquants)

- Phase 0 terminée : `npm run dev` fonctionnel, `constants.js` disponible, `GameScene.js` existe
- `src/objects/` et `src/systems/` dossiers créés (✅ Phase 0)

### Débloque

- **Phase 2** — Joueur & physique :
  - `GravitySystem` a besoin de `scene.planets` (tableau d'instances `Planet`) pour calculer les vecteurs d'attraction
  - `CollisionSystem` a besoin de `planet.x`, `planet.y`, `planet.config.radius` pour les collisions
  - La caméra sera reconfigurée pour suivre le joueur (en remplacement du zoom fixe Phase 1)

---

## Références

- Analysis source : `_project/context/analysis.md` — section "Phase 1 — Système solaire animé"
- Initial context : `_project/context/initial.md`
- Constants : `src/config/constants.js`
- Phase précédente : `_project/phases/phase-0.md` + `phase-0.results.md`
