# Barre de carburant — Documentation technique

> Voir [main.md](./main.md) pour la documentation fonctionnelle.
>
> Artefacts source : [`_project/features/fuel-bar/`](../../../_project/features/fuel-bar/)

---

## Périmètre de la modification

Feature ajoutée from scratch. Aucun fichier créé ; 3 fichiers existants modifiés.

| Fichier | Nature |
|---------|--------|
| `src/config/constants.js` | +2 constantes |
| `src/objects/Player.js` | +1 champ d'état, +1 import |
| `src/scenes/GameScene.js` | Toute la logique HUD, consommation, rechargement, boutons d'urgence |

---

## Architecture & modules

```
src/
├── config/
│   └── constants.js          ← FUEL_MAX, FUEL_DRAIN_RATE
├── objects/
│   └── Player.js             ← this.fuel (état public)
└── scenes/
    └── GameScene.js          ← toute la logique carburant
        ├── create()          ← initialise _fuelBarBg, _fuelBarFill, _fuelLabel, _emergencyButtons
        ├── update()          ← consomme, clamp, déclenche boutons
        ├── _updateHUD()      ← redessine la barre chaque frame
        ├── _onResize()       ← repositionne barre + boutons
        ├── _drawFuelBarBg()  ← fond gris fixe (create + resize)
        ├── _showEmergencyButtons()
        ├── _hideEmergencyButtons()
        ├── _sacrificeAstronaut()
        └── _killPlayer()     ← appelle _hideEmergencyButtons()
```

---

## Constantes ajoutées

```js
// src/config/constants.js — section GAMEPLAY
export const FUEL_MAX        = 100;   // capacité totale
export const FUEL_DRAIN_RATE = ...;   // unités/s (ajustable — voir main.md)
```

---

## État du joueur

```js
// src/objects/Player.js
import { FUEL_MAX } from '../config/constants.js';

this.fuel = FUEL_MAX;   // champ public, lu et modifié par GameScene
```

---

## Chemins de code clés

### Consommation (chaque frame)

```
GameScene.update()
  → hasFuel = player.fuel > 0
  → si Z appuyé && hasFuel : velocity += thrust, fuel -= FUEL_DRAIN_RATE * dt
  → si S appuyé && hasFuel : velocity -= thrust, fuel -= FUEL_DRAIN_RATE * dt
  → fuel = Math.max(0, fuel)
  → showFlame(thrusting && hasFuel)
  → son propulsion : play si (Z||S) && hasFuel, stop sinon
  → si fuel <= 0 && !_emergencyButtons → _showEmergencyButtons()
  → si fuel > 0  && _emergencyButtons  → _hideEmergencyButtons()
```

### Rechargement à la station

```
GameScene.update()
  → touchingStation && !_touchingStation
      → player.fuel = FUEL_MAX
      → si inventory > 0 : livraison + son success + checkVictory
```

### Boutons d'urgence

```
_showEmergencyButtons()
  → createButton("💥 AUTO DESTRUCTION") → _killPlayer()
  → createButton("👨‍🚀 SACRIFIER")      → _sacrificeAstronaut()
       setVisible(inventory > 0)
  → _emergencyButtons = { self, sacrifice }

_sacrificeAstronaut()
  → inventory--
  → killed++
  → fuel = Math.min(FUEL_MAX, fuel + FUEL_MAX * 0.25)
  → sound.play('splat')
  (la disparition des boutons est gérée par la condition fuel > 0 dans update())

_hideEmergencyButtons()
  → self.destroy() + sacrifice.destroy()
  → _emergencyButtons = null
```

### Mise à jour HUD (chaque frame)

```
_updateHUD()
  → ratio = fuel / FUEL_MAX
  → fillW = Math.round(220 * ratio)
  → couleur : ratio > 0.5 → 0x00FF88 (vert)
              ratio > 0.25 → 0xFF9900 (orange)
              sinon        → 0xFF4444 (rouge)
  → _fuelBarFill.clear() + fillRect(barX, barY, fillW, 14)
  → _emergencyButtons?.sacrifice.setVisible(inventory > 0)
```

---

## Gestion des objets Phaser (lifecycle)

| Objet | Créé dans | Détruit dans |
|-------|-----------|--------------|
| `_fuelBarBg` (Graphics) | `create()` | automatique (fin de scène) |
| `_fuelBarFill` (Graphics) | `create()` | automatique |
| `_fuelLabel` (Text) | `create()` | automatique |
| `_emergencyButtons.self` (Text via createButton) | `_showEmergencyButtons()` | `_hideEmergencyButtons()` |
| `_emergencyButtons.sacrifice` (Text) | `_showEmergencyButtons()` | `_hideEmergencyButtons()` |

`_hideEmergencyButtons()` est appelé depuis :
- `_killPlayer()` — mort par collision
- Boucle `update()` — fuel remonte > 0 (après sacrifice ou rechargement)
- listener `shutdown` — fermeture/restart de scène

---

## HUD — géométrie de la barre

```
Barre de fond (gris) : x = width/2 - 110, y = height - 32, w = 220, h = 14 px
Remplissage (coloré) : même position, largeur = 220 * (fuel / FUEL_MAX)
Label "CARBURANT"    : centré à x = width/2, y = height - 46
Boutons d'urgence    : centrés à y = height - 95 (26 px de marge avec le label)
```

Tous les éléments HUD sont épinglés à l'écran via `setScrollFactor(0)` et `setDepth(20–30)`.

`_onResize()` repositionne chaque élément dynamiquement ; les boutons sont détruits et recréés pour recalculer leur position.

---

## Stratégie de test

Pas de suite de tests automatisés dans ce projet. Voir la checklist de vérification manuelle dans [`_project/features/fuel-bar/implementation-results.md`](../../../_project/features/fuel-bar/implementation-results.md).

**Commande de démarrage :**
```
npm run dev
```
puis ouvrir http://localhost:5173

---

## Considérations de performance

- `_fuelBarFill.clear()` + `fillRect()` est O(1) et sans impact notable à 60 fps.
- Les boutons d'urgence utilisent `setVisible()` (pas de destroy/recreate) pour la mise à jour de visibilité du bouton "SACRIFIER" — aucun coût d'allocation par frame.

---

## Considérations de sécurité

Jeu client-side uniquement. Pas de surface d'attaque réseau introduite par cette feature.

---

## Dette technique connue

| Élément | Impact | Action recommandée |
|---------|--------|-------------------|
| Z+S simultanés → double consommation | Faible (cas rare) | N'appliquer `fuel -= FUEL_DRAIN_RATE * dt` qu'une fois par frame même si les deux touches sont actives |
| Géométrie de la barre en littéraux (`220`, `14`, `32`) | Maintenabilité faible | Extraire vers `constants.js` si les dimensions évoluent |
