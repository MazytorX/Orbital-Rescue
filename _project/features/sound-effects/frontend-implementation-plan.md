# Plan d'implémentation — Sound Effects

> **Scope :** Frontend uniquement (Phaser 3, JS vanilla)
> **Basé sur :** `feature-analysis.md`
> **Statut :** Prêt pour implémentation

---

## User Q&A

| Question | Réponse utilisateur | Impact sur le plan |
|----------|--------------------|--------------------|
| La musique de fond démarre-t-elle au menu ou uniquement en partie ? | Uniquement pendant la `GameScene` | `_bgMusic.play()` dans `GameScene.create()` uniquement |
| La musique s'arrête-t-elle sur GameOver/Victory ? | Oui, dès que la `GameScene` se ferme | Stop dans le handler `shutdown` de `GameScene` |
| Le son `refuel` se déclenche-t-il à chaque contact station ou seulement en cas de livraison ? | À chaque contact (même sans astronautes) | Son joué dans le bloc `if (touchingStation && !this._touchingStation)` sans condition sur l'inventaire |

---

## Vue d'ensemble des changements

| # | Fichier | Type | Changement |
|---|---------|------|-----------|
| 1 | `public/sounds/alarm.mp3` | Nouveau fichier | Copie depuis `c:\Projects\workflowIA\alarm.mp3` |
| 2 | `public/sounds/oh-no.mp3` | Nouveau fichier | Copie depuis `c:\Projects\workflowIA\oh no.mp3` |
| 3 | `public/sounds/refuel.mp3` | Nouveau fichier | Copie depuis `c:\Projects\workflowIA\refuel.mp3` |
| 4 | `public/sounds/space-atmosphere.mp3` | Nouveau fichier | Copie depuis `c:\Projects\workflowIA\Space Atmosphere.mp3` |
| 5 | `src/scenes/BootScene.js` | Modification | +4 lignes `load.audio` dans `preload()` |
| 6 | `src/scenes/GameScene.js` | Modification | Musique de fond + son refuel + sons hover boutons urgence |

**Aucune modification de :** `src/ui/button.js`, `src/config/constants.js`, ni d'aucune autre scène.

---

## Étape 1 — Copie des fichiers audio

Copier les 4 fichiers source vers `public/sounds/` en les renommant en kebab-case sans espaces :

```
alarm.mp3           ← c:\Projects\workflowIA\alarm.mp3
oh-no.mp3           ← c:\Projects\workflowIA\oh no.mp3
refuel.mp3          ← c:\Projects\workflowIA\refuel.mp3
space-atmosphere.mp3 ← c:\Projects\workflowIA\Space Atmosphere.mp3
```

---

## Étape 2 — BootScene.js : chargement des assets audio

**Fichier :** `src/scenes/BootScene.js`

Dans `preload()`, **dans le bloc audio existant** (après la ligne `this.load.audio('incorrect', ...)`), ajouter 4 nouvelles lignes :

```js
// Sons d'urgence et ambiance
this.load.audio('alarm',             'sounds/alarm.mp3');
this.load.audio('oh-no',             'sounds/oh-no.mp3');
this.load.audio('refuel',            'sounds/refuel.mp3');
this.load.audio('space-atmosphere',  'sounds/space-atmosphere.mp3');
```

---

## Étape 3 — GameScene.js : 4 points de modification

### 3-A — Initialisation des sons à référence (dans `create()`)

**Où :** Juste après la ligne existante `this._thrustSound = this.sound.add('thrust', { loop: true });`

Ajouter :

```js
// Musique de fond (loop pendant toute la partie)
this._bgMusic = this.sound.add('space-atmosphere', { loop: true });
this._bgMusic.play();

// Son d'alarme (loop pendant survol du bouton AUTO DESTRUCTION)
this._alarmSound = this.sound.add('alarm', { loop: true });
```

### 3-B — Nettoyage au shutdown (dans le handler `shutdown`)

**Où :** Dans le callback `this.events.once('shutdown', () => { ... })` existant.

Remplacer le contenu du callback par :

```js
this.events.once('shutdown', () => {
  this.scale.off('resize', this._onResize, this);
  this._hideEmergencyButtons();
  // Nettoyage des sons à référence
  if (this._bgMusic)    { this._bgMusic.stop();    this._bgMusic.destroy();    }
  if (this._alarmSound) { this._alarmSound.stop();  this._alarmSound.destroy(); }
});
```

### 3-C — Son de ravitaillement (dans `update()`)

**Où :** Dans le bloc `if (touchingStation && !this._touchingStation) { ... }`, **au tout début du bloc**, avant la condition `if (this.player.inventory > 0)`.

Ajouter :

```js
// Son de ravitaillement (toujours, même sans astronautes à bord)
this.sound.play('refuel');
```

Le bloc `update()` au niveau station ressemble donc à :

```js
const touchingStation = this.collision.checkPlayerStation(this.player, this.station);
if (touchingStation && !this._touchingStation) {
  // Son de ravitaillement (toujours, même sans astronautes à bord)
  this.sound.play('refuel');

  // Rechargement carburant (toujours, même sans astronautes à bord)
  this.player.fuel = FUEL_MAX;

  if (this.player.inventory > 0) {
    // ... livraison astronautes (code existant inchangé)
  }
}
this._touchingStation = touchingStation;
```

### 3-D — Sons hover sur les boutons d'urgence (dans `_showEmergencyButtons()`)

**Où :** Dans `_showEmergencyButtons()`, après la création de `btnSelf` et `btnSacrifice`.

Ajouter les listeners sonores **après** les deux appels `createButton(...)` :

```js
// Son alarme : loop au survol, stop au désurvol
btnSelf.on('pointerover', () => {
  if (!this._alarmSound.isPlaying) this._alarmSound.play();
});
btnSelf.on('pointerout', () => this._alarmSound.stop());

// Son "oh no" : one-shot au survol
btnSacrifice.on('pointerover', () => this.sound.play('oh-no'));
```

**Note :** Le guard `!this._alarmSound.isPlaying` évite un double démarrage si Phaser émet plusieurs `pointerover` consécutifs.

### 3-E — Arrêt de l'alarme à la destruction des boutons (dans `_hideEmergencyButtons()`)

**Où :** Dans `_hideEmergencyButtons()`, **au début de la méthode** (avant les `destroy()`).

Ajouter :

```js
// Stopper l'alarme si elle tourne (cas : boutons détruits sans pointerout)
if (this._alarmSound?.isPlaying) this._alarmSound.stop();
```

---

## Ordre d'implémentation recommandé

1. **Copie des fichiers** (étape 1) — prérequis pour tester
2. **BootScene** (étape 2) — prérequis pour que Phaser charge les assets
3. **GameScene 3-A + 3-B** — musique de fond + nettoyage → testable immédiatement
4. **GameScene 3-C** — son refuel → testable en touchant la station
5. **GameScene 3-D + 3-E** — sons boutons urgence → testable en vidant le carburant

---

## Risques et points d'attention

| Risque | Mitigation |
|--------|-----------|
| Politique autoplay navigateur : le son peut être bloqué au démarrage | Phaser 3 gère le "AudioContext unlock" automatiquement au premier clic/touch ; la musique peut démarrer légèrement après le `create()` — comportement acceptable |
| Double instance `_bgMusic` si `GameScene` est démarrée deux fois sans shutdown | Le handler `shutdown` détruit la référence avant chaque nouveau `create()` ; pas de risque |
| L'alarme continue si le bouton est détruit sans passer par `_hideEmergencyButtons` | Tous les chemins de destruction passent par `_hideEmergencyButtons` (vérification dans le code existant) |
| `oh-no` rejoué en boucle si survol répété rapide | Comportement accepté (one-shot sans guard). Si besoin, ajouter un guard `if (!this.sound.get('oh-no')?.isPlaying)` |

---

## Critères de validation

- [ ] La musique de fond démarre dès le début de la partie et boucle.
- [ ] La musique s'arrête en quittant la `GameScene` (GameOver, Victory).
- [ ] Toucher la station joue `refuel` une seule fois par contact.
- [ ] Survoler "AUTO DESTRUCTION" quand fuel = 0 déclenche `alarm` en boucle.
- [ ] Retirer la souris du bouton stoppe l'alarme.
- [ ] Cliquer sur "AUTO DESTRUCTION" stoppe aussi l'alarme (via `_hideEmergencyButtons`).
- [ ] Survoler "SACRIFIER" joue `oh-no` une fois.
- [ ] Aucune fuite mémoire : pas de son fantôme après redémarrage de partie.
