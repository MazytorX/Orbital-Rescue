# Phase 4 — Documentation technique

> Voir aussi : [Documentation opérationnelle](./main.md)

---

## Périmètre

Finalisation v1 : enrichissement de l'écran Game Over (score `killed`), polish des 3 scènes UI (Menu, GameOver, Victory), et harmonisation du pattern de gestion du cycle de vie (resize + shutdown cleanup) sur toutes les scènes.

---

## Fichiers modifiés

```
src/
└── scenes/
    ├── GameScene.js       ← MODIFIÉ — killed transmis à GameOverScene
    ├── MenuScene.js       ← MODIFIÉ — sous-titre + shutdown cleanup
    ├── GameOverScene.js   ← MODIFIÉ — score killed + layout + shutdown cleanup
    └── VictoryScene.js    ← MODIFIÉ — félicitations + bouton doré + shutdown cleanup
```

Aucun fichier créé. Aucune constante ajoutée.

---

## Architecture — Pattern cycle de vie UI (harmonisé)

Toutes les scènes UI appliquent désormais le même pattern :

```js
create() {
  this._buildUI();
  this.scale.on('resize', this._onResize, this);
  this.events.once('shutdown', () => this.scale.off('resize', this._onResize, this));
}

_buildUI() {
  this.children.removeAll(true);   // détruit les objets existants avant reconstruction
  // ... construction du layout ...
}

_onResize() { this._buildUI(); }
```

**Pourquoi `children.removeAll(true)` ?** Le paramètre `true` appelle `.destroy()` sur chaque enfant. Phaser supprime alors automatiquement les listeners d'interaction (hover, click) attachés aux Text/Button. Sans ce `true`, les listeners des anciens objets s'accumuleraient à chaque resize.

**Pourquoi le shutdown cleanup ?** `this.scale` est le Scale Manager global (singleton du jeu). Les listeners enregistrés dessus survivent à la fermeture de la scène si on ne les retire pas explicitement. Sans cleanup : à chaque REJOUER, un nouveau listener s'accumule, et les callbacks de l'ancienne scène appellent `.setX()` / `_buildUI()` sur des objets détruits → erreur silencieuse.

---

## Changements détaillés

### `GameScene._killPlayer()` — transmission de `killed`

**Avant :**
```js
this.scene.start('GameOverScene', { delivered: this.delivered });
```

**Après :**
```js
this.scene.start('GameOverScene', { delivered: this.delivered, killed: this.killed });
```

`this.killed` est toujours un nombre entier ≥ 0, initialisé à `0` dans `create()` et incrémenté dans `_explodeAstronaut()` avant tout tween.

---

### `GameOverScene` — layout 3 lignes

**`init(data)` mis à jour :**
```js
init(data) {
  this.delivered = data?.delivered ?? 0;
  this.killed    = data?.killed    ?? 0;
}
```

Les valeurs par défaut `?? 0` protègent contre un démarrage direct de la scène sans données.

**Layout `_buildUI()` (positions relatives à `cy`) :**

| Élément | Position | Style |
|---------|----------|-------|
| `GAME OVER` | `cy - 100` | 52 px, rouge `#FF4444`, bold |
| `Astronautes livrés : X / 10` | `cy - 20` | 24 px, vert `#00FF88` |
| `Astronautes perdus : X` | `cy + 18` | 20 px, rouge clair `#FF6666` |
| Bouton REJOUER | `cy + 75` | vert `#00FF88` |
| Bouton MENU | `cy + 135` | gris `#AAAAAA` |

---

### `MenuScene` — sous-titre contextuel

Ajout d'un texte `'Sauvez 10 astronautes perdus dans le système solaire'` (16 px, gris `#AAAAAA`) entre le titre et le bouton. Le bouton JOUER est décalé à `cy + 50` pour équilibrer l'espace vertical.

---

### `VictoryScene` — polish

- Texte de félicitations (`'Félicitations, mission accomplie !'`, 16 px, gris) ajouté sous le compteur.
- Bouton MENU recolorisé en doré (`#FFD700` / fond `#332200`) pour cohérence avec le titre doré.
- Bouton repositionné à `cy + 80` pour tenir compte du texte supplémentaire.

---

## Robustesse

### Guard `init()` avec `?? 0`

Si `GameOverScene` est démarrée sans données (accès direct, erreur de routing), `this.delivered` et `this.killed` valent `0` au lieu de déclencher une erreur sur `undefined`. Les chaînes de template affichent `0` proprement.

### Idempotence de `_buildUI()`

`_buildUI()` peut être appelée N fois sans effet de bord :
1. `children.removeAll(true)` efface proprement l'état précédent
2. Tout l'état nécessaire (`this.delivered`, `this.killed`) est lu depuis des propriétés de l'instance, stables entre appels

---

## Tests

Aucun test automatisé — jeu solo Phaser sans framework configuré.

Éléments à vérifier manuellement après toute modification des scènes UI :

1. Game Over avec `killed = 0` et `killed > 0` → affichage correct dans les deux cas
2. Resize pendant GameOver → textes et boutons se recentrent
3. REJOUER 5 fois → aucune erreur console, aucune croissance mémoire anormale
4. Cross-browser : Chrome, Firefox, Edge (checklist `phase-4.results.md`)

---

## Performance

| Élément | Coût | Note |
|---------|------|------|
| `_buildUI()` | ~12 créations d'objets | Appelé seulement sur `create()` et resize — négligeable |
| `children.removeAll(true)` | O(n) destroy | n ≤ 6 objets — instantané |
| Scale listener | Événement | Enregistré une fois, retiré au shutdown |

---

## Déduplication — décision documentée

Le pattern `create / _onResize / shutdown` est identique dans les 3 scènes UI. Une classe `BaseUIScene extends Phaser.Scene` factoriserait ~6 lignes par scène. **Non extrait** pour v1 : coût d'indirection > bénéfice pour 3 fichiers de 50 lignes. À reconsidérer si une 4ème scène UI est ajoutée.

---

## Liens

- [Documentation opérationnelle](./main.md)
- [Spec de phase](../../../_project/phases/phase-4.md)
- [Résultats](../../../_project/phases/phase-4.results.md)
- [Review](../../../_project/phases/phase-4-review-2026-04-27.md)
- [Phase 3 technique](../phase-3/implement.md)
