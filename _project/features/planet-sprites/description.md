# Planet Sprites

## Purpose
Remplacer les planètes dessinées procéduralement (cercles colorés via le code Phaser) par de vrais sprites PNG pour améliorer l'aspect visuel du jeu. Les 5 sprites fournis couvrent le Soleil, Mercure, Vénus, la Terre et Mars.

## Scope
### In scope
- Chargement des 5 sprites PNG (`assets/sprites/sun.png`, `mercury.png`, `venus.png`, `earth.png`, `mars.png`) dans Phaser
- Remplacement des objets graphiques procéduraux par des `Phaser.GameObjects.Image` ou `Sprite`
- Mise à l'échelle (scale) de chaque sprite pour correspondre aux tailles actuelles des planètes dans le jeu
- Conservation du comportement existant : rotation sur eux-mêmes, orbite autour du Soleil, collisions, gravité

### Out of scope
- Modification des paramètres orbitaux ou de gravité
- Ajout de nouveaux effets visuels (atmosphères, anneaux, etc.)
- Remplacement des autres sprites (fusée, astronautes, station spatiale)
- Animations de texture (pas de scrolling de texture pour simuler la rotation)
