import {
  PLAYER_RADIUS,
  ASTRONAUT_RADIUS,
  STATION_RADIUS,
  BELT_ASTEROID_HITBOX_RADIUS,
} from '../config/constants.js';

/**
 * Détection de collisions impliquant le joueur.
 * Étendu en Phase 3 pour joueur/astronaute et joueur/station.
 */
export class CollisionSystem {
  /**
   * Vérifie la collision cercle–cercle entre le joueur et chaque planète.
   *
   * @param {object} player  - { x, y, isAlive }
   * @param {Array}  planets - tableau de Planet (avec x, y, config.radius)
   * @returns {boolean} true si au moins une collision est détectée
   */
  checkPlayerPlanets(player, planets) {
    if (!player.isAlive) return false;

    for (const planet of planets) {
      const dx = planet.x - player.x;
      const dy = planet.y - player.y;
      if (Math.hypot(dx, dy) <= PLAYER_RADIUS + planet.config.radius) {
        return true;
      }
    }
    return false;
  }

  /**
   * Vérifie la collision cercle–cercle entre le joueur et un corps statique (ex : Soleil).
   *
   * @param {object} player - { x, y, isAlive }
   * @param {number} bodyX
   * @param {number} bodyY
   * @param {number} bodyRadius
   * @returns {boolean}
   */
  checkPlayerCircle(player, bodyX, bodyY, bodyRadius) {
    if (!player.isAlive) return false;
    return Math.hypot(bodyX - player.x, bodyY - player.y) <= PLAYER_RADIUS + bodyRadius;
  }

  /**
   * Vérifie la collision cercle–cercle entre le joueur et un astronaute.
   * Ne déclenche pas si l'astronaute est déjà inactif.
   *
   * @param {object}    player     - { x, y, isAlive }
   * @param {Astronaut} astronaut  - { x, y, isActive }
   * @returns {boolean}
   */
  checkPlayerAstronaut(player, astronaut) {
    if (!player.isAlive || !astronaut.isActive) return false;
    return Math.hypot(astronaut.x - player.x, astronaut.y - player.y) <= PLAYER_RADIUS + ASTRONAUT_RADIUS;
  }

  /**
   * Vérifie la collision cercle–cercle entre le joueur et la station spatiale.
   *
   * @param {object}  player  - { x, y, isAlive }
   * @param {Station} station - { x, y }
   * @returns {boolean}
   */
  checkPlayerStation(player, station) {
    if (!player.isAlive) return false;
    return Math.hypot(station.x - player.x, station.y - player.y) <= PLAYER_RADIUS + STATION_RADIUS;
  }

  /**
   * Vérifie la collision entre le joueur et la ceinture d'astéroïdes.
   * Deux niveaux de détection :
   *   1. Radiale O(1) — filet de sécurité si le joueur passe entre deux astéroïdes.
   *   2. Cercle–cercle par astéroïde — déclenche la mort "au contact" visible.
   *
   * @param {object} player         - { x, y, isAlive }
   * @param {Array}  asteroids      - tableau issu de AsteroidBelt.asteroids
   * @param {number} beltKillRadius - rayon intérieur de la zone de kill (px)
   * @param {number} orbitAngle     - angle orbital global courant de la ceinture (rad)
   * @param {number} sunX
   * @param {number} sunY
   * @returns {boolean} true si collision détectée
   */
  checkPlayerBelt(player, asteroids, beltKillRadius, orbitAngle, sunX, sunY) {
    if (!player.isAlive) return false;

    // 1. Vérification radiale — prioritaire, couvre les interstices visuels
    const dist = Math.hypot(player.x - sunX, player.y - sunY);
    if (dist >= beltKillRadius) return true;

    // 2. Collision cercle–cercle par astéroïde
    for (const asteroid of asteroids) {
      const worldAngle = asteroid.angle + orbitAngle;
      const ax = sunX + Math.cos(worldAngle) * asteroid.orbitRadius;
      const ay = sunY + Math.sin(worldAngle) * asteroid.orbitRadius;
      if (Math.hypot(ax - player.x, ay - player.y) <= PLAYER_RADIUS + BELT_ASTEROID_HITBOX_RADIUS) {
        return true;
      }
    }

    return false;
  }
}
