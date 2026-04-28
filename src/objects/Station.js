import Phaser from 'phaser';
import {
  STATION_ORBIT_RADIUS,
  STATION_ORBIT_SPEED,
  STATION_DISPLAY_SIZE,
  STATION_COLOR,
} from '../config/constants.js';

/**
 * Station spatiale en orbite autour de la Terre.
 * Représentée par son sprite pixel art.
 */
export class Station extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene
   * @param {Planet} earth - instance de la planète Terre
   */
  constructor(scene, earth) {
    super(scene, earth.x, earth.y);

    this.earth      = earth;
    this.orbitAngle = Math.random() * Math.PI * 2;

    // Halo subtil pour la lisibilité
    const halo = scene.add.circle(0, 0, STATION_DISPLAY_SIZE * 0.8, STATION_COLOR, 0.12);
    this.add(halo);

    // Sprite pixel art
    const sprite = scene.add.image(0, 0, 'station')
      .setDisplaySize(STATION_DISPLAY_SIZE, STATION_DISPLAY_SIZE);
    this.add(sprite);

    scene.add.existing(this);
  }

  /**
   * @param {number} delta - temps écoulé depuis la dernière frame (ms)
   */
  update(delta) {
    const dt = delta / 1000;

    this.orbitAngle += STATION_ORBIT_SPEED * dt;
    this.x = this.earth.x + Math.cos(this.orbitAngle) * STATION_ORBIT_RADIUS;
    this.y = this.earth.y + Math.sin(this.orbitAngle) * STATION_ORBIT_RADIUS;
  }
}
