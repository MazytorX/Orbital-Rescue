import Phaser from 'phaser';
import { createButton } from '../ui/button.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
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

    // Titre
    this.add
      .text(cx, cy - 100, 'ORBITAL RESCUE', {
        fontSize:  '52px',
        color:     '#FFFFFF',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    // Sous-titre
    this.add
      .text(cx, cy - 42, 'Sauvez les astronautes perdus dans le système solaire', {
        fontSize: '16px',
        color:    '#AAAAAA',
      })
      .setOrigin(0.5);

    // Commandes
    this.add
      .text(cx, cy + 8, 'Z  propulsion     S  frein\nQ  rotation ←     D  rotation →', {
        fontSize:  '15px',
        color:     '#668899',
        align:     'center',
      })
      .setOrigin(0.5);

    // Bouton
    createButton(
      this, cx, cy + 80,
      '▶  JOUER',
      () => this.scene.start('DifficultyScene'),
      { normal: '#00FF88', bg: '#003322' },
    );
  }

  _onResize() {
    this._buildUI();
  }
}
