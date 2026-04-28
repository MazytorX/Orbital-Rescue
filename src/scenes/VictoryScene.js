import Phaser from 'phaser';
import { DIFFICULTIES, DEFAULT_DIFFICULTY } from '../config/constants.js';
import { createButton } from '../ui/button.js';

export class VictoryScene extends Phaser.Scene {
  constructor() {
    super({ key: 'VictoryScene' });
  }

  /** @param {{ difficulty?: string }} data */
  init(data) {
    this.difficulty = data?.difficulty ?? DEFAULT_DIFFICULTY;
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
      .text(cx, cy - 90, 'VICTOIRE !', {
        fontSize:  '52px',
        color:     '#FFD700',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy - 20, `${DIFFICULTIES[this.difficulty].victoryTarget} astronautes sauvés !`, {
        fontSize: '24px',
        color:    '#FFFFFF',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy + 18, 'Félicitations, mission accomplie !', {
        fontSize: '16px',
        color:    '#AAAAAA',
      })
      .setOrigin(0.5);

    createButton(
      this, cx, cy + 80,
      '↺  REJOUER',
      () => this.scene.start('GameScene', { difficulty: this.difficulty }),
      { normal: '#00FF88', bg: '#003322' },
    );

    createButton(
      this, cx, cy + 140,
      '⌂  MENU',
      () => this.scene.start('MenuScene'),
      { normal: '#FFD700', bg: '#332200' },
    );
  }

  _onResize() {
    this._buildUI();
  }
}
