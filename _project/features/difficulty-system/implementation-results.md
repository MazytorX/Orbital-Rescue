# Implementation Results — Difficulty System

## Summary

Système de sélection de difficulté entièrement implémenté. Un nouvel écran `DifficultyScene` est inséré entre le menu et la partie. La difficulté choisie (Facile / Moyen / Difficile) module dynamiquement l'inventaire joueur, l'objectif de livraisons et la consommation de carburant. Le bouton "Rejouer" (Game Over et Victoire) relance directement la partie dans la même difficulté.

## Scope

Frontend uniquement (jeu Phaser, pas de backend).

## Fichiers créés / modifiés

| Fichier | Action |
|---|---|
| `src/config/constants.js` | Modifié — suppression de `INVENTORY_MAX`, `VICTORY_TARGET`, `FUEL_DRAIN_RATE` ; ajout de `DIFFICULTIES` et `DEFAULT_DIFFICULTY` |
| `src/main.js` | Modifié — import et enregistrement de `DifficultyScene` |
| `src/scenes/DifficultyScene.js` | **Créé** — nouvel écran de sélection |
| `src/scenes/MenuScene.js` | Modifié — bouton JOUER → `DifficultyScene`, sous-titre générique |
| `src/scenes/GameScene.js` | Modifié — `init()`, paramètres dynamiques, HUD difficulté bas-gauche |
| `src/scenes/GameOverScene.js` | Modifié — `init()` étendu, bouton REJOUER transmet `difficulty`, texte dynamique |
| `src/scenes/VictoryScene.js` | Modifié — `init()` ajouté, bouton REJOUER ajouté, texte dynamique |

## Paramètres par difficulté implémentés

| Difficulté | Inventaire | Objectif | Drain carburant |
|---|---|---|---|
| Facile  (`easy`)   | 4 | 4  | 1.5/s |
| Moyen   (`medium`) | 3 | 6  | 3/s   |
| Difficile (`hard`) | 2 | 10 | 5/s   |

## Architecture — Data Flow

```
BootScene → MenuScene → DifficultyScene → GameScene(difficulty)
                                              ↓
                                    GameOverScene(delivered, killed, difficulty)
                                    VictoryScene(difficulty)
                                              ↓
                                    bouton REJOUER → GameScene(difficulty)  [sans repasser par DifficultyScene]
                                    bouton MENU   → MenuScene
```

## Assumptions & décisions

- `difficulty` est une chaîne `'easy' | 'medium' | 'hard'`, fallback `'medium'` partout si absent ou invalide
- Les constantes `INVENTORY_MAX`, `VICTORY_TARGET`, `FUEL_DRAIN_RATE` ont été **supprimées** de `constants.js` (remplacées par `DIFFICULTIES[key].xxx`)
- Le HUD en jeu affiche la difficulté active en bas à gauche (label discret en gris, style non-intrusif)
- `DifficultyScene` affiche les 3 stats (inventaire, objectif, drain) sous chaque bouton

## Tests

Pas de framework de test configuré dans ce projet. Voir la checklist manuelle ci-dessous.

## Checklist de vérification manuelle

- [ ] Lancer le jeu → BootScene → MenuScene
- [ ] Cliquer **JOUER** → DifficultyScene s'affiche avec 3 boutons et les stats
- [ ] Cliquer **FACILE** → partie démarre, HUD bas-gauche affiche "FACILE", inventaire max = 4, objectif = 4, carburant se consomme lentement
- [ ] Cliquer **MOYEN** → inventaire max = 3, objectif = 6, drain = 3/s
- [ ] Cliquer **DIFFICILE** → inventaire max = 2, objectif = 10, drain = 5/s
- [ ] Bouton ⌂ MENU dans DifficultyScene → retour à MenuScene
- [ ] Mourir en jeu → GameOverScene affiche le bon objectif selon la difficulté choisie
- [ ] Bouton REJOUER depuis GameOverScene → repart dans la même difficulté (vérifier HUD)
- [ ] Gagner en FACILE (4 livraisons) → VictoryScene affiche "4 astronautes sauvés !"
- [ ] VictoryScene : bouton REJOUER → repart dans la même difficulté
- [ ] VictoryScene : bouton MENU → retour à MenuScene, puis JOUER → DifficultyScene (nouvelle sélection)
- [ ] Redimensionner la fenêtre pendant DifficultyScene → mise en page correcte

## Limitations connues / suivis possibles

- Pas de mise en évidence visuelle (highlight) sur le bouton de la difficulté en cours de partie
- Pas de persistance de la difficulté préférée entre sessions (hors scope)
- Si l'utilisateur accède directement à `GameScene` (ex : via console Phaser), le fallback `'medium'` s'applique silencieusement

## Références

- `_project/features/difficulty-system/feature-analysis.md`
- `_project/features/difficulty-system/frontend-implementation-plan.md`
