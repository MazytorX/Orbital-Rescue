import Phaser from 'phaser';

/**
 * Planète représentée par un sprite PNG avec rotation propre et révolution orbitale.
 */
export class Planet extends Phaser.GameObjects.Container {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} sunX  - position X du Soleil dans le monde
   * @param {number} sunY  - position Y du Soleil dans le monde
   * @param {object} config - entrée de PLANETS (spriteKey, radius, orbitRadius, orbitSpeed, spinSpeed, mass, name)
   */
  constructor(scene, sunX, sunY, config) {
    // Position initiale : angle aléatoire sur l'orbite
    const startAngle = Math.random() * Math.PI * 2;
    const x = sunX + Math.cos(startAngle) * config.orbitRadius;
    const y = sunY + Math.sin(startAngle) * config.orbitRadius;

    super(scene, x, y);

    this.config    = config;
    this.sunX      = sunX;
    this.sunY      = sunY;
    this.orbitAngle = startAngle;

    const body = scene.add.image(0, 0, config.spriteKey)
      .setDisplaySize(config.radius * 2, config.radius * 2);
    this.add(body);

    scene.add.existing(this);
  }

  /**
   * @param {number} delta - temps écoulé depuis la dernière frame (ms)
   */
  update(delta) {
    const dt = delta / 1000; // en secondes

    // Révolution orbitale autour du Soleil
    this.orbitAngle += this.config.orbitSpeed * dt;
    this.x = this.sunX + Math.cos(this.orbitAngle) * this.config.orbitRadius;
    this.y = this.sunY + Math.sin(this.orbitAngle) * this.config.orbitRadius;

    // Rotation propre (le container tourne sur lui-même)
    this.rotation += this.config.spinSpeed * dt;
  }
}
