# Phase 0 — Setup projet

**Durée estimée** : ~0.5 jour
**Statut** : À démarrer
**Dépendances** : Aucune
**Débloque** : Phase 1 (Système solaire animé)

---

## Objectif

Avoir un environnement de développement fonctionnel avec Phaser 3 et Vite, la structure de dossiers complète, et les 4 scènes vides en place. À l'issue de cette phase, `npm run dev` doit lancer le jeu et afficher un canvas avec la MenuScene active.

---

## Périmètre

### IN

- Initialisation du projet Vite (vanilla JS)
- Installation de Phaser 3
- `index.html` avec canvas plein écran
- `src/main.js` : configuration `Phaser.Game` (résolution, responsive, liste des scènes)
- 4 scènes vides : `MenuScene`, `GameScene`, `GameOverScene`, `VictoryScene`
- `src/config/constants.js` : toutes les constantes du jeu (rayons, vitesses, seuils, couleurs)
- Vérification du lancement (`npm run dev` fonctionnel)

### OUT

- Aucun objet de jeu (planètes, joueur, astronaute…) — reporté Phase 1+
- Aucune logique gameplay
- Aucun asset graphique
- Aucun contenu dans les scènes (juste le squelette)

---

## Tâches

- [ ] **Init Vite** — Lancer `npm create vite@latest . -- --template vanilla` dans le dossier du projet, supprimer les fichiers de démo générés (`counter.js`, `style.css` inutile, etc.)
- [ ] **Installer Phaser 3** — `npm install phaser`
- [ ] **Créer `index.html`** — Canvas plein écran, pas de scrollbar, fond noir. Le `<div id="game">` sert de container Phaser.
- [ ] **Créer `src/main.js`** — Instancier `Phaser.Game` avec :
  - `type: Phaser.AUTO` (WebGL avec fallback Canvas)
  - `scale` : mode `FIT` ou `RESIZE` pour le responsive
  - `backgroundColor: '#000000'`
  - Liste des scènes : `[MenuScene, GameScene, GameOverScene, VictoryScene]`
  - Scène de démarrage : `MenuScene`
- [ ] **Créer `src/scenes/MenuScene.js`** — Classe vide héritant de `Phaser.Scene`, clé `'MenuScene'`
- [ ] **Créer `src/scenes/GameScene.js`** — Classe vide héritant de `Phaser.Scene`, clé `'GameScene'`
- [ ] **Créer `src/scenes/GameOverScene.js`** — Classe vide héritant de `Phaser.Scene`, clé `'GameOverScene'`
- [ ] **Créer `src/scenes/VictoryScene.js`** — Classe vide héritant de `Phaser.Scene`, clé `'VictoryScene'`
- [ ] **Créer `src/config/constants.js`** — Toutes les constantes de jeu (voir détail ci-dessous)
- [ ] **Créer les dossiers vides restants** — `src/objects/`, `src/systems/`, `src/ui/`, `assets/sprites/`, `assets/fonts/`
- [ ] **Vérifier** — `npm run dev` lance le jeu, canvas visible, pas d'erreur console

---

### Détail de `constants.js`

```js
// --- WORLD ---
export const WORLD_WIDTH  = 3000;  // largeur de la scène de jeu (px)
export const WORLD_HEIGHT = 3000;  // hauteur de la scène de jeu (px)

// --- SOLEIL ---
export const SUN_RADIUS = 80;
export const SUN_COLOR  = 0xFFD700;

// --- PLANÈTES (rayon visuel, rayon orbital, vitesse révolution, vitesse rotation propre) ---
// orbitSpeed en rad/s — ratios relatifs à la Terre (1.0)
// spinSpeed  en rad/s — ratios relatifs à la Terre
export const PLANETS = {
  mercury: {
    radius:      12,
    orbitRadius: 300,
    orbitSpeed:  0.004,   // ~4× Terre
    spinSpeed:   0.0002,  // très lente
    color:       0xAAAAAA,
    mass:        1,
  },
  venus: {
    radius:      20,
    orbitRadius: 450,
    orbitSpeed:  0.0016,  // ~1.6× Terre
    spinSpeed:  -0.0001,  // rétrograde
    color:       0xE8C46A,
    mass:        2,
  },
  earth: {
    radius:      22,
    orbitRadius: 650,
    orbitSpeed:  0.001,   // référence
    spinSpeed:   0.003,   // visible
    color:       0x4488FF,
    mass:        3,
  },
  mars: {
    radius:      16,
    orbitRadius: 900,
    orbitSpeed:  0.00053, // ~0.53× Terre
    spinSpeed:   0.0029,  // ≈ Terre
    color:       0xCC4422,
    mass:        2,
  },
};

// --- STATION ---
export const STATION_ORBIT_RADIUS = 60;   // distance à la Terre (px)
export const STATION_ORBIT_SPEED  = 0.008;
export const STATION_RADIUS       = 10;
export const STATION_COLOR        = 0xFFFFFF;

// --- JOUEUR ---
export const PLAYER_THRUST         = 120;  // px/s²
export const PLAYER_ROTATION_SPEED = 2.5;  // rad/s
export const PLAYER_RADIUS         = 10;   // hitbox

// --- GRAVITÉ ---
export const GRAVITY_CONSTANT = 8000; // G * masse_soleil (tunable)

// --- ASTRONAUTE ---
export const ASTRONAUT_ORBIT_RADIUS  = 50;   // distance à la planète hôte (px)
export const ASTRONAUT_ORBIT_SPEED   = 0.012;
export const ASTRONAUT_RADIUS        = 8;    // hitbox
export const ASTRONAUT_COLOR         = 0x00FF88;
export const SPEED_THRESHOLD         = 150;  // px/s — seuil explosion

// --- GAMEPLAY ---
export const INVENTORY_MAX    = 2;
export const VICTORY_TARGET   = 10;

// --- COULEURS UI ---
export const COLOR_HUD_TEXT   = '#FFFFFF';
export const COLOR_BACKGROUND = '#000011';
```

---

## Critères de sortie de phase

- [ ] `npm run dev` se lance sans erreur
- [ ] Le canvas s'affiche plein écran dans le navigateur, fond noir
- [ ] La `MenuScene` est la scène active (visible dans la console Phaser ou vérifiable via `game.scene`)
- [ ] Les 4 scènes sont enregistrées dans la config Phaser sans erreur
- [ ] `constants.js` existe et exporte toutes les constantes listées
- [ ] La structure de dossiers complète (`src/scenes/`, `src/objects/`, `src/systems/`, `src/ui/`, `src/config/`, `assets/`) est en place

---

## Dépendances et impacts

### Prérequis (bloquants)

- Node.js installé (version ≥ 18 recommandée)
- npm disponible

### Débloque

- **Phase 1** — Système solaire animé : nécessite le projet Vite + Phaser fonctionnel et les constantes de planètes

---

## Références

- Analysis source : `_project/context/analysis.md` — section "Phase 0 — Setup projet"
- Initial context : `_project/context/initial.md`
- Documentation Phaser 3 : https://newdocs.phaser.io/docs/3.87.0
- Vite : https://vitejs.dev/guide/
