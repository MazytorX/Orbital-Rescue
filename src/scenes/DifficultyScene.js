import Phaser from 'phaser';
import { createButton } from '../ui/button.js';
import { DIFFICULTIES } from '../config/constants.js';

export class DifficultyScene extends Phaser.Scene {
  constructor() {
    super({ key: 'DifficultyScene' });
  }

  create() {
    this._buildUI();
    this.scale.on('resize', this._onResize, this);
    this.events.once('shutdown', () => this.scale.off('resize', this._onResize, this));
  }

  _buildUI() {
    this.children.removeAll(true);

    const { width, height } = this.scale;
    const cx = width  / 2;
    const cy = height / 2;

    this.add
      .text(cx, cy - 160, 'CHOISISSEZ LA DIFFICULTÉ', {
        fontSize:  '36px',
        color:     '#FFFFFF',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const levels = [
      { key: 'easy',   color: '#00FF88', bg: '#003322' },
      { key: 'medium', color: '#FFAA00', bg: '#332200' },
      { key: 'hard',   color: '#FF4444', bg: '#330000' },
    ];

    levels.forEach(({ key, color, bg }, i) => {
      const diff = DIFFICULTIES[key];
      const y    = cy - 60 + i * 100;

      createButton(
        this, cx, y,
        diff.label,
        () => this.scene.start('GameScene', { difficulty: key }),
        { normal: color, bg },
      );

      this.add
        .text(
          cx, y + 36,
          `Inventaire : ${diff.inventoryMax}  ·  Objectif : ${diff.victoryTarget}  ·  Drain carburant : ${diff.fuelDrainRate}/s`,
          { fontSize: '13px', color: '#777777' },
        )
        .setOrigin(0.5);
    });

    createButton(
      this, cx, cy + 265,
      '⌂  MENU',
      () => this.scene.start('MenuScene'),
      { normal: '#AAAAAA', bg: '#222222' },
    );
  }

  _onResize() {
    this._buildUI();
  }
}
