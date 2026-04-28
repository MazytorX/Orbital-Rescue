# Système de difficulté

> Documentation fonctionnelle — voir aussi [implement.md](./implement.md) pour les détails techniques.

---

## Vue d'ensemble

Le système de difficulté permet au joueur de choisir son niveau de challenge avant chaque partie. Un écran dédié propose trois niveaux — **Facile**, **Moyen**, **Difficile** — dont chacun ajuste trois paramètres gameplay :

| Difficulté | Inventaire joueur | Objectif de livraisons | Consommation carburant |
|---|---|---|---|
| Facile     | 4 astronautes max | 4 à livrer pour gagner | 1,5 /s |
| Moyen      | 3 astronautes max | 6 à livrer pour gagner | 3 /s   |
| Difficile  | 2 astronautes max | 10 à livrer pour gagner| 5 /s   |

La difficulté choisie est mémorisée pour la durée de la session : le bouton « Rejouer » (depuis l'écran Game Over ou Victoire) relance la partie dans le même niveau, sans repasser par l'écran de sélection.

---

## Flux utilisateur

### Flux normal — première partie

1. `BootScene` (chargement) → `MenuScene`
2. Le joueur clique **▶ JOUER** → `DifficultyScene`
3. L'écran affiche trois boutons colorés avec les stats de chaque niveau :
   - **FACILE** (vert) — inventaire 4 · objectif 4 · drain 1,5/s
   - **MOYEN** (orange) — inventaire 3 · objectif 6 · drain 3/s
   - **DIFFICILE** (rouge) — inventaire 2 · objectif 10 · drain 5/s
4. Le joueur clique sur un niveau → la partie démarre
5. Le HUD affiche le label de difficulté en bas à gauche (ex. `FACILE`)

### Victoire

1. Le joueur atteint l'objectif de livraisons → `VictoryScene`
2. L'écran affiche le nombre d'astronautes sauvés (adapté à la difficulté choisie)
3. Deux boutons sont disponibles :
   - **↺ REJOUER** → relance dans la même difficulté
   - **⌂ MENU** → retour au menu principal

### Game Over

1. Le joueur meurt (collision planète / Soleil / ceinture d'astéroïdes) → `GameOverScene`
2. L'écran affiche le score (livrés / objectif) adapté à la difficulté choisie
3. Deux boutons :
   - **↺ REJOUER** → relance dans la même difficulté
   - **⌂ MENU** → retour au menu principal

### Retour au menu et nouvelle sélection

- Depuis `DifficultyScene` : bouton **⌂ MENU** → `MenuScene`
- Depuis `GameOverScene` ou `VictoryScene` : bouton **⌂ MENU** → `MenuScene`
- Au prochain clic sur **▶ JOUER** depuis le menu, le joueur repasse par `DifficultyScene` et peut choisir un autre niveau

---

## Configuration

Tous les paramètres de difficulté sont centralisés dans `src/config/constants.js`.

```js
// src/config/constants.js

export const DIFFICULTIES = {
  easy: {
    label:         'FACILE',
    inventoryMax:  4,      // nombre max d'astronautes transportables
    victoryTarget: 4,      // livraisons nécessaires pour gagner
    fuelDrainRate: 1.5,    // unités de carburant consommées par seconde
  },
  medium: {
    label:         'MOYEN',
    inventoryMax:  3,
    victoryTarget: 6,
    fuelDrainRate: 3,
  },
  hard: {
    label:         'DIFFICILE',
    inventoryMax:  2,
    victoryTarget: 10,
    fuelDrainRate: 5,
  },
};

export const DEFAULT_DIFFICULTY = 'medium'; // fallback si aucune difficulté fournie
```

**Pour modifier un niveau**, éditer directement les valeurs dans l'objet correspondant. Aucune autre modification n'est nécessaire.

---

## Notes de déploiement

- Aucune dépendance externe ni asset supplémentaire. La `DifficultyScene` utilise uniquement du texte Phaser.
- La difficulté n'est pas sauvegardée entre les sessions (pas de localStorage). À chaque visite du menu, le joueur doit sélectionner à nouveau.

---

## Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| La partie démarre directement sans passer par l'écran de difficulté | `MenuScene` redirige encore vers `GameScene` | Vérifier que le bouton JOUER appelle `scene.start('DifficultyScene')` |
| Le HUD en jeu n'affiche pas de label de difficulté | `_hudDifficulty` non créé ou son `setText()` non appelé dans `create()` | Vérifier `GameScene.create()` — le setText doit être avant `_updateHUD()` |
| L'objectif affiché dans GameOver / Victoire est incorrect | La scène reçoit `difficulty` mais utilise encore une ancienne constante | Vérifier que `DIFFICULTIES[this.difficulty].victoryTarget` est bien utilisé dans `_buildUI()` |
| Rejouer relance une nouvelle difficulté au lieu de la même | `difficulty` non transmis dans `scene.start('GameScene', ...)` | Vérifier les boutons REJOUER dans `GameOverScene._buildUI()` et `VictoryScene._buildUI()` |
| `DifficultyScene` n'est pas reconnue | Scène non enregistrée dans `main.js` | Vérifier l'import et le tableau `scene` dans `src/main.js` |

---

## Limitations connues et améliorations futures

- La difficulté choisie n'est pas mise en évidence dans les écrans Game Over / Victoire (pas de label « Vous avez joué en DIFFICILE »).
- Pas de persistance entre sessions : si le joueur ferme l'onglet, il devra re-sélectionner à la prochaine visite.
- Les paramètres de difficulté n'affectent pas la gravité, la vitesse des planètes ni la ceinture d'astéroïdes (hors scope initial).
- Il n'y a pas de mode "custom" permettant de régler les paramètres librement.
