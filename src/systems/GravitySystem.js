import { GRAVITY_CONSTANT } from '../config/constants.js';

/**
 * Applique l'attraction gravitationnelle newtonienne de chaque corps céleste sur le joueur.
 *
 * Formule : a = G * M / d²,  appliqué comme Δv = a * (dx/d, dy/d) * dt
 */
export class GravitySystem {
  /**
   * @param {object}  player - { x, y, velocity: { x, y }, isAlive }
   * @param {Array}   bodies - tableau d'objets { x, y, mass, radius? }
   *                          (planètes + Soleil, lus dynamiquement à chaque frame)
   * @param {number}  delta  - temps depuis la dernière frame en **millisecondes** (Phaser standard)
   */
  apply(player, bodies, delta) {
    if (!player.isAlive) return;

    const dt = delta / 1000;

    for (const body of bodies) {
      const dx = body.x - player.x;
      const dy = body.y - player.y;
      let d  = Math.hypot(dx, dy);

      // Protection contre la singularité si le joueur est à l'intérieur d'un corps
      const minDist = (body.radius ?? 0) + 5;
      if (d < minDist) d = minDist;

      const a = GRAVITY_CONSTANT * body.mass / (d * d);
      player.velocity.x += a * (dx / d) * dt;
      player.velocity.y += a * (dy / d) * dt;
    }
  }
}
