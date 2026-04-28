# Phase 4 — Revue de code & déduplication — 2026-04-27

## Contexte

- **Type** : phase (dernière phase — v1)
- **Artefacts lus** : `_project/phases/phase-4.md`, `_project/phases/phase-4.results.md`
- **Code examiné** :
  - `src/scenes/MenuScene.js`
  - `src/scenes/GameOverScene.js`
  - `src/scenes/VictoryScene.js`
  - `src/scenes/GameScene.js` (ligne `_killPlayer` uniquement)
  - `src/ui/button.js` (référence — inchangé)

---

## Résumé

La Phase 4 est propre. Les 4 scènes UI appliquent maintenant un pattern identique et cohérent (`create → _buildUI + listener + cleanup`, `_onResize → _buildUI`). Aucun correctif de code n'est nécessaire.

**Zéro modification appliquée.**

---

## Vérifications passées sans problème

### Pattern resize / shutdown — cohérence sur toutes les scènes UI

Les 3 scènes de transition (Menu, GameOver, Victory) et la GameScene appliquent désormais le même pattern de nettoyage :

```js
create() {
  this._buildUI();
  this.scale.on('resize', this._onResize, this);
  this.events.once('shutdown', () => this.scale.off('resize', this._onResize, this));
}
_onResize() { this._buildUI(); }
```

Aucune fuite de listener possible quel que soit le nombre de parties jouées.

### `children.removeAll(true)` dans `_buildUI()`

Détruit correctement tous les Game Objects existants (paramètre `true`) avant reconstruction. Les listeners Phaser attachés aux Text/Button sont auto-supprimés par Phaser lors du `destroy()`. Aucun leak secondaire.

### `GameOverScene.init()` — valeurs par défaut sûres

```js
this.delivered = data?.delivered ?? 0;
this.killed    = data?.killed    ?? 0;
```

Robuste si la scène est démarrée sans données (ex : accès direct depuis un lien). `this.delivered` et `this.killed` sont disponibles avant `create()` → avant `_buildUI()` → aucun risque de `undefined` dans les chaînes de template.

### Ordre d'appel `killed++` dans `_explodeAstronaut()`

`killed` est incrémenté en première ligne de `_explodeAstronaut()`, avant tout tween. Si le joueur meurt pendant l'animation de l'astronaute, `_killPlayer()` lira la valeur déjà incrémentée → le Game Over affichera le bon compte. Correct.

### Espacement GameOverScene — 3 lignes de texte + 2 boutons

```
cy - 100 : GAME OVER (52 px)
cy -  20 : livrés    (24 px)   ← 80 px de marge avec le titre
cy +  18 : perdus    (20 px)   ← 38 px inter-ligne
cy +  75 : REJOUER             ← 57 px de marge
cy + 135 : MENU                ← 60 px inter-boutons
```

Espacements visuellement équilibrés pour 1920×1080 et 1280×720.

---

## Passe déduplication

### Pattern `create() / _onResize()` identique dans 3 scènes UI

Les 3 scènes partagent exactement :
```js
create() { this._buildUI(); this.scale.on(...); this.events.once(...); }
_onResize() { this._buildUI(); }
```

Une classe `BaseUIScene extends Phaser.Scene` pourrait factoriser ces 6 lignes. **Non appliqué** — pour 3 petits fichiers très lisibles, l'abstraction ajouterait de l'indirection sans gain de maintenabilité réel. La duplication est visible, localisée, et triviale à maintenir.

---

## Problèmes trouvés

Aucun.

---

## Modifications apportées

Aucune.

---

## Recommandations restantes (sans modification de code)

1. **[LOW] `BaseUIScene`** : si une 4ème scène UI est ajoutée, extraire le pattern `create/resize/shutdown` dans une classe de base.

2. **[LOW] `createButton` : `pointerdown` au lieu de `pointerup`** — pré-existant depuis Phase 0. Les clics se déclenchent au moment de l'appui, pas du relâché. Acceptable pour desktop, à revoir si le mobile est adressé.

3. **[INFO] Tests cross-browser T-4.4** : manuelle, à réaliser par le développeur (cf. checklist `phase-4.results.md`).

---

## Critères de sortie de phase — vérification

| Critère | Statut code | Vérification manuelle |
|---------|-------------|----------------------|
| GameOverScene affiche livrés ET perdus | ✅ | À tester |
| HUD se repositionne sur resize | ✅ (Phase 3) | À tester |
| Shutdown cleanup toutes scènes | ✅ | À tester (5 REJOUER consécutifs) |
| Aucune erreur console cycle complet | ✅ code | À tester |
| Cross-browser Chrome/Firefox/Edge | N/A — manuel | Checklist `phase-4.results.md` |

---

## Comment vérifier

```bash
npm run dev
```

Checklist manuelle complète : `_project/phases/phase-4.results.md` — sections T-4.3, T-4.4, T-4.2, T-shutdown.
