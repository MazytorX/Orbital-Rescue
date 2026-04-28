# Effets sonores — Documentation technique

> Voir [main.md](./main.md) pour la documentation fonctionnelle.
> Sources : [`_project/features/sound-effects/`](../../_project/features/sound-effects/)

---

## Périmètre du changement

| Fichier | Type | Description |
|---------|------|-------------|
| `public/sounds/alarm.mp3` | Ajout | Son d'alarme (hover AUTO DESTRUCTION) |
| `public/sounds/oh-no.mp3` | Ajout | Son "oh no" (hover SACRIFIER) |
| `public/sounds/refuel.mp3` | Ajout | Son de ravitaillement |
| `public/sounds/space-atmosphere.mp3` | Ajout | Musique de fond |
| `src/scenes/BootScene.js` | Modification | +4 entrées `load.audio` dans `preload()` |
| `src/scenes/GameScene.js` | Modification | Init, nettoyage, refuel, hover boutons urgence |

Aucune modification de : `src/ui/button.js`, `src/config/constants.js`, `MenuScene.js`, `GameOverScene.js`, `VictoryScene.js`.

---

## Architecture et modules

### Chargement des assets — `BootScene.preload()`

Tous les assets audio sont chargés dans `BootScene.preload()`, point unique de préchargement du projet. Les 4 nouvelles entrées suivent la convention existante :

```js
this.load.audio('alarm',             'sounds/alarm.mp3');
this.load.audio('oh-no',             'sounds/oh-no.mp3');
this.load.audio('refuel',            'sounds/refuel.mp3');
this.load.audio('space-atmosphere',  'sounds/space-atmosphere.mp3');
```

Les clés Phaser suivent la convention `kebab-case` déjà utilisée dans le projet.

### Gestion audio — `GameScene`

Deux stratégies Phaser coexistent, identiques à celles des sons existants :

| Stratégie | Sons | API |
|-----------|------|-----|
| Son avec référence (loop, stoppable) | `space-atmosphere`, `alarm` | `this.sound.add('key', { loop })` → référence `this._xxx` |
| Son one-shot (sans référence) | `refuel`, `oh-no` | `this.sound.play('key')` ou `this.sound.stopByKey('key')` |

---

## Chemins de code clés

### 1. Initialisation (dans `create()`)

```js
// Juste après this._thrustSound = this.sound.add('thrust', { loop: true })
this._bgMusic    = this.sound.add('space-atmosphere', { loop: true });
this._bgMusic.play();
this._alarmSound = this.sound.add('alarm', { loop: true });
```

`_bgMusic` démarre immédiatement. `_alarmSound` est créé mais ne joue pas encore — il attend le `pointerover` du bouton AUTO DESTRUCTION.

### 2. Nettoyage au shutdown

Le handler `shutdown` existant a été étendu :

```js
this.events.once('shutdown', () => {
  this.scale.off('resize', this._onResize, this);
  this._hideEmergencyButtons();
  if (this._thrustSound?.isPlaying) this._thrustSound.stop();   // correction pre-existing bug
  if (this._bgMusic)    { this._bgMusic.stop();   this._bgMusic.destroy();   }
  if (this._alarmSound) { this._alarmSound.stop(); this._alarmSound.destroy(); }
});
```

> `_thrustSound` bénéficie aussi de ce nettoyage : correction d'un bug pré-existant où le son de propulsion pouvait persister dans la `VictoryScene` si le joueur thrustait au moment de la victoire (découvert lors de la revue).

### 3. Son de ravitaillement (dans `update()`)

```js
const touchingStation = this.collision.checkPlayerStation(this.player, this.station);
if (touchingStation && !this._touchingStation) {
  this.sound.play('refuel');   // ← front montant garanti par la condition
  this.player.fuel = FUEL_MAX;
  // ... livraison astronautes
}
this._touchingStation = touchingStation;
```

Le front montant (`touchingStation && !this._touchingStation`) existait déjà pour le rechargement carburant. Le son se branche dessus sans aucune logique additionnelle.

### 4. Sons des boutons d'urgence (dans `_showEmergencyButtons()`)

Après la création des deux boutons via `createButton()`, des listeners sont ajoutés directement sur les objets retournés :

```js
// AUTO DESTRUCTION : alarme en boucle, exclusive avec oh-no
btnSelf.on('pointerover', () => {
  this.sound.stopByKey('oh-no');                              // coupe oh-no si en cours
  if (!this._alarmSound.isPlaying) this._alarmSound.play();  // démarre l'alarme
});
btnSelf.on('pointerout', () => this._alarmSound.stop());

// SACRIFIER : one-shot au survol, coupé au désurvol
btnSacrifice.on('pointerover', () => this.sound.play('oh-no'));
btnSacrifice.on('pointerout',  () => this.sound.stopByKey('oh-no'));
```

`createButton()` n'a pas été modifié — les sons restent une responsabilité de `GameScene`, pas de l'utilitaire générique.

### 5. Arrêt de l'alarme lors de la destruction des boutons (dans `_hideEmergencyButtons()`)

```js
_hideEmergencyButtons() {
  if (!this._emergencyButtons) return;
  if (this._alarmSound?.isPlaying) this._alarmSound.stop();  // ← ajout
  this._emergencyButtons.self?.destroy();
  this._emergencyButtons.sacrifice?.destroy();
  this._emergencyButtons = null;
}
```

Cette méthode est le point central de destruction des boutons, appelée dans tous les scénarios : carburant remonté, mort du joueur, resize, shutdown. L'arrêt de l'alarme y est donc centralisé.

---

## Stratégie de test

Pas de suite de tests automatisés dans ce projet. Vérification manuelle :

```bash
npm run dev
```

Checklist :
- [ ] Console navigateur : pas d'erreur au démarrage ni pendant la partie
- [ ] Musique de fond démarre dès le lancement d'une partie
- [ ] Musique stoppée à la mort, à la victoire, au retour menu
- [ ] Relancer une partie : pas de superposition de musique
- [ ] Contact station → `refuel` joué une fois (pas en boucle)
- [ ] Fuel = 0 → survol AUTO DESTRUCTION → alarme en boucle
- [ ] Quitter le bouton → alarme stoppe
- [ ] Glisser de SACRIFIER à AUTO DESTRUCTION → `oh-no` coupé, alarme démarre proprement
- [ ] Glisser d'AUTO DESTRUCTION à SACRIFIER → alarme stoppée, `oh-no` joué
- [ ] Clic AUTO DESTRUCTION → alarme stoppée avant l'explosion
- [ ] Sacrifice → carburant remonte → boutons disparaissent, alarme stoppée
- [ ] Victoire en thrustant → son de propulsion ne continue pas dans VictoryScene

---

## Considérations de performance

- Les 4 fichiers MP3 sont préchargés en mémoire dès le démarrage (dans `BootScene`). Leur taille totale (~2,5 Mo pour `space-atmosphere.mp3` + ~200 Ko pour les 3 autres) est négligeable pour un navigateur desktop.
- `_bgMusic` et `_alarmSound` sont créés une seule fois par session de jeu, pas à chaque frame.
- Les sons one-shot (`refuel`, `oh-no`) sont des instances temporaires gérées par Phaser ; elles se détruisent automatiquement à la fin de leur lecture.

---

## Considérations de sécurité

Sans objet (jeu client-only, pas de données utilisateur, pas d'API externe).

---

## Améliorations futures / dette technique

- **Contrôle de volume** : les références `_bgMusic` et `_alarmSound` sont prêtes pour un `setVolume()`. Un futur système de préférences audio pourrait les cibler directement.
- **Cooldown `oh-no`** : si le survol répété très rapide de "SACRIFIER" génère un artefact sonore en playtest, ajouter un guard temporel dans le handler `pointerover` :
  ```js
  btnSacrifice.on('pointerover', () => {
    if (this.time.now - (this._lastOhNo ?? 0) > 500) {
      this._lastOhNo = this.time.now;
      this.sound.play('oh-no');
    }
  });
  ```
- **Sons sur les autres scènes** : `MenuScene`, `GameOverScene` et `VictoryScene` n'ont aucune ambiance sonore (hors scope v1).
