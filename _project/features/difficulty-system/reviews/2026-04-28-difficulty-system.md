# Review — Difficulty System
**Date :** 2026-04-28
**Type :** fromscratch
**Scope :** Frontend uniquement (jeu Phaser)

---

## Inputs lus

- `_project/features/difficulty-system/feature-analysis.md`
- `_project/features/difficulty-system/frontend-implementation-plan.md`
- `_project/features/difficulty-system/implementation-results.md`
- `src/config/constants.js`
- `src/main.js`
- `src/scenes/DifficultyScene.js`
- `src/scenes/MenuScene.js`
- `src/scenes/GameScene.js`
- `src/scenes/GameOverScene.js`
- `src/scenes/VictoryScene.js`

---

## Summary

L'implémentation est **complète et correcte**. Les 11 critères fonctionnels de la feature-analysis sont tous satisfaits. Deux problèmes de qualité (code mort + appel inutile dans la boucle de rendu) ont été corrigés pendant cette revue.

---

## Vérification des critères fonctionnels

| ID   | Exigence | Statut |
|------|----------|--------|
| FR-1 | `DifficultyScene` insérée entre `MenuScene` et `GameScene` | ✅ |
| FR-2 | 3 boutons de difficulté (Facile / Moyen / Difficile) | ✅ |
| FR-3 | Bouton retour `MenuScene` dans `DifficultyScene` | ✅ |
| FR-4 | Difficulté transmise via `scene.start('GameScene', { difficulty })` | ✅ |
| FR-5 | `GameScene.init()` lit et applique les paramètres | ✅ |
| FR-6 | `GameScene` transmet la difficulté à `GameOverScene` et `VictoryScene` | ✅ |
| FR-7 | Les deux scènes de fin reçoivent et mémorisent `difficulty` | ✅ |
| FR-8 | Bouton REJOUER relance `GameScene` avec la même difficulté | ✅ (les deux scènes) |
| FR-9 | `VictoryScene` a un bouton REJOUER (absent avant) | ✅ |
| FR-10 | HUD en jeu affiche la difficulté (bas gauche, label discret) | ✅ |
| FR-11 | Sous-titre `MenuScene` mis à jour (générique, sans chiffre fixe) | ✅ |

---

## Issues trouvés

### MEDIUM — `DEFAULT_DIFFICULTY` exportée mais jamais utilisée (code mort)
**Fichier :** `src/config/constants.js`
**Avant :** tous les fallbacks codaient `'medium'` en dur dans 4 endroits distincts
**Corrigé :** `DEFAULT_DIFFICULTY` importée dans `GameScene`, `GameOverScene`, `VictoryScene` et utilisée systématiquement

### LOW — `_hudDifficulty.setText()` appelé à chaque frame sans nécessité
**Fichier :** `src/scenes/GameScene.js` → `_updateHUD()`
**Problème :** la difficulté est immuable pendant une session ; setText à 60fps était du travail inutile
**Corrigé :** l'appel a été sorti de `_updateHUD()` et placé une seule fois dans `create()` juste avant le premier appel à `_updateHUD()`

---

## Changements effectués lors de cette revue

| Fichier | Changement |
|---|---|
| `src/scenes/GameScene.js` | Import `DEFAULT_DIFFICULTY` ; fallbacks `'medium'` → `DEFAULT_DIFFICULTY` (×2) ; setText difficulté sorti de `_updateHUD()` |
| `src/scenes/GameOverScene.js` | Import `DEFAULT_DIFFICULTY` ; fallback `'medium'` → `DEFAULT_DIFFICULTY` |
| `src/scenes/VictoryScene.js` | Import `DEFAULT_DIFFICULTY` ; fallback `'medium'` → `DEFAULT_DIFFICULTY` |

---

## Architecture & conventions

- ✅ Pattern scène (`constructor → create → _buildUI → _onResize + shutdown listener`) respecté partout, y compris dans la nouvelle `DifficultyScene`
- ✅ `createButton` utilisé systématiquement
- ✅ Palette de couleurs cohérente (vert Facile, orange Moyen, rouge Difficile)
- ✅ HUD difficulté : `setScrollFactor(0)`, `setDepth(20)`, repositionné dans `_onResize()`
- ✅ ESModules, nommage camelCase/PascalCase/UPPER_SNAKE_CASE respectés
- ✅ Fallback défensif `?? DEFAULT_DIFFICULTY` dans les 3 `init()` concernés

## Sécurité / robustesse

- ✅ Clé `difficulty` invalide → fallback sur `DEFAULT_DIFFICULTY` via `DIFFICULTIES[key] ?? DIFFICULTIES[DEFAULT_DIFFICULTY]`
- ✅ Absence de données au démarrage direct de `GameScene` (ex : console Phaser) → fallback silencieux sur medium

## Performance

- ✅ `DifficultyScene` est aussi légère que `MenuScene` (textes + boutons, zéro asset supplémentaire)
- ✅ Après refactoring : difficulté label mis à jour 1× seulement par session (plus dans la boucle de rendu à 60 fps)

---

## Recommandations restantes (sans modification de code)

1. **Mise en évidence de la difficulté active depuis les scènes de fin** — dans `GameOverScene` et `VictoryScene`, on pourrait afficher un petit label « Difficulté : DIFFICILE » pour rappeler le niveau joué. Non critique, purement cosmétique.
2. **Couleur de hover sur `DifficultyScene`** — actuellement le hover sur les boutons passe en `#FFFFFF` (défaut de `createButton`). Pour Difficile (rouge → blanc au hover), c'est ok. Pour Facile (vert → blanc), ok aussi. Pas de problème fonctionnel.

---

## Comment vérifier

### Lint
Aucun outil de lint/test configuré dans ce projet. Vérification : ouvrir la console navigateur pendant le jeu — zéro erreur JS attendu.

### Checklist manuelle
- [ ] `BootScene` → `MenuScene` → clic JOUER → `DifficultyScene`
- [ ] 3 boutons avec stats visibles sous chaque niveau
- [ ] Clic FACILE → partie avec inventaire 4, objectif 4, drain lent
- [ ] Clic MOYEN → inventaire 3, objectif 6, drain modéré
- [ ] Clic DIFFICILE → inventaire 2, objectif 10, drain rapide
- [ ] HUD bas-gauche affiche "FACILE" / "MOYEN" / "DIFFICILE"
- [ ] Mort → GameOverScene affiche le bon objectif
- [ ] REJOUER depuis GameOverScene → même difficulté (vérifier HUD)
- [ ] Victoire → VictoryScene affiche le bon chiffre ("4 astronautes sauvés !" en FACILE)
- [ ] REJOUER depuis VictoryScene → même difficulté
- [ ] MENU depuis VictoryScene/GameOverScene → MenuScene → JOUER → DifficultyScene (nouvelle sélection possible)
- [ ] Resize de la fenêtre sur DifficultyScene → mise en page correcte
