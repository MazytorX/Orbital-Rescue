import Phaser from 'phaser';
import { FUEL_MAX } from '../config/constants.js';

/**
 * Fusée contrôlée par le joueur.
 *
 * Le triangle est dessiné pointant vers le HAUT en espace local (nez à (0, -14)).
 * La direction de thrust réelle = rotation - π/2.
 * Donc rotation = atan2(vy, vx) + π/2 pour aligner visuellement le nez sur la vitesse.
 */
export class Player extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene
   * @param {number}       x   - position monde initiale
   * @param {number}       y
   * @param {number}       vx  - vitesse initiale (px/s)
   * @param {number}       vy
   */
  constructor(scene, x, y, vx = 0, vy = 0) {
    super(scene, x, y);

    // --- État public (utilisé par GravitySystem, CollisionSystem, Phase 3) ---
    this.velocity  = { x: vx, y: vy };
    this.isAlive   = true;
    this.inventory = 0;   // astronautes à bord (Phase 3)
    this.fuel      = FUEL_MAX;

    // Orienter le nez dans le sens de la vitesse initiale
    if (vx !== 0 || vy !== 0) {
      this.rotation = Math.atan2(vy, vx) + Math.PI / 2;
    }

    // --- Corps de la fusée : triangle blanc, nez en haut ---
    const body = scene.add.graphics();
    body.fillStyle(0xFFFFFF, 1);
    body.fillTriangle(0, -14, -10, 8, 10, 8);
    this.add(body);

    // --- Flamme de propulsion (visible pendant le thrust avant) ---
    this._flame = scene.add.graphics();
    this._flame.fillStyle(0xFF6600, 0.85);
    this._flame.fillTriangle(0, 12, -5, 22, 5, 22);
    this._flame.setVisible(false);
    this.add(this._flame);

    scene.add.existing(this);
  }

  /** Norme de la vitesse (px/s) */
  get speed() {
    return Math.hypot(this.velocity.x, this.velocity.y);
  }

  /** Affiche ou masque la flamme de propulsion */
  showFlame(visible) {
    this._flame.setVisible(visible);
  }
}
