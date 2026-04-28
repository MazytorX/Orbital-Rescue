# Difficulty System

## Purpose
Permettre au joueur de choisir sa difficulté avant de commencer une partie, via un écran de sélection avec 3 boutons (Facile, Moyen, Difficile). La difficulté choisie ajuste l'inventaire du joueur, l'objectif de livraison et la consommation de carburant. Quand le joueur clique sur "Rejouer" (depuis Game Over ou Victoire), la partie redémarre dans la même difficulté que la partie précédente, sans repasser par l'écran de sélection.
Ajouter aussi sur l'écran titre avec le bouton jouer un bouton "but du jeu" avec une description au survol.

## Scope

### In scope
- Écran de sélection de difficulté (DifficultyScene) avec 3 boutons : Facile, Moyen, Difficile
- Transmission de la difficulté choisie à la GameScene via les données de lancement Phaser
- Paramètres par difficulté :
  - **Facile** : `INVENTORY_MAX = 4`, `VICTORY_TARGET = 4`, `FUEL_DRAIN_RATE = 1.5`
  - **Moyen** : `INVENTORY_MAX = 3`, `VICTORY_TARGET = 6`, `FUEL_DRAIN_RATE = 3`
  - **Difficile** : `INVENTORY_MAX = 2`, `VICTORY_TARGET = 10`, `FUEL_DRAIN_RATE = 5`
- Le bouton "Rejouer" (GameOverScene et VictoryScene) relance la partie dans la même difficulté (sans repasser par DifficultyScene)
- Affichage de la difficulté active dans le HUD de la GameScene (indicateur textuel)
- Afficher une petite descritpion au survol du bouton de difficulté expliquant ce qui change (inventaire, victory et fuel).

### Out of scope
- Modification des paramètres de gravité, vitesse des planètes ou des astéroïdes selon la difficulté -> non.
- Difficulté personnalisée / curseurs de réglage fin -> non.
- Sauvegarde persistante de la difficulté préférée (localStorage, etc.) -> non.
