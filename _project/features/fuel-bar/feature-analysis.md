# Feature Analysis — Barre de carburant

## Overview

La feature ajoute une mécanique de gestion du carburant à la fusée du joueur.
Le carburant se consomme à chaque impulsion de propulsion (avant/arrière). Lorsqu'il atteint zéro, la propulsion est bloquée et deux boutons d'urgence apparaissent. Le ravitaillement se fait en touchant la station orbitant autour de la Terre.

**Utilisateurs :** joueur unique, contrôles clavier (ZQSD).

---

## Flux utilisateurs

### Flux normal (carburant suffisant)
1. Le joueur appuie sur Z ou S → la fusée se propulse → le carburant diminue.
2. La barre de carburant (bas de l'écran, centre) se réduit visuellement en temps réel.
3. Le joueur touche la station → l'inventaire est vidé ET le carburant est rechargé à 100 %.

### Flux carburant épuisé — auto destruction
1. Le carburant atteint 0 → la propulsion est désactivée, la fusée continue de dériver.
2. Deux boutons apparaissent côte à côte, centrés en bas de l'écran (au-dessus de la barre vide).
3. Le joueur clique sur **"💥 AUTO DESTRUCTION"** → `_killPlayer()` est appelé → Game Over.

### Flux carburant épuisé — sacrifice d'astronaute
1. Même point de départ que ci-dessus, mais `player.inventory >= 1`.
2. Le bouton **"👨‍🚀 SACRIFIER"** est visible (sinon absent ou désactivé).
3. Le joueur clique → 1 astronaute retiré de l'inventaire, +25 % de carburant.
4. Si le carburant redevient > 0, les deux boutons disparaissent et la propulsion est de nouveau disponible.
5. Le joueur peut répéter l'opération tant que `inventory >= 1`.

### Variante : mort par autre cause pendant panne carburant
- `_killPlayer()` peut être appelé (collision planète, astéroïde…) avant que le joueur clique.
- Les boutons d'urgence doivent être détruits proprement lors du `_killPlayer()`.

---

## Exigences fonctionnelles

| # | Exigence |
|---|----------|
| F1 | `Player` possède un champ `fuel` initialisé à `FUEL_MAX`. |
| F2 | Le carburant diminue de `FUEL_DRAIN_RATE` (par seconde) tant que Z ou S est enfoncé. |
| F3 | Le carburant ne descend pas en dessous de 0. |
| F4 | Quand `fuel <= 0`, l'impulsion par Z/S est ignorée (la flamme ne s'affiche pas). |
| F5 | Quand `fuel <= 0`, deux boutons d'urgence apparaissent (une seule fois, pas de spam). |
| F6 | Le bouton "Sacrifier" n'est visible que si `player.inventory >= 1`. |
| F7 | Cliquer sur "Sacrifier" : `player.inventory -= 1`, `player.fuel += FUEL_MAX * 0.25`, clamping à `FUEL_MAX`. |
| F8 | Après un sacrifice, si `player.fuel > 0`, les boutons disparaissent et la propulsion est rétablie. |
| F9 | Toucher la station recharge le carburant à `FUEL_MAX` (rechargement instantané). |
| F10 | La barre de carburant est affichée en bas de l'écran, centrée horizontalement, via `setScrollFactor(0)`. |
| F11 | La barre est mise à jour chaque frame dans `_updateHUD()`. |
| F12 | Lors du `_killPlayer()`, les boutons d'urgence sont détruits s'ils existent. |
| F13 | Lors du `shutdown` de la scène, les boutons sont nettoyés (éviter fuites mémoire). |

---

## Contrats de données

Pas d'API réseau. Tout est local à la scène Phaser.

### Nouvelles constantes (`src/config/constants.js`)

| Constante | Type | Valeur proposée | Commentaire |
|-----------|------|-----------------|-------------|
| `FUEL_MAX` | number | `100` | Capacité totale de la barre |
| `FUEL_DRAIN_RATE` | number | `1.5` | Unités/seconde consommées pendant la propulsion (~67 s pour vider) |

### Modifications de `Player`

| Champ | Type | Valeur initiale |
|-------|------|-----------------|
| `fuel` | number | `FUEL_MAX` |

### État interne de `GameScene`

| Champ | Type | Rôle |
|-------|------|------|
| `_fuelBarBg` | `Phaser.GameObjects.Graphics` | Fond fixe de la barre (dessiné une fois dans `create`) |
| `_fuelBarFill` | `Phaser.GameObjects.Graphics` | Remplissage mis à jour chaque frame |
| `_emergencyButtons` | `{ self: Phaser.GameObjects.Text, sacrifice?: Phaser.GameObjects.Text } \| null` | Référence aux boutons d'urgence actifs (null si absents) |

---

## Règles métier et validations

- **Consommation symétrique :** Z (thrust avant) et S (frein arrière) consomment le carburant au même rythme — les deux constituent une "propulsion".
- **Pas de consommation en rotation seule :** Q et D ne consomment pas.
- **Sacrifice vs. victoire :** sacrifier un astronaute diminue `player.inventory` mais **n'incrémente pas `killed`** (ce n'est pas un échec de collecte, c'est une décision tactique).
- **Rechargement station :** la recharge se déclenche au premier contact (comme la livraison), pas à chaque frame. Utiliser le flag `_touchingStation` existant ou un flag dédié `_fuelRefilled` pour éviter le rechargement multiple par contact prolongé.
- **Boutons d'urgence :** ils ne doivent apparaître qu'une seule fois. Si `fuel` remonte à 0 après un sacrifice partiel qui l'avait ramené > 0, les boutons réapparaissent.
- **Clamping :** `fuel = Math.min(FUEL_MAX, fuel + FUEL_MAX * 0.25)` — on ne peut pas dépasser le max.

---

## Exigences non-fonctionnelles

- **Performance :** la barre est dessinée avec `Graphics.clear()` + `fillRect()` chaque frame — O(1), sans impact notable.
- **Cohérence visuelle :** la barre doit rester visible même quand la caméra suit le joueur dans le monde → `setScrollFactor(0)` obligatoire, comme les autres éléments HUD.
- **Résistance au resize :** les coordonnées de la barre et des boutons doivent être recalculées dans `_onResize()` (pattern déjà en place pour `_hudDelivered` et `_hudKilled`).

---

## Conventions de codebase à respecter

| Domaine | Convention |
|---------|-----------|
| **Constantes** | Toutes dans `src/config/constants.js`, exportées individuellement, `UPPER_SNAKE_CASE`, commentaire si non évident. |
| **Classes objets** | Étendent `Phaser.GameObjects.Container` ou `Phaser.GameObjects.Image`. Fichier dans `src/objects/`. |
| **HUD** | `setScrollFactor(0)`, `setDepth(20)`. Warnings au-dessus à `depth(25)`. |
| **Boutons interactifs** | Utiliser `createButton(scene, x, y, label, onClick, colors)` de `src/ui/button.js`. Couleurs normalisées : vert `#00FF88`/bg `#003322`, rouge `#FF4444`/bg `#330000`. |
| **Resize** | Toujours accrocher `this.scale.on('resize', this._onResize, this)` et nettoyer dans `this.events.once('shutdown', ...)`. |
| **Imports** | ES modules (import/export). Chemin relatif explicite avec extension `.js`. |
| **Graphiques** | `this.add.graphics()` pour les formes primitives. `clear()` + redessinage dans `update` pour les formes dynamiques. |
| **Nommage scène** | Méthodes privées prefixées `_`. État interne préfixé `_`. |
| **Son** | `this.sound.add(key, options)` dans `create`, `this.sound.play(key)` ponctuels. |
| **Tweens animations** | `this.tweens.add({ targets, ..., onComplete: () => obj.destroy() })` pour les effets visuels temporaires. |

---

## Hors scope

- Mode debug avec carburant illimité
- Power-ups ou sources de carburant autres que la station
- Recharge automatique avec le temps
- Indicateur sonore de carburant faible (non demandé)
- Animation de ravitaillement (rechargement instantané)

---

## Questions ouvertes et hypothèses

| # | Question / Hypothèse |
|---|----------------------|
| Q1 | **Hypothèse** : Z (thrust) et S (frein) consomment tous les deux du carburant au même taux `FUEL_DRAIN_RATE`. À confirmer si le frein doit être gratuit. |
| Q2 | **Hypothèse** : le rechargement à la station est instantané et total, déclenché au premier contact (flag `_touchingStation`). |
| Q3 | **Hypothèse** : sacrifier un astronaute n'incrémente pas le compteur `killed`. À confirmer. |
| Q4 | **Hypothèse** : si `player.inventory = 0` quand `fuel = 0`, seul le bouton "Auto destruction" est affiché (pas de bouton désactivé grisé). |
| Q5 | **Hypothèse** : `FUEL_DRAIN_RATE = 1.5` unités/s (vide en ~67 s de propulsion continue). La valeur est ajustable après tests. |
| Q6 | **À décider** : taille et style exact de la barre (largeur, hauteur, couleur remplissage, couleur fond). Proposition : 200 × 14 px, fond `#333333`, remplissage dégradé `#00FF88` → `#FF4444` selon niveau. |
| Q7 | **Hypothèse** : les boutons d'urgence sont positionnés juste au-dessus de la barre vide, centrés horizontalement, `setScrollFactor(0)`, `setDepth(21)`. |
