import Phaser from 'phaser';
import { DIFFICULTIES, DEFAULT_DIFFICULTY } from '../config/constants.js';
import { createButton } from '../ui/button.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  /** @param {{ delivered: number, killed: number, difficulty?: string }} data */
  init(data) {
    this.delivered  = data?.delivered  ?? 0;
    this.killed     = data?.killed     ?? 0;
    this.difficulty = data?.difficulty ?? DEFAULT_DIFFICULTY;
  }

  create() {
    //this.sound.play('fart'); // désactivé car on ne joue pas de son sur cette scène finalement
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
      .text(cx, cy - 100, 'GAME OVER', {
        fontSize:  '52px',
        color:     '#FF4444',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy - 20, `Astronautes livrés : ${this.delivered} / ${DIFFICULTIES[this.difficulty].victoryTarget}`, {
        fontSize: '24px',
        color:    '#00FF88',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy + 18, `Astronautes perdus : ${this.killed}`, {
        fontSize: '20px',
        color:    '#FF6666',
      })
      .setOrigin(0.5);

    createButton(
      this, cx, cy + 75,
      '↺  REJOUER',
      () => this.scene.start('GameScene', { difficulty: this.difficulty }),
      { normal: '#00FF88', bg: '#003322' },
    );

    createButton(
      this, cx, cy + 135,
      '⌂  MENU',
      () => this.scene.start('MenuScene'),
      { normal: '#AAAAAA', bg: '#222222' },
    );
  }

  _onResize() {
    this._buildUI();
  }
}
