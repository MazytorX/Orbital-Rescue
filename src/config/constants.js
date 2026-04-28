// --- WORLD ---
export const WORLD_WIDTH  = 3000;
export const WORLD_HEIGHT = 3000;

// --- SOLEIL ---
export const SUN_RADIUS = 100;

// --- PLANÈTES ---
// orbitSpeed : rad/s — Terre = référence 0.1 rad/s (~63s par orbite à 60fps)
// spinSpeed  : rad/s — rotation propre visible à l'œil nu
export const PLANETS = {
  mercury: {
    name:        'Mercure',
    spriteKey:   'mercury',
    radius:      20,
    orbitRadius: 300,
    orbitSpeed:  0.4,    // ~4× Terre (~16s par orbite)
    spinSpeed:   0.04,   // très lente (−20 %)
    mass:        6,      // doublé pour gravité perceptible au passage
  },
  venus: {
    name:        'Vénus',
    spriteKey:   'venus',
    radius:      28,
    orbitRadius: 450,
    orbitSpeed:  0.16,   // ~1.6× Terre (~39s par orbite)
    spinSpeed:  -0.8,    // rétrograde visible (−20 %)
    mass:        12,     // doublé pour gravité perceptible au passage
  },
  earth: {
    name:        'Terre',
    spriteKey:   'earth',
    radius:      32,
    orbitRadius: 650,
    orbitSpeed:  0.1,    // référence (~63s par orbite)
    spinSpeed:   1.2,    // rotation visible (−20 %)
    mass:        8,      // inchangé — orbite du joueur déjà stable
  },
  mars: {
    name:        'Mars',
    spriteKey:   'mars',
    radius:      24,
    orbitRadius: 900,
    orbitSpeed:  0.053,  // ~0.53× Terre (~119s par orbite)
    spinSpeed:   1.12,   // ≈ Terre (−20 %)
    mass:        10,     // doublé pour gravité perceptible au passage
  },
};

// Ordre des planètes pour le spawn aléatoire (Soleil exclu)
export const PLANET_KEYS = ['mercury', 'venus', 'earth', 'mars'];

// --- STATION ---
export const STATION_ORBIT_RADIUS = 80;
export const STATION_ORBIT_SPEED  = 0.5;   // orbite rapide (~12s par tour)
export const STATION_RADIUS       = 14;
export const STATION_DISPLAY_SIZE = 38;    // taille d'affichage du sprite (px)
export const STATION_COLOR        = 0xFFFFFF;

// --- JOUEUR ---
export const PLAYER_THRUST         = 120;  // px/s²
export const PLAYER_ROTATION_SPEED = 2.5;  // rad/s
export const PLAYER_RADIUS         = 10;   // hitbox

// --- GRAVITÉ ---
// Augmenté à 10000 pour rendre la gravité planétaire plus perceptible lors des passages.
export const GRAVITY_CONSTANT = 10000;
// SUN_MASS réduit à 8 : les planètes sont sur rails (pas soumises à la physique),
// donc le Soleil exercerait une force de marée non compensée sur le joueur si trop élevé.
// À 8, la gravité solaire ≈ 1% de la gravité terrestre en orbite basse → orbite stable.
export const SUN_MASS         = 8;

// --- ASTRONAUTE ---
export const ASTRONAUT_ORBIT_RADIUS   = 90;   // distance à la planète hôte (px) — éloigné pour réduire le risque de crash
export const ASTRONAUT_ORBIT_SPEED    = 0.4;    // corrigé : 0.012 était hors échelle (~9 min/tour)
export const ASTRONAUT_RADIUS         = 8;
export const ASTRONAUT_DISPLAY_SIZE   = 22;   // taille d'affichage du sprite (px) — visible mais proportionné aux planètes
export const ASTRONAUT_SPIN_SPEED     = 1.2;  // rad/s — rotation sur lui-même
export const ASTRONAUT_COLOR          = 0x00FF88;
export const SPEED_THRESHOLD          = 150;  // px/s — seuil explosion

// --- GAMEPLAY ---
export const FUEL_MAX = 100;  // capacité totale de la barre

// --- DIFFICULTIES ---
export const DIFFICULTIES = {
  easy: {
    label:         'FACILE',
    inventoryMax:  4,
    victoryTarget: 4,
    fuelDrainRate: 1.5,
  },
  medium: {
    label:         'MOYEN',
    inventoryMax:  3,
    victoryTarget: 6,
    fuelDrainRate: 3,
  },
  hard: {
    label:         'DIFFICILE',
    inventoryMax:  2,
    victoryTarget: 10,
    fuelDrainRate: 5,
  },
};

export const DEFAULT_DIFFICULTY = 'medium';

// --- COULEURS UI ---
export const COLOR_BACKGROUND = '#000011';

// --- LIGNES D'ORBITE ---
export const ORBIT_LINE_WIDTH = 1;
export const ORBIT_LINE_ALPHA = 0.6;

// --- CEINTURE D'ASTÉROÏDES ---
export const BELT_RADIUS               = 1150;  // rayon central de la bande (px)
export const BELT_HALF_WIDTH           = 40;    // demi-largeur visuelle (px)
export const BELT_KILL_RADIUS          = 1110;  // rayon intérieur = zone de kill radiale (px)
export const BELT_ASTEROID_COUNT       = 240;   // nombre d'astéroïdes
export const BELT_ASTEROID_RADIUS_MIN  = 8;     // rayon d'affichage minimum (px)
export const BELT_ASTEROID_RADIUS_MAX  = 18;    // rayon d'affichage maximum (px)
export const BELT_ASTEROID_HITBOX_RADIUS = 12;  // rayon de hitbox uniforme (px)
export const BELT_ORBIT_SPEED          = 0.025; // vitesse orbitale (rad/s) — moitié de Mars
