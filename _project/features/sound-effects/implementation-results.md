# Résultats d'implémentation — Sound Effects

> **Date :** 28 avril 2026
> **Scope :** Frontend uniquement (Phaser 3, JS vanilla)
> **Statut :** Implémenté ✅

---

## Résumé

Ajout de 4 sons au jeu Orbital Rescue :
- **`alarm.mp3`** : boucle au survol du bouton "AUTO DESTRUCTION", s'arrête au désurvol ou à la destruction des boutons.
- **`oh-no.mp3`** : one-shot au survol du bouton "SACRIFIER".
- **`refuel.mp3`** : one-shot à chaque premier contact joueur/station (front montant).
- **`space-atmosphere.mp3`** : musique de fond en boucle pendant toute la `GameScene`, stoppée proprement au shutdown.

---

## Fichiers modifiés / créés

| Fichier | Type | Description |
|---------|------|-------------|
| `public/sounds/alarm.mp3` | Nouveau | Son d'alarme (hover AUTO DESTRUCTION) |
| `public/sounds/oh-no.mp3` | Nouveau | Son "oh no" (hover SACRIFIER) |
| `public/sounds/refuel.mp3` | Nouveau | Son de ravitaillement |
| `public/sounds/space-atmosphere.mp3` | Nouveau | Musique de fond |
| `src/scenes/BootScene.js` | Modifié | +4 `load.audio` dans `preload()` |
| `src/scenes/GameScene.js` | Modifié | Init sons, nettoyage shutdown, refuel, hover boutons urgence |

---

## Détail des changements code

### `src/scenes/BootScene.js`

Ajout dans `preload()` après les assets audio existants :

```js
this.load.audio('alarm',             'sounds/alarm.mp3');
this.load.audio('oh-no',             'sounds/oh-no.mp3');
this.load.audio('refuel',            'sounds/refuel.mp3');
this.load.audio('space-atmosphere',  'sounds/space-atmosphere.mp3');
```

### `src/scenes/GameScene.js`

**`create()`** — après `this._thrustSound = ...` :
```js
this._bgMusic    = this.sound.add('space-atmosphere', { loop: true });
this._bgMusic.play();
this._alarmSound = this.sound.add('alarm', { loop: true });
```

**`create()` — handler `shutdown`** :
```js
if (this._bgMusic)    { this._bgMusic.stop();   this._bgMusic.destroy();   }
if (this._alarmSound) { this._alarmSound.stop(); this._alarmSound.destroy(); }
```

**`update()`** — bloc contact station, avant rechargement carburant :
```js
this.sound.play('refuel');
```

**`_showEmergencyButtons()`** — après création des deux boutons :
```js
btnSelf.on('pointerover', () => {
  if (!this._alarmSound.isPlaying) this._alarmSound.play();
});
btnSelf.on('pointerout', () => this._alarmSound.stop());
btnSacrifice.on('pointerover', () => this.sound.play('oh-no'));
```

**`_hideEmergencyButtons()`** — au début de la méthode :
```js
if (this._alarmSound?.isPlaying) this._alarmSound.stop();
```

---

## Tests automatisés

Ce projet ne dispose pas de suite de tests automatisés (jeu Phaser 3 vanilla, pas de framework de test configuré). La vérification est manuelle.

---

## Checklist de vérification manuelle

- [ ] `npm run dev` démarre sans erreur dans la console navigateur
- [ ] La musique de fond (`space-atmosphere`) démarre dès le début de la partie et boucle sans interruption
- [ ] La musique s'arrête quand la partie se termine (mort, victoire, retour menu)
- [ ] La musique ne se superpose pas si on relance une partie
- [ ] Toucher la station joue `refuel` une seule fois par contact (pas en boucle à chaque frame)
- [ ] Toucher la station fonctionne toujours correctement (rechargement carburant + livraison astronautes)
- [ ] Vider le carburant fait apparaître les boutons d'urgence comme avant
- [ ] Survoler "AUTO DESTRUCTION" joue `alarm` en boucle
- [ ] Retirer la souris du bouton "AUTO DESTRUCTION" stoppe l'alarme
- [ ] Cliquer sur "AUTO DESTRUCTION" (autodestruction) stoppe aussi l'alarme
- [ ] Le carburant remonte (via sacrifice) stoppe aussi l'alarme (boutons détruits)
- [ ] Survoler "SACRIFIER" joue `oh-no` une fois
- [ ] Aucune erreur dans la console navigateur pendant toute la session

---

## Limitations connues / suites possibles

- **Autoplay navigateur** : la musique peut démarrer avec un léger décalage si l'`AudioContext` n'est pas encore débloqué. Phaser 3 gère cela automatiquement au premier clic/touch — comportement acceptable.
- **Volume** : tous les sons utilisent le volume par défaut Phaser (1.0). Aucun contrôle exposé à l'utilisateur (hors scope).
- **`oh-no` répété** : si le joueur survole rapidement "SACRIFIER" plusieurs fois, le son peut se superposer légèrement. Non bloquant, hors scope.

---

## Références

- [`_project/features/sound-effects/feature-analysis.md`](./feature-analysis.md)
- [`_project/features/sound-effects/frontend-implementation-plan.md`](./frontend-implementation-plan.md)
