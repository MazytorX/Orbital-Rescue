import Phaser from 'phaser';
import {
  ASTRONAUT_ORBIT_RADIUS,
  ASTRONAUT_ORBIT_SPEED,
  ASTRONAUT_RADIUS,
  ASTRONAUT_DISPLAY_SIZE,
  ASTRONAUT_SPIN_SPEED,
  ASTRONAUT_COLOR,
} from '../config/constants.js';

/**
 * Astronaute en orbite autour d'une planète hôte.
 * Représenté par son sprite pixel art avec rotation continue sur lui-même.
 */
export class Astronaut extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene
   * @param {Planet}       planet  - planète hôte (doit exposer .x et .y)
   */
  constructor(scene, planet) {
    const startAngle = Math.random() * Math.PI * 2;
    const startX     = planet.x + Math.cos(startAngle) * ASTRONAUT_ORBIT_RADIUS;
    const startY     = planet.y + Math.sin(startAngle) * ASTRONAUT_ORBIT_RADIUS;

    super(scene, startX, startY);

    this.planet     = planet;
    this.orbitAngle = startAngle;
    this.isActive   = true;

    // Halo de lisibilité
    const halo = scene.add.circle(0, 0, ASTRONAUT_DISPLAY_SIZE * 1.4, ASTRONAUT_COLOR, 0.12);
    this.add(halo);

    // Sprite pixel art
    this._sprite = scene.add.image(0, 0, 'astronaut')
      .setDisplaySize(ASTRONAUT_DISPLAY_SIZE, ASTRONAUT_DISPLAY_SIZE);
    this.add(this._sprite);

    scene.add.existing(this);
  }

  /**
   * Met à jour la position orbitale et la rotation du sprite.
   * @param {number} delta - temps en millisecondes depuis la dernière frame
   */
  update(delta) {
    const dt = delta / 1000;

    this.orbitAngle += ASTRONAUT_ORBIT_SPEED * dt;
    this.x = this.planet.x + Math.cos(this.orbitAngle) * ASTRONAUT_ORBIT_RADIUS;
    this.y = this.planet.y + Math.sin(this.orbitAngle) * ASTRONAUT_ORBIT_RADIUS;

    // Rotation propre du sprite (indépendante du mouvement orbital)
    this._sprite.rotation += ASTRONAUT_SPIN_SPEED * dt;
  }
}
