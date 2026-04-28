import Phaser from 'phaser';
import {
  BELT_RADIUS,
  BELT_HALF_WIDTH,
  BELT_ASTEROID_COUNT,
  BELT_ASTEROID_RADIUS_MIN,
  BELT_ASTEROID_RADIUS_MAX,
  BELT_ORBIT_SPEED,
} from '../config/constants.js';

/**
 * Ceinture d'astéroïdes circulaire centrée sur le Soleil.
 *
 * Rendu via un seul Graphics batch (un seul objet Phaser) pour des raisons de
 * performance : pas de Container par astéroïde.
 * Chaque astéroïde est un polygone irrégulier dont les sommets sont pré-calculés
 * en espace local et transformés (rotation propre + translation orbitale) à chaque frame.
 */
export class AsteroidBelt extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene
   * @param {number}       sunX - position X du Soleil dans le monde (px)
   * @param {number}       sunY - position Y du Soleil dans le monde (px)
   */
  constructor(scene, sunX, sunY) {
    // Container positionné à l'origine monde ; les positions d'astéroïdes sont absolues.
    super(scene, 0, 0);

    this.sunX = sunX;
    this.sunY = sunY;
    this._orbitAngle = 0;

    // Unique objet Graphics — tous les astéroïdes sont dessinés dedans chaque frame.
    this._gfx = scene.add.graphics();
    this.add(this._gfx);

    this._asteroids = this._generateAsteroids();

    scene.add.existing(this);
    // Devant les planètes et le joueur (depth 0), sous le HUD (depth 20/25).
    this.setDepth(5);
  }

  /** Angle orbital global courant de la ceinture (rad). */
  get orbitAngle() { return this._orbitAngle; }

  /** Tableau des données brutes de chaque astéroïde (utilisé par CollisionSystem). */
  get asteroids() { return this._asteroids; }

  // ---------------------------------------------------------------------------
  // Boucle de mise à jour

  /**
   * @param {number} delta - temps écoulé depuis la dernière frame (ms)
   */
  update(delta) {
    const dt = delta / 1000;

    // Avancement de la révolution orbitale globale
    this._orbitAngle += BELT_ORBIT_SPEED * dt;

    this._gfx.clear();

    for (const asteroid of this._asteroids) {
      // Rotation propre de l'astéroïde
      asteroid.selfAngle += asteroid.selfSpeed * dt;

      // Position monde de l'astéroïde
      const worldAngle = asteroid.angle + this._orbitAngle;
      const wx = this.sunX + Math.cos(worldAngle) * asteroid.orbitRadius;
      const wy = this.sunY + Math.sin(worldAngle) * asteroid.orbitRadius;

      // Transformation des sommets locaux : rotation propre puis translation monde
      const cosSelf = Math.cos(asteroid.selfAngle);
      const sinSelf = Math.sin(asteroid.selfAngle);
      const points  = asteroid.vertices.map(v => ({
        x: wx + v.dx * cosSelf - v.dy * sinSelf,
        y: wy + v.dx * sinSelf + v.dy * cosSelf,
      }));

      this._gfx.fillStyle(asteroid.color, 1);
      this._gfx.fillPoints(points, true);
    }
  }

  // ---------------------------------------------------------------------------
  // Génération initiale

  /**
   * Génère les données de BELT_ASTEROID_COUNT astéroïdes répartis sur l'anneau.
   * @returns {Array}
   */
  _generateAsteroids() {
    const list = [];

    for (let i = 0; i < BELT_ASTEROID_COUNT; i++) {
      // Angle de base équidistribué + jitter pour éviter la régularité visuelle
      const baseAngle = (i / BELT_ASTEROID_COUNT) * Math.PI * 2;
      const jitter    = (Math.random() - 0.5) * (Math.PI * 2 / BELT_ASTEROID_COUNT) * 0.8;
      const angle     = baseAngle + jitter;

      // Rayon orbital légèrement varié dans la largeur de la bande
      const orbitRadius = BELT_RADIUS + (Math.random() - 0.5) * BELT_HALF_WIDTH * 1.6;

      // Taille d'affichage aléatoire dans la plage autorisée
      const displayRadius = BELT_ASTEROID_RADIUS_MIN +
        Math.random() * (BELT_ASTEROID_RADIUS_MAX - BELT_ASTEROID_RADIUS_MIN);

      // Rotation propre : sens et vitesse aléatoires (±0.3–1.2 rad/s)
      const selfSpeed = (0.3 + Math.random() * 0.9) * (Math.random() < 0.5 ? 1 : -1);

      // Couleur dans une palette de gris (0x888888 à 0xAAAAAA)
      const grayValue = 0x88 + Math.floor(Math.random() * 0x23);
      const color     = (grayValue << 16) | (grayValue << 8) | grayValue;

      // Sommets pré-calculés en espace local (polygone irrégulier 7–9 sommets)
      const vertexCount = 7 + Math.floor(Math.random() * 3);
      const vertices    = this._buildVertices(vertexCount, displayRadius);

      list.push({
        angle,
        orbitRadius,
        displayRadius,
        selfAngle: Math.random() * Math.PI * 2,
        selfSpeed,
        color,
        vertices,
      });
    }

    return list;
  }

  /**
   * Construit un polygone irrégulier en espace local.
   * Les sommets sont équidistribués angulairement avec un jitter en angle et en rayon.
   *
   * @param {number} n      - nombre de sommets (7–9)
   * @param {number} radius - rayon nominal (px)
   * @returns {{ dx: number, dy: number }[]}
   */
  _buildVertices(n, radius) {
    const vertices = [];
    for (let i = 0; i < n; i++) {
      const baseAngle = (i / n) * Math.PI * 2;
      // Jitter angulaire ±10 % de l'intervalle entre deux sommets
      const jitter = (Math.random() - 0.5) * (Math.PI * 2 / n) * 0.2;
      const a      = baseAngle + jitter;
      // Rayon local varié entre 65 % et 100 % du rayon nominal
      const r      = radius * (0.65 + Math.random() * 0.35);
      vertices.push({ dx: Math.cos(a) * r, dy: Math.sin(a) * r });
    }
    return vertices;
  }
}
