import Phaser from 'phaser';

const BAR_W  = 320;
const BAR_H  = 20;
const RADIUS = 6;

/**
 * Scène de démarrage : précharge tous les assets du jeu
 * et affiche une barre de progression stylisée.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    const { width, height } = this.scale;
    const cx = width  / 2;
    const cy = height / 2;

    // --- Titre ---
    this.add.text(cx, cy - 80, 'ORBITAL RESCUE', {
      fontSize:  '36px',
      color:     '#FFFFFF',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    this.add.text(cx, cy - 44, 'Chargement…', {
      fontSize: '14px',
      color:    '#888888',
    }).setOrigin(0.5);

    // --- Fond de la barre ---
    const barBg = this.add.graphics();
    barBg.fillStyle(0x222244, 1);
    barBg.fillRoundedRect(cx - BAR_W / 2, cy - BAR_H / 2, BAR_W, BAR_H, RADIUS);

    // --- Barre de progression ---
    const barFill = this.add.graphics();

    // --- Texte pourcentage ---
    const pctText = this.add.text(cx, cy + BAR_H / 2 + 16, '0 %', {
      fontSize: '13px',
      color:    '#AAAAAA',
    }).setOrigin(0.5);

    // Mise à jour de la barre à chaque événement progress
    this.load.on('progress', (value) => {
      barFill.clear();
      barFill.fillStyle(0x00FF88, 1);
      barFill.fillRoundedRect(
        cx - BAR_W / 2,
        cy - BAR_H / 2,
        BAR_W * value,
        BAR_H,
        RADIUS,
      );
      pctText.setText(`${Math.round(value * 100)} %`);
    });

    // --- Assets audio ---
    this.load.audio('thrust',            'sounds/thrust.mp3');
    this.load.audio('splat',             'sounds/splat.mp3');
    this.load.audio('thanks',            'sounds/thanks.mp3');
    this.load.audio('success',           'sounds/success.mp3');
    this.load.audio('fart',              'sounds/fart.wav');
    this.load.audio('crash',             'sounds/crash.mp3');
    this.load.audio('incorrect',         'sounds/incorrect.mp3');
    this.load.audio('alarm',             'sounds/alarm.mp3');
    this.load.audio('oh-no',             'sounds/oh-no.mp3');
    this.load.audio('refuel',            'sounds/refuel.mp3');
    this.load.audio('space-atmosphere',  'sounds/space-atmosphere.mp3');

    // --- Sprites planètes ---
    this.load.image('sun',       'sprites/sun.png');
    this.load.image('mercury',   'sprites/mercury.png');
    this.load.image('venus',     'sprites/venus.png');
    this.load.image('earth',     'sprites/earth.png');
    this.load.image('mars',      'sprites/mars.png');

    // --- Sprites personnages ---
    this.load.image('astronaut', 'sprites/astronaut.png');
    this.load.image('station',   'sprites/station.png');
  }

  create() {
    this.scene.start('MenuScene');
  }
}
