# Plan d'implémentation — Barre de carburant

## User Q&A

| Question | Réponse | Impact sur le plan |
|----------|---------|-------------------|
| Z et S consomment-ils tous deux du carburant ? | Oui, même taux | `FUEL_DRAIN_RATE` appliqué lors des deux inputs |
| Sacrifier un astronaute incrémente-t-il `killed` ? | Oui | `this.killed++` dans `_sacrificeAstronaut()` |
| Style visuel de la barre | Dégradé vert → orange → rouge | Couleur calculée selon `fuel / FUEL_MAX` |

---

## Fichiers modifiés (aucun nouveau fichier)

| Fichier | Nature de la modification |
|---------|--------------------------|
| `src/config/constants.js` | +2 constantes : `FUEL_MAX`, `FUEL_DRAIN_RATE` |
| `src/objects/Player.js` | +1 champ `fuel`, import de `FUEL_MAX` |
| `src/scenes/GameScene.js` | HUD barre, consommation, rechargement, boutons urgence |

---

## Tâches d'implémentation

### TÂCHE 1 — Constantes (`src/config/constants.js`)

Ajouter dans la section `// --- GAMEPLAY ---` :

```js
export const FUEL_MAX        = 100;   // capacité totale
export const FUEL_DRAIN_RATE = 1.5;   // unités/s (~67 s de propulsion continue pour vider)
```

---

### TÂCHE 2 — Champ `fuel` sur `Player` (`src/objects/Player.js`)

**Import à ajouter :**
```js
import { FUEL_MAX } from '../config/constants.js';
```

**Dans le constructeur**, après `this.inventory = 0;` :
```js
this.fuel = FUEL_MAX;
```

---

### TÂCHE 3 — Import des nouvelles constantes dans `GameScene`

Dans la liste d'imports de `constants.js` déjà présente, ajouter :
```js
FUEL_MAX,
FUEL_DRAIN_RATE,
```

---

### TÂCHE 4 — HUD : barre de carburant (`GameScene.create`)

**Après le bloc des trois textes HUD (`_hudInventory`, `_hudDelivered`, `_hudKilled`) :**

Créer le fond fixe, le remplissage dynamique et le label :

```js
// Fond de la barre (fixe — dessiné une fois)
this._fuelBarBg = this.add.graphics().setScrollFactor(0).setDepth(20);
this._fuelBarBg.fillStyle(0x333333, 0.85);
this._fuelBarBg.fillRect(
  this.scale.width / 2 - 110, this.scale.height - 32,
  220, 14
);
this._fuelBarBg.lineStyle(1, 0x555555, 0.9);
this._fuelBarBg.strokeRect(
  this.scale.width / 2 - 110, this.scale.height - 32,
  220, 14
);

// Remplissage dynamique (redessiné chaque frame)
this._fuelBarFill = this.add.graphics().setScrollFactor(0).setDepth(21);

// Label
this._fuelLabel = this.add
  .text(this.scale.width / 2, this.scale.height - 46, 'CARBURANT', {
    fontSize:  '12px',
    color:     '#AAAAAA',
    fontStyle: 'bold',
  })
  .setScrollFactor(0)
  .setDepth(20)
  .setOrigin(0.5, 0);
```

**Initialiser l'état des boutons d'urgence :**
```js
this._emergencyButtons = null;
```

---

### TÂCHE 5 — HUD : mise à jour de la barre (`GameScene._updateHUD`)

**Ajouter à la fin de `_updateHUD()` :**

```js
// Barre de carburant
const ratio      = this.player.fuel / FUEL_MAX;
const fillW      = Math.round(220 * ratio);
const barX       = this.scale.width / 2 - 110;
const barY       = this.scale.height - 32;

// Couleur dégradée selon le niveau
let fillColor;
if (ratio > 0.5)      fillColor = 0x00FF88;  // vert
else if (ratio > 0.25) fillColor = 0xFF9900;  // orange
else                   fillColor = 0xFF4444;  // rouge

this._fuelBarFill.clear();
if (fillW > 0) {
  this._fuelBarFill.fillStyle(fillColor, 1.0);
  this._fuelBarFill.fillRect(barX, barY, fillW, 14);
}

// Visibilité du bouton Sacrifier (si affiché)
if (this._emergencyButtons?.sacrifice) {
  this._emergencyButtons.sacrifice.setVisible(this.player.inventory > 0);
}
```

---

### TÂCHE 6 — Resize : repositionner barre et boutons (`GameScene._onResize`)

**Remplacer `_onResize()` entier :**

```js
_onResize() {
  const { width, height } = this.scale;

  // Textes HUD existants
  this._hudDelivered.setX(width - 16);
  this._hudKilled.setX(width / 2);

  // Fond de la barre (redessiné)
  this._fuelBarBg.clear();
  this._fuelBarBg.fillStyle(0x333333, 0.85);
  this._fuelBarBg.fillRect(width / 2 - 110, height - 32, 220, 14);
  this._fuelBarBg.lineStyle(1, 0x555555, 0.9);
  this._fuelBarBg.strokeRect(width / 2 - 110, height - 32, 220, 14);

  // Label carburant
  this._fuelLabel.setPosition(width / 2, height - 46);

  // Boutons urgence : repositionnement si présents
  if (this._emergencyButtons) {
    this._hideEmergencyButtons();
    this._showEmergencyButtons();
  }
}
```

---

### TÂCHE 7 — Consommation dans la boucle de jeu (`GameScene.update`)

**Remplacer le bloc thrust/brake actuel :**

```js
// Avant :
const thrustDir = this.player.rotation - Math.PI / 2;
const thrusting = this.keys.thrust.isDown;
const braking   = this.keys.brake.isDown;

if (thrusting) { ... }
if (braking)   { ... }
this.player.showFlame(thrusting);
```

**Par :**

```js
const thrustDir = this.player.rotation - Math.PI / 2;
const thrusting = this.keys.thrust.isDown;
const braking   = this.keys.brake.isDown;
const hasFuel   = this.player.fuel > 0;

if (thrusting && hasFuel) {
  this.player.velocity.x += Math.cos(thrustDir) * PLAYER_THRUST * dt;
  this.player.velocity.y += Math.sin(thrustDir) * PLAYER_THRUST * dt;
  this.player.fuel -= FUEL_DRAIN_RATE * dt;
}
if (braking && hasFuel) {
  this.player.velocity.x -= Math.cos(thrustDir) * PLAYER_THRUST * dt;
  this.player.velocity.y -= Math.sin(thrustDir) * PLAYER_THRUST * dt;
  this.player.fuel -= FUEL_DRAIN_RATE * dt;
}
this.player.fuel = Math.max(0, this.player.fuel);
this.player.showFlame(thrusting && hasFuel);
```

**Gestion du son (même bloc) :** ajouter `&& hasFuel` dans la condition :

```js
if ((thrusting || braking) && hasFuel && !this._thrustSound.isPlaying) {
  this._thrustSound.play();
} else if ((!thrusting && !braking || !hasFuel) && this._thrustSound.isPlaying) {
  this._thrustSound.stop();
}
```

**Après le clamping du carburant, gérer l'apparition/disparition des boutons d'urgence :**

```js
if (this.player.fuel <= 0 && !this._emergencyButtons) {
  this._showEmergencyButtons();
} else if (this.player.fuel > 0 && this._emergencyButtons) {
  this._hideEmergencyButtons();
}
```

---

### TÂCHE 8 — Rechargement à la station (`GameScene.update`, bloc collision station)

**Remplacer le bloc collision station actuel :**

```js
// Avant :
const touchingStation = this.collision.checkPlayerStation(this.player, this.station);
if (touchingStation && !this._touchingStation && this.player.inventory > 0) {
  this.delivered += this.player.inventory;
  this.player.inventory = 0;
  this._showCheckmark(this.station.x, this.station.y);
  this.sound.play('success');
  this._spawnAstronaut();
  if (this.delivered >= VICTORY_TARGET) {
    this.scene.start('VictoryScene');
    return;
  }
}
this._touchingStation = touchingStation;
```

**Par :**

```js
const touchingStation = this.collision.checkPlayerStation(this.player, this.station);
if (touchingStation && !this._touchingStation) {
  // Rechargement carburant (toujours, même sans astronautes à bord)
  this.player.fuel = FUEL_MAX;

  if (this.player.inventory > 0) {
    this.delivered += this.player.inventory;
    this.player.inventory = 0;
    this._showCheckmark(this.station.x, this.station.y);
    this.sound.play('success');
    this._spawnAstronaut();
    if (this.delivered >= VICTORY_TARGET) {
      this.scene.start('VictoryScene');
      return;
    }
  }
}
this._touchingStation = touchingStation;
```

---

### TÂCHE 9 — Nouvelle méthode `_showEmergencyButtons()` (`GameScene`)

```js
_showEmergencyButtons() {
  const { width, height } = this.scale;
  const cy = height - 70;   // au-dessus de la barre

  const btnSelf = createButton(
    this, width / 2 - 110, cy,
    '💥 AUTO DESTRUCTION',
    () => this._killPlayer(),
    { normal: '#FF4444', hover: '#FFFFFF', bg: '#330000' },
  ).setScrollFactor(0).setDepth(30);

  const btnSacrifice = createButton(
    this, width / 2 + 110, cy,
    '👨‍🚀 SACRIFIER',
    () => this._sacrificeAstronaut(),
    { normal: '#FFAA00', hover: '#FFFFFF', bg: '#332200' },
  ).setScrollFactor(0).setDepth(30)
   .setVisible(this.player.inventory > 0);

  this._emergencyButtons = { self: btnSelf, sacrifice: btnSacrifice };
}
```

---

### TÂCHE 10 — Nouvelle méthode `_hideEmergencyButtons()` (`GameScene`)

```js
_hideEmergencyButtons() {
  if (!this._emergencyButtons) return;
  this._emergencyButtons.self?.destroy();
  this._emergencyButtons.sacrifice?.destroy();
  this._emergencyButtons = null;
}
```

---

### TÂCHE 11 — Nouvelle méthode `_sacrificeAstronaut()` (`GameScene`)

```js
_sacrificeAstronaut() {
  if (this.player.inventory <= 0) return;
  this.player.inventory--;
  this.killed++;
  this.player.fuel = Math.min(FUEL_MAX, this.player.fuel + FUEL_MAX * 0.25);
  this.sound.play('splat');
}
```

> Note : le HUD et la gestion des boutons (disparition si fuel > 0) sont déjà couverts par les tâches 5 et 7.

---

### TÂCHE 12 — Nettoyage dans `_killPlayer()`

**Au début de `_killPlayer()`, juste avant `this.player.isAlive = false` :**

```js
this._hideEmergencyButtons();
```

---

### TÂCHE 13 — Nettoyage sur `shutdown` (`GameScene.create`)

**Mettre à jour le listener shutdown existant :**

```js
// Avant :
this.events.once('shutdown', () => this.scale.off('resize', this._onResize, this));

// Après :
this.events.once('shutdown', () => {
  this.scale.off('resize', this._onResize, this);
  this._hideEmergencyButtons();
});
```

---

## Ordre d'exécution recommandé

1. `constants.js` — TÂCHE 1
2. `Player.js` — TÂCHE 2
3. `GameScene.js` — TÂCHE 3 (imports)
4. `GameScene.js` — TÂCHE 4 (create : HUD bar)
5. `GameScene.js` — TÂCHE 5 (_updateHUD)
6. `GameScene.js` — TÂCHE 6 (_onResize)
7. `GameScene.js` — TÂCHE 7 (update : consommation + boutons)
8. `GameScene.js` — TÂCHE 8 (update : rechargement station)
9. `GameScene.js` — TÂCHE 9 (_showEmergencyButtons)
10. `GameScene.js` — TÂCHE 10 (_hideEmergencyButtons)
11. `GameScene.js` — TÂCHE 11 (_sacrificeAstronaut)
12. `GameScene.js` — TÂCHE 12 (_killPlayer)
13. `GameScene.js` — TÂCHE 13 (shutdown cleanup)

---

## Risques et points d'attention

| Risque | Mitigation |
|--------|-----------|
| Double déclenchement boutons si fuel revient à 0 après sacrifice | Géré par le check `!this._emergencyButtons` en TÂCHE 7 |
| Boutons non détruits si mort par collision pendant panne | `_hideEmergencyButtons()` dans `_killPlayer()` (TÂCHE 12) |
| Fuite mémoire sur restart de scène | Cleanup dans `shutdown` (TÂCHE 13) |
| Barre mal positionnée après resize | `_fuelBarBg` redessiné dans `_onResize()` (TÂCHE 6) |
| Son thrust continu si fuel = 0 pendant appui Z | Condition `&& hasFuel` ajoutée au son (TÂCHE 7) |
