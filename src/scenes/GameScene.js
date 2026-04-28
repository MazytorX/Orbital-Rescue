import Phaser from 'phaser';
import { Planet }          from '../objects/Planet.js';
import { Station }         from '../objects/Station.js';
import { Player }          from '../objects/Player.js';
import { Astronaut }       from '../objects/Astronaut.js';
import { AsteroidBelt }    from '../objects/AsteroidBelt.js';
import { GravitySystem }   from '../systems/GravitySystem.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { createButton }    from '../ui/button.js';
import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  SUN_RADIUS,
  SUN_MASS,
  PLANETS,
  PLANET_KEYS,
  STATION_ORBIT_RADIUS,
  GRAVITY_CONSTANT,
  PLAYER_THRUST,
  PLAYER_ROTATION_SPEED,
  ORBIT_LINE_WIDTH,
  ORBIT_LINE_ALPHA,
  ASTRONAUT_RADIUS,
  SPEED_THRESHOLD,
  BELT_KILL_RADIUS,
  FUEL_MAX,
  DIFFICULTIES,
  DEFAULT_DIFFICULTY,
} from '../config/constants.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  /** @param {{ difficulty?: string }} data */
  init(data) {
    this.difficulty = data?.difficulty ?? DEFAULT_DIFFICULTY;
  }

  create() {
    this.sunX = WORLD_WIDTH  / 2;
    this.sunY = WORLD_HEIGHT / 2;

    const diff = DIFFICULTIES[this.difficulty] ?? DIFFICULTIES[DEFAULT_DIFFICULTY];
    this._inventoryMax  = diff.inventoryMax;
    this._victoryTarget = diff.victoryTarget;
    this._fuelDrainRate = diff.fuelDrainRate;

    // --- Soleil ---
    this.add.circle(this.sunX, this.sunY, SUN_RADIUS * 1.4, 0xFFD700, 0.15);
    this.add.image(this.sunX, this.sunY, 'sun')
      .setDisplaySize(SUN_RADIUS * 2, SUN_RADIUS * 2);

    // --- Orbites planètes (fixes) ---
    const orbitGraphics = this.add.graphics();
    orbitGraphics.lineStyle(ORBIT_LINE_WIDTH, 0xFFFFFF, ORBIT_LINE_ALPHA);
    PLANET_KEYS.forEach(key => {
      orbitGraphics.strokeCircle(this.sunX, this.sunY, PLANETS[key].orbitRadius);
    });

    // --- Planètes ---
    this.planets = PLANET_KEYS.map(key => new Planet(this, this.sunX, this.sunY, PLANETS[key]));
    this.earth   = this.planets[PLANET_KEYS.indexOf('earth')];

    // --- Station ---
    this.station = new Station(this, this.earth);

    // --- Orbite station (dynamique) ---
    this.stationOrbitGraphics = this.add.graphics();

    // --- Joueur ---
    this.player = this._spawnPlayer();

    // --- Ceinture d'astéroïdes ---
    // Instanciée après le joueur ; depth 5 garanti par le constructeur AsteroidBelt.
    this.asteroidBelt = new AsteroidBelt(this, this.sunX, this.sunY);

    // --- Systèmes physiques ---
    this.gravity   = new GravitySystem();
    this.collision = new CollisionSystem();

    // --- Clavier ZQSD ---
    this.keys = this.input.keyboard.addKeys({
      thrust:   'Z',
      brake:    'S',
      rotLeft:  'Q',
      rotRight: 'D',
    });

    // --- Caméra : suit le joueur (zoom gameplay) ---
    this.cameras.main.setZoom(1.0);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

    // --- Compteurs gameplay ---
    this.delivered        = 0;
    this.killed           = 0;
    this._touchingStation = false;

    // --- Son propulsion (loop pendant Z ou S) ---
    this._thrustSound = this.sound.add('thrust', { loop: true });

    // --- Musique de fond (loop pendant toute la partie) ---
    this._bgMusic = this.sound.add('space-atmosphere', { loop: true });
    this._bgMusic.play();

    // --- Son alarme (loop pendant survol du bouton AUTO DESTRUCTION) ---
    this._alarmSound = this.sound.add('alarm', { loop: true });

    // Timestamp du dernier avertissement "inventaire plein" (évite le spam)
    this._lastFullWarning = 0;

    // --- Astronaute initial ---
    this._lastAstronautPlanetIdx = -1;
    this._spawnAstronaut();

    // --- HUD (épinglé à l'écran via scrollFactor 0) ---
    const hudStyle = {
      fontSize:        '17px',
      color:           '#FFFFFF',
      fontStyle:       'bold',
      backgroundColor: '#00000055',
      padding:         { x: 10, y: 5 },
    };
    this._hudInventory = this.add
      .text(16, 16, '', hudStyle)
      .setScrollFactor(0)
      .setDepth(20);

    this._hudDelivered = this.add
      .text(this.scale.width - 16, 16, '', hudStyle)
      .setScrollFactor(0)
      .setDepth(20)
      .setOrigin(1, 0);

    this._hudKilled = this.add
      .text(this.scale.width / 2, 16, '', hudStyle)
      .setScrollFactor(0)
      .setDepth(20)
      .setOrigin(0.5, 0);

    // --- HUD difficulté (bas gauche) ---
    this._hudDifficulty = this.add
      .text(16, this.scale.height - 32, '', {
        fontSize:        '13px',
        color:           '#888888',
        fontStyle:       'bold',
        backgroundColor: '#00000055',
        padding:         { x: 8, y: 4 },
      })
      .setScrollFactor(0)
      .setDepth(20)
      .setOrigin(0, 0.5);

    // --- Barre de carburant (bas de l'écran, centrée) ---
    this._fuelBarBg = this.add.graphics().setScrollFactor(0).setDepth(20);
    this._fuelBarFill = this.add.graphics().setScrollFactor(0).setDepth(21);
    this._fuelLabel = this.add
      .text(this.scale.width / 2, this.scale.height - 46, 'CARBURANT', {
        fontSize:  '12px',
        color:     '#AAAAAA',
        fontStyle: 'bold',
      })
      .setScrollFactor(0)
      .setDepth(20)
      .setOrigin(0.5, 0);
    this._drawFuelBarBg();

    // --- État des boutons d'urgence ---
    this._emergencyButtons = null;

    this._hudDifficulty.setText(DIFFICULTIES[this.difficulty]?.label ?? DIFFICULTIES[DEFAULT_DIFFICULTY].label);
    this._updateHUD();
    this.scale.on('resize', this._onResize, this);
    // Nettoyage du listener Scale Manager à la fermeture de scène
    // (évite la fuite et l'appel sur des objets détruits si le joueur relance)
    this.events.once('shutdown', () => {
      this.scale.off('resize', this._onResize, this);
      this._hideEmergencyButtons();
      if (this._thrustSound?.isPlaying) this._thrustSound.stop();
      if (this._bgMusic)    { this._bgMusic.stop();   this._bgMusic.destroy();   }
      if (this._alarmSound) { this._alarmSound.stop(); this._alarmSound.destroy(); }
    });
  }

  _onResize() {
    const { width, height } = this.scale;

    this._hudDelivered.setX(width - 16);
    this._hudKilled.setX(width / 2);
    this._hudDifficulty.setY(height - 32);

    // Reposition barre carburant
    this._fuelLabel.setPosition(width / 2, height - 46);
    this._drawFuelBarBg();

    // Reposition boutons urgence si actifs
    if (this._emergencyButtons) {
      this._hideEmergencyButtons();
      this._showEmergencyButtons();
    }
  }

  /** Redessine le fond fixe de la barre de carburant (appelé au create et au resize). */
  _drawFuelBarBg() {
    const { width, height } = this.scale;
    this._fuelBarBg.clear();
    this._fuelBarBg.fillStyle(0x333333, 0.85);
    this._fuelBarBg.fillRect(width / 2 - 110, height - 32, 220, 14);
    this._fuelBarBg.lineStyle(1, 0x555555, 0.9);
    this._fuelBarBg.strokeRect(width / 2 - 110, height - 32, 220, 14);
  }

  // ---------------------------------------------------------------------------
  // Spawn

  /**
   * Calcule la position et la vitesse initiale du joueur en orbite basse autour de la Terre.
   * La vitesse initiale combine :
   *   - la vitesse orbitale de la Terre autour du Soleil
   *   - une vitesse tangentielle locale pour une orbite stable autour de la Terre
   */
  _spawnPlayer() {
    const spawnAngle = Math.random() * Math.PI * 2;
    const spawnR     = this.earth.config.radius + STATION_ORBIT_RADIUS * 0.5;

    const px = this.earth.x + Math.cos(spawnAngle) * spawnR;
    const py = this.earth.y + Math.sin(spawnAngle) * spawnR;

    // Vitesse de la Terre (tangentielle à son orbite)
    const earthSpeed = this.earth.config.orbitSpeed * this.earth.config.orbitRadius;
    const vxEarth    = -Math.sin(this.earth.orbitAngle) * earthSpeed;
    const vyEarth    =  Math.cos(this.earth.orbitAngle) * earthSpeed;

    // Vitesse orbitale locale autour de la Terre
    const localSpeed = Math.sqrt(GRAVITY_CONSTANT * this.earth.config.mass / spawnR);
    const vxLocal    = -Math.sin(spawnAngle) * localSpeed;
    const vyLocal    =  Math.cos(spawnAngle) * localSpeed;

    return new Player(this, px, py, vxEarth + vxLocal, vyEarth + vyLocal);
  }

  // ---------------------------------------------------------------------------
  // Boucle de jeu

  update(_time, delta) {
    const dt = delta / 1000;

    // Mise à jour du système solaire
    this.planets.forEach(p => p.update(delta));
    this.station.update(delta);
    this.astronaut.update(delta);
    this.asteroidBelt.update(delta);

    // HUD (mis à jour chaque frame, indépendamment de l'état du joueur)
    this._updateHUD();

    // Orbite station (dynamique)
    this.stationOrbitGraphics.clear();
    this.stationOrbitGraphics.lineStyle(ORBIT_LINE_WIDTH, 0xFFFFFF, ORBIT_LINE_ALPHA);
    this.stationOrbitGraphics.strokeCircle(this.earth.x, this.earth.y, STATION_ORBIT_RADIUS);

    // Ne pas continuer si le joueur est déjà mort (transition en cours)
    if (!this.player.isAlive) return;

    // --- Contrôles ---
    if (this.keys.rotLeft.isDown) {
      this.player.rotation -= PLAYER_ROTATION_SPEED * dt;
    }
    if (this.keys.rotRight.isDown) {
      this.player.rotation += PLAYER_ROTATION_SPEED * dt;
    }

    // Direction de thrust : le nez est en local (0, -14) → direction monde = rotation - π/2
    const thrustDir = this.player.rotation - Math.PI / 2;
    const thrusting = this.keys.thrust.isDown;
    const braking   = this.keys.brake.isDown;
    const hasFuel   = this.player.fuel > 0;

    if (thrusting && hasFuel) {
      this.player.velocity.x += Math.cos(thrustDir) * PLAYER_THRUST * dt;
      this.player.velocity.y += Math.sin(thrustDir) * PLAYER_THRUST * dt;
      this.player.fuel -= this._fuelDrainRate * dt;
    }
    if (braking && hasFuel) {
      this.player.velocity.x -= Math.cos(thrustDir) * PLAYER_THRUST * dt;
      this.player.velocity.y -= Math.sin(thrustDir) * PLAYER_THRUST * dt;
      this.player.fuel -= this._fuelDrainRate * dt;
    }
    this.player.fuel = Math.max(0, this.player.fuel);
    this.player.showFlame(thrusting && hasFuel);

    // Son propulsion : actif uniquement pendant Z ou S avec carburant
    if ((thrusting || braking) && hasFuel && !this._thrustSound.isPlaying) {
      this._thrustSound.play();
    } else if (((!thrusting && !braking) || !hasFuel) && this._thrustSound.isPlaying) {
      this._thrustSound.stop();
    }

    // Boutons d'urgence : apparaissent quand fuel = 0, disparaissent si fuel remonte
    if (this.player.fuel <= 0 && !this._emergencyButtons) {
      this._showEmergencyButtons();
    } else if (this.player.fuel > 0 && this._emergencyButtons) {
      this._hideEmergencyButtons();
    }

    // --- Gravité : Soleil + planètes ---
    const gravBodies = [
      { x: this.sunX, y: this.sunY, mass: SUN_MASS, radius: SUN_RADIUS },
      ...this.planets.map(p => ({
        x:      p.x,
        y:      p.y,
        mass:   p.config.mass,
        radius: p.config.radius,
      })),
    ];
    this.gravity.apply(this.player, gravBodies, delta);

    // --- Correction de marée ---
    // Les planètes sont sur rails : le Soleil attire le joueur mais PAS la planète hôte.
    // Sans correction, le Soleil éjecte le joueur de l'orbite planétaire.
    // On soustrait la gravité solaire telle qu'elle s'appliquerait sur la planète
    // la plus proche (= référentiel non-inertiel de cette planète).
    this._applyTidalCorrection(dt);

    // --- Déplacement ---
    this.player.x += this.player.velocity.x * dt;
    this.player.y += this.player.velocity.y * dt;

    // --- Collisions mortelles : planètes + Soleil + ceinture d'astéroïdes ---
    if (
      this.collision.checkPlayerPlanets(this.player, this.planets) ||
      this.collision.checkPlayerCircle(this.player, this.sunX, this.sunY, SUN_RADIUS) ||
      this.collision.checkPlayerBelt(
        this.player,
        this.asteroidBelt.asteroids,
        BELT_KILL_RADIUS,
        this.asteroidBelt.orbitAngle,
        this.sunX,
        this.sunY,
      )
    ) {
      this._killPlayer();
      return;
    }

    // --- Collision joueur / astronaute ---
    if (this.collision.checkPlayerAstronaut(this.player, this.astronaut)) {
      if (this.player.inventory >= this._inventoryMax) {
        // Inventaire plein : avertissement sans détruire l'astronaute
        const now = this.time.now;
        if (now - this._lastFullWarning > 1200) {
          this._lastFullWarning = now;
          this.sound.play('incorrect');
          this._showWarning(this.player.x, this.player.y, 'INVENTAIRE PLEIN');
        }
      } else if (this.player.speed > SPEED_THRESHOLD) {
        // Trop rapide : l'astronaute est perdu
        this._explodeAstronaut();
      } else {
        // Collecte réussie
        this._showCheckmark(this.astronaut.x, this.astronaut.y);
        this.sound.play('thanks', { volume: 2 });
        this.player.inventory++;
        this._spawnAstronaut();
      }
    }

    // --- Collision joueur / station : rechargement + livraison ---
    const touchingStation = this.collision.checkPlayerStation(this.player, this.station);
    if (touchingStation && !this._touchingStation) {
      // Son de ravitaillement (toujours, même sans astronautes à bord)
      this.sound.play('refuel');

      // Rechargement carburant (toujours, même sans astronautes à bord)
      this.player.fuel = FUEL_MAX;

      if (this.player.inventory > 0) {
        this.delivered += this.player.inventory;
        this.player.inventory = 0;
        this._showCheckmark(this.station.x, this.station.y);
        this.sound.play('success');
        this._spawnAstronaut();
        if (this.delivered >= this._victoryTarget) {
          this.scene.start('VictoryScene', { difficulty: this.difficulty });
          return;
        }
      }
    }
    this._touchingStation = touchingStation;
  }

  /**
   * Correction de marée solaire.
   * Trouve la planète la plus proche et soustrait la gravité du Soleil telle qu'elle
   * s'exercerait sur cette planète. Le joueur ne ressent plus que la force de marée
   * résiduelle (quasi nulle en orbite basse) au lieu de la pleine gravité solaire.
   */
  _applyTidalCorrection(dt) {
    let nearest = this.planets[0];
    let minDist = Infinity;
    for (const p of this.planets) {
      const d = Math.hypot(p.x - this.player.x, p.y - this.player.y);
      if (d < minDist) { minDist = d; nearest = p; }
    }

    const dxSP = this.sunX - nearest.x;
    const dySP = this.sunY - nearest.y;
    const dSP  = Math.hypot(dxSP, dySP);
    const aSP  = GRAVITY_CONSTANT * SUN_MASS / (dSP * dSP);

    this.player.velocity.x -= aSP * (dxSP / dSP) * dt;
    this.player.velocity.y -= aSP * (dySP / dSP) * dt;
  }

  _killPlayer() {
    if (!this.player.isAlive) return;
    this._hideEmergencyButtons();
    this.player.isAlive = false;
    this.player.showFlame(false);
    if (this._thrustSound?.isPlaying) this._thrustSound.stop();
    this.sound.play('crash');
    this._explodePlayer();
    this.time.delayedCall(800, () => {
      this.scene.start('GameOverScene', { delivered: this.delivered, killed: this.killed, difficulty: this.difficulty });
    });
  }

  // ---------------------------------------------------------------------------
  // HUD

  /** Met à jour les trois compteurs et la barre de carburant. */
  _updateHUD() {
    this._hudInventory.setText(`À BORD  ${this.player.inventory} / ${this._inventoryMax}`);
    this._hudKilled.setText(`TUÉS  ${this.killed}`);
    this._hudDelivered.setText(`LIVRÉS  ${this.delivered} / ${this._victoryTarget}`);

    // Barre de carburant
    const ratio  = this.player.fuel / FUEL_MAX;
    const fillW  = Math.round(220 * ratio);
    const barX   = this.scale.width / 2 - 110;
    const barY   = this.scale.height - 32;

    let fillColor;
    if (ratio > 0.5)       fillColor = 0x00FF88;
    else if (ratio > 0.25) fillColor = 0xFF9900;
    else                   fillColor = 0xFF4444;

    this._fuelBarFill.clear();
    if (fillW > 0) {
      this._fuelBarFill.fillStyle(fillColor, 1.0);
      this._fuelBarFill.fillRect(barX, barY, fillW, 14);
    }

    // Visibilité du bouton Sacrifier selon l'inventaire courant
    if (this._emergencyButtons?.sacrifice) {
      this._emergencyButtons.sacrifice.setVisible(this.player.inventory > 0);
    }
  }

  // ---------------------------------------------------------------------------
  // Spawn astronaute

  /**
   * Détruit l'astronaute courant (si existant) et en crée un nouveau sur une planète aléatoire,
   * en excluant la planète précédente pour éviter les respawns répétés.
   */
  _spawnAstronaut() {
    if (this.astronaut) this.astronaut.destroy();
    let idx;
    do {
      idx = Math.floor(Math.random() * PLANET_KEYS.length);
    } while (PLANET_KEYS.length > 1 && idx === this._lastAstronautPlanetIdx);
    this._lastAstronautPlanetIdx = idx;
    const planet = this.planets[idx];
    this.astronaut = new Astronaut(this, planet);
  }

  // ---------------------------------------------------------------------------
  // Carburant — boutons d'urgence

  /**
   * Affiche les deux boutons d'urgence quand le carburant atteint 0.
   * "AUTO DESTRUCTION" toujours visible ; "SACRIFIER" visible si inventaire >= 1.
   */
  _showEmergencyButtons() {
    const { width, height } = this.scale;
    // cy calculé pour laisser ~26 px entre le bas des boutons et le label "CARBURANT"
    const cy = height - 95;

    const btnSelf = createButton(
      this, width / 2 - 110, cy,
      '💥 AUTO DESTRUCTION',
      () => this._killPlayer(),
      { normal: '#FF4444', hover: '#FFFFFF', bg: '#330000' },
    ).setScrollFactor(0).setDepth(30);

    const btnSacrifice = createButton(
      this, width / 2 + 110, cy,
      '👨‍🚀 SACRIFIER',
      () => this._sacrificeAstronaut(),
      { normal: '#FFAA00', hover: '#FFFFFF', bg: '#332200' },
    ).setScrollFactor(0).setDepth(30)
     .setVisible(this.player.inventory > 0);

    // Son alarme : loop au survol, stop au désurvol
    // stopByKey('oh-no') coupe le son adverse si on glisse d'un bouton à l'autre
    btnSelf.on('pointerover', () => {
      this.sound.stopByKey('oh-no');
      if (!this._alarmSound.isPlaying) this._alarmSound.play();
    });
    btnSelf.on('pointerout', () => this._alarmSound.stop());

    // Son "oh no" : one-shot au survol, coupé au désurvol
    btnSacrifice.on('pointerover', () => this.sound.play('oh-no'));
    btnSacrifice.on('pointerout',  () => this.sound.stopByKey('oh-no'));

    this._emergencyButtons = { self: btnSelf, sacrifice: btnSacrifice };
  }

  /** Détruit les boutons d'urgence s'ils sont affichés. */
  _hideEmergencyButtons() {
    if (!this._emergencyButtons) return;
    if (this._alarmSound?.isPlaying) this._alarmSound.stop();
    this._emergencyButtons.self?.destroy();
    this._emergencyButtons.sacrifice?.destroy();
    this._emergencyButtons = null;
  }

  /**
   * Sacrifie 1 astronaute de l'inventaire contre 25 % de carburant.
   * Incrémente le compteur killed (astronaute perdu).
   */
  _sacrificeAstronaut() {
    if (this.player.inventory <= 0) return;
    this.player.inventory--;
    this.killed++;
    this.player.fuel = Math.min(FUEL_MAX, this.player.fuel + FUEL_MAX * 0.25);
    this.sound.play('splat');
  }

  // ---------------------------------------------------------------------------
  // Effets visuels

  /**
   * Giclée rouge + respawn quand l'astronaute est perdu (trop vite ou inventaire plein).
   */
  _explodeAstronaut() {
    this.killed++;
    this.astronaut.isActive = false;
    this.astronaut.setVisible(false);
    this.sound.play('splat');

    const x = this.astronaut.x;
    const y = this.astronaut.y;

    // Flash rouge central — son onComplete déclenche le respawn
    const flash = this.add.circle(x, y, ASTRONAUT_RADIUS * 1.5, 0xFF2200, 0.9);
    this.tweens.add({
      targets:  flash,
      scaleX:   3,
      scaleY:   3,
      alpha:    0,
      duration: 380,
      ease:     'Power2',
      onComplete: () => {
        flash.destroy();
        this._spawnAstronaut();
      },
    });

    // Giclée : particules rouges projetées dans toutes les directions
    const palette = [0xFF2200, 0xFF5500, 0xCC0000, 0xFF8800];
    for (let i = 0; i < 7; i++) {
      const angle    = Math.random() * Math.PI * 2;
      const dist     = 16 + Math.random() * 24;
      const r        = 2 + Math.random() * 3;
      const color    = palette[Math.floor(Math.random() * palette.length)];
      const particle = this.add.circle(x, y, r, color, 1.0);
      this.tweens.add({
        targets:  particle,
        x:        x + Math.cos(angle) * dist,
        y:        y + Math.sin(angle) * dist,
        alpha:    0,
        duration: 280 + Math.random() * 200,
        ease:     'Power2',
        onComplete: () => particle.destroy(),
      });
    }
  }

  /**
   * Affiche un message d'avertissement rouge qui monte et disparaît.
   * @param {number} x
   * @param {number} y
   * @param {string} msg
   */
  _showWarning(x, y, msg) {
    const label = this.add.text(x, y, msg, {
      fontSize:  '18px',
      color:     '#FF4444',
      fontStyle: 'bold',
      backgroundColor: '#00000077',
      padding:   { x: 8, y: 4 },
    }).setOrigin(0.5).setDepth(25);

    this.tweens.add({
      targets:  label,
      y:        y - 50,
      alpha:    0,
      duration: 1600,
      ease:     'Power2',
      onComplete: () => label.destroy(),
    });
  }

  /**
   * Affiche un ✓ vert qui monte et disparaît, pour confirmer collecte ou livraison.
   * @param {number} x
   * @param {number} y
   */
  _showCheckmark(x, y) {
    const mark = this.add.text(x, y, '✓', {
      fontSize: '26px',
      color:    '#00FF88',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.tweens.add({
      targets:  mark,
      y:        y - 45,
      alpha:    0,
      duration: 700,
      ease:     'Power2',
      onComplete: () => mark.destroy(),
    });
  }

  _explodePlayer() {
    const x = this.player.x;
    const y = this.player.y;

    // Masquer la fusée
    this.player.setVisible(false);

    // Tremblement de caméra
    this.cameras.main.shake(500, 0.012);

    // Flash blanc central (choc)
    const flash = this.add.circle(x, y, 18, 0xFFFFFF, 1.0);
    this.tweens.add({
      targets:  flash,
      scaleX:   5,
      scaleY:   5,
      alpha:    0,
      duration: 400,
      ease:     'Power2',
      onComplete: () => flash.destroy(),
    });

    // Boule de feu orange qui s'élargit
    const fireball = this.add.circle(x, y, 14, 0xFF5500, 0.9);
    this.tweens.add({
      targets:  fireball,
      scaleX:   3.5,
      scaleY:   3.5,
      alpha:    0,
      duration: 700,
      ease:     'Power3',
      onComplete: () => fireball.destroy(),
    });

    // Débris — petits cercles projetés dans 10 directions aléatoires
    const palette = [0xFF6600, 0xFFCC00, 0xFF2200, 0xFFFFFF, 0xFF9900];
    for (let i = 0; i < 10; i++) {
      const angle  = Math.random() * Math.PI * 2;
      const dist   = 35 + Math.random() * 55;
      const r      = 2 + Math.random() * 4;
      const color  = palette[Math.floor(Math.random() * palette.length)];
      const debris = this.add.circle(x, y, r, color, 1.0);
      this.tweens.add({
        targets:  debris,
        x:        x + Math.cos(angle) * dist,
        y:        y + Math.sin(angle) * dist,
        alpha:    0,
        duration: 450 + Math.random() * 350,
        ease:     'Power2',
        onComplete: () => debris.destroy(),
      });
    }
  }
}
