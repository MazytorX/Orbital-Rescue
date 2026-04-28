/**
 * Crée un bouton texte Phaser interactif standardisé.
 *
 * @param {Phaser.Scene} scene
 * @param {number} x
 * @param {number} y
 * @param {string} label
 * @param {() => void} onClick
 * @param {{ normal?: string, hover?: string, bg?: string }} [colors]
 * @returns {Phaser.GameObjects.Text}
 */
export function createButton(scene, x, y, label, onClick, colors = {}) {
  const normalColor = colors.normal ?? '#00FF88';
  const hoverColor  = colors.hover  ?? '#FFFFFF';
  const bgColor     = colors.bg     ?? '#003322';

  const btn = scene.add
    .text(x, y, label, {
      fontSize: '26px',
      color: normalColor,
      backgroundColor: bgColor,
      padding: { x: 20, y: 10 },
    })
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });

  btn.on('pointerover', () => btn.setStyle({ color: hoverColor }));
  btn.on('pointerout',  () => btn.setStyle({ color: normalColor }));
  btn.on('pointerdown', onClick);

  return btn;
}
