import Phaser from 'phaser';
import { BootScene }       from './scenes/BootScene.js';
import { MenuScene }       from './scenes/MenuScene.js';
import { DifficultyScene } from './scenes/DifficultyScene.js';
import { GameScene }       from './scenes/GameScene.js';
import { GameOverScene }   from './scenes/GameOverScene.js';
import { VictoryScene }    from './scenes/VictoryScene.js';
import { COLOR_BACKGROUND } from './config/constants.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: COLOR_BACKGROUND,
  width:  window.innerWidth,
  height: window.innerHeight,
  scale: {
    mode:       Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, MenuScene, DifficultyScene, GameScene, GameOverScene, VictoryScene],
};

new Phaser.Game(config);
