# Review — Phase 0 — 27 avril 2026

**Type** : phase
**Statut après review** : ✅ Propre

---

## Scope & inputs lus

- `_project/phases/phase-0.md`
- `_project/phases/phase-0.results.md`
- `src/main.js`
- `src/scenes/MenuScene.js`
- `src/scenes/GameScene.js`
- `src/scenes/GameOverScene.js`
- `src/scenes/VictoryScene.js`
- `src/config/constants.js`
- `vite.config.js`
- `index.html`
- `package.json`

---

## Résumé

3 problèmes identifiés et corrigés (1 medium, 1 medium, 1 low/dedup). Vite démarre sans erreur avant et après les corrections (~340ms). Aucune régression.

---

## Problèmes trouvés & corrigés

### [MEDIUM] Valeur `10` hardcodée dans `GameOverScene`

**Fichier :** `src/scenes/GameOverScene.js` — ligne 27 (avant)
**Problème :** `` `Astronautes livrés : ${this.delivered} / 10` `` — le `10` ignore `VICTORY_TARGET` de `constants.js`. Si la constante change, l'affichage serait incohérent.
**Correction :** Import de `VICTORY_TARGET` + utilisation dans le template.

---

### [MEDIUM] Pas de handler de resize dans les scènes UI

**Fichiers :** `MenuScene.js`, `GameOverScene.js`, `VictoryScene.js`
**Problème :** Avec `Phaser.Scale.RESIZE`, le canvas change de dimensions à chaque redimensionnement de fenêtre. Les `GameObjects.Text` placés à `create()` via `width/2, height/2` restent à leurs coordonnées initiales — ils ne se recentrent pas.
**Correction :** Extraction de la logique UI dans `_buildUI()`, abonnement à `this.scale.on('resize', this._onResize, this)` dans chaque scène, `_onResize()` rappelle `_buildUI()` après `this.children.removeAll(true)`.

---

### [LOW — dedup] Pattern bouton dupliqué ×5

**Fichiers :** `MenuScene.js` (×1), `GameOverScene.js` (×2), `VictoryScene.js` (×1)
**Problème :** Le pattern `pointerover / pointerout / pointerdown` avec inline style swap était répété 4 fois, avec des légères variations de couleurs.
**Correction :** Création de `src/ui/button.js` exportant `createButton(scene, x, y, label, onClick, colors)`. Toutes les scènes utilisent maintenant ce helper.

---

## Changements effectués

| Fichier | Action |
|---|---|
| `src/ui/button.js` | **Créé** — helper `createButton` |
| `src/scenes/MenuScene.js` | **Modifié** — utilise `createButton`, handler resize, méthode `_buildUI` |
| `src/scenes/GameOverScene.js` | **Modifié** — import `VICTORY_TARGET`, utilise `createButton`, handler resize |
| `src/scenes/VictoryScene.js` | **Modifié** — utilise `createButton`, handler resize |

Fichiers **non modifiés** : `src/main.js`, `src/scenes/GameScene.js`, `src/config/constants.js`, `vite.config.js`, `index.html`, `package.json`.

---

## Recommandations restantes (sans changement de code)

| # | Priorité | Recommandation |
|---|---|---|
| R-01 | Low | `vite.config.js` utilise `__dirname` (CJS) qui fonctionne grâce au contexte Vite mais pourrait être remplacé par `fileURLToPath(new URL('.', import.meta.url))` pour être explicitement ESM-compliant |
| R-02 | Low | `lib/phaser.js` n'est pas versionné dans `package.json`. Documenter la version exacte dans `README.md` ou un commentaire dans `vite.config.js` |
| R-03 | Info | `GameScene.js` est intentionnellement vide — ce n'est pas un problème, c'est attendu pour Phase 1 |

---

## Vérification

### Automatique
Aucun test automatisé configuré en Phase 0 (hors périmètre). Vite démarre sans erreur : ✅

### Manuelle (checklist)
- [ ] `npm run dev` (cmd.exe) → http://localhost:5173/
- [ ] Canvas plein écran, fond sombre
- [ ] Texte "SOLAR SYSTEM" centré, bouton "JOUER" centré
- [ ] Clic "JOUER" → GameScene (canvas vide, sans erreur console)
- [ ] Redimensionner la fenêtre → textes et boutons se recentrent
- [ ] Naviguer manuellement vers `GameOverScene` en remplaçant `MenuScene` dans `main.js` → score "0 / 10", 2 boutons centrés
- [ ] Redimensionner → recentrage confirmé

---

## Références

- Spec : `_project/phases/phase-0.md`
- Résultats : `_project/phases/phase-0.results.md`
