# Feature Analysis — Sound Effects

## Overview

Enrichissement sonore du jeu **Orbital Rescue** (Phaser 3) par l'ajout de quatre sons contextuels :
- `alarm.mp3` : joué en boucle au survol du bouton "AUTO DESTRUCTION", s'arrête au désurvol.
- `oh no.mp3` : joué une fois au survol du bouton "SACRIFIER".
- `refuel.mp3` : joué à chaque contact du joueur avec la station (ravitaillement), qu'il y ait ou non des astronautes à bord.
- `Space Atmosphere.mp3` : musique de fond en boucle, active uniquement pendant la `GameScene`.

---

## User Flows

### Happy path — Musique de fond
1. Le joueur lance une partie (`GameScene.create()`).
2. La musique `space-atmosphere` démarre en boucle.
3. La musique continue pendant toute la partie.
4. Quand la scène se ferme (GameOver, Victory, retour menu, redémarrage), la musique s'arrête.

### Happy path — Son de ravitaillement
1. Le joueur s'approche de la station (fuel < FUEL_MAX ou fuel = 0, inventaire quelconque).
2. Le joueur entre en contact (`checkPlayerStation` → vrai, `_touchingStation` était faux).
3. Le son `refuel` est joué une seule fois (one-shot, pas en boucle).

### Happy path — Son bouton AUTO DESTRUCTION
1. Le carburant atteint 0, les boutons d'urgence apparaissent.
2. Le joueur passe la souris sur "AUTO DESTRUCTION".
3. Le son `alarm` démarre en boucle.
4. Le joueur retire la souris.
5. Le son `alarm` s'arrête.
6. Si le joueur clique (autodestruction), les boutons sont détruits → le son doit aussi s'arrêter.

### Happy path — Son bouton SACRIFIER
1. Le joueur passe la souris sur "SACRIFIER" (inventaire ≥ 1, bouton visible).
2. Le son `oh-no` est joué une fois.
3. Pas de comportement spécial au désurvol.

---

## Functional Requirements

| # | Exigence | Priorité |
|---|----------|----------|
| FR-1 | Charger les 4 nouveaux fichiers audio dans `BootScene.preload()` | Must |
| FR-2 | La musique de fond (`space-atmosphere`) démarre à `GameScene.create()` en mode loop | Must |
| FR-3 | La musique de fond s'arrête proprement lors du `shutdown` de `GameScene` | Must |
| FR-4 | Le son `refuel` est joué à chaque premier contact joueur/station (déclenchement sur front montant uniquement) | Must |
| FR-5 | Le son `alarm` est joué en boucle sur `pointerover` du bouton AUTO DESTRUCTION et stoppé sur `pointerout` | Must |
| FR-6 | Le son `alarm` est stoppé quand les boutons d'urgence sont détruits (`_hideEmergencyButtons`) | Must |
| FR-7 | Le son `oh-no` est joué une seule fois sur `pointerover` du bouton SACRIFIER | Must |
| FR-8 | Aucun des nouveaux sons ne démarre si le `SoundManager` est désactivé (silencieux) | Should |

---

## API Contracts (Phaser Sound Manager)

Toutes les interactions audio passent par `this.sound` (Phaser `BaseSoundManager`) :

| Opération | API Phaser |
|-----------|-----------|
| Chargement | `this.load.audio('key', 'sounds/file.mp3')` dans `BootScene.preload()` |
| Son one-shot | `this.sound.play('key')` |
| Son avec référence (loop, stop) | `const s = this.sound.add('key', { loop: true }); s.play(); s.stop();` |
| Arrêt propre à la fermeture de scène | `this.events.once('shutdown', () => { s.stop(); s.destroy(); })` |

---

## Data Model

Aucune donnée persistée. État purement en mémoire (runtime Phaser) :

| Variable | Type | Portée | Rôle |
|----------|------|--------|------|
| `this._bgMusic` | `Phaser.Sound.BaseSound` | `GameScene` | Référence à la musique de fond |
| `this._alarmSound` | `Phaser.Sound.BaseSound` | `GameScene` | Référence au son d'alarme (loop hover) |

Les sons one-shot (`refuel`, `oh-no`) sont joués via `this.sound.play()` sans conserver de référence.

---

## Business Rules and Validations

- **Refuel — front montant uniquement** : le son ne doit être joué qu'une fois par contact, pas à chaque frame. La logique existante `_touchingStation` (booléen, mis à jour en fin de `update()`) garantit déjà ce front montant — le son se branche sur la même condition.
- **Alarm — stop sur destruction des boutons** : `_hideEmergencyButtons()` détruit les objets Phaser mais ne gère pas les sons. Il faut y ajouter un arrêt explicite de `_alarmSound`.
- **Alarm — stop sur clic** : le callback du bouton AUTO DESTRUCTION appelle `_killPlayer()`. Comme `_hideEmergencyButtons()` est appelé dans `_killPlayer()`, l'arrêt de l'alarme y sera implicitement géré.
- **Musique de fond — pas de superposition** : si la `GameScene` est redémarrée (rejouer après GameOver), `shutdown` est appelé avant `create()`. La référence `_bgMusic` sera détruite au `shutdown`, une nouvelle instance sera créée au `create()` suivant. Pas de risque de double lecture.
- **Sons et boutons d'urgence** : les boutons d'urgence sont créés via `createButton()` qui expose déjà les events `pointerover` / `pointerout`. Les sons doivent être branchés **après** la création du bouton dans `_showEmergencyButtons()`, sans modifier `createButton()` (pas besoin d'un paramètre générique sound dans l'utilitaire).

---

## Non-Functional Requirements

| Critère | Exigence |
|---------|----------|
| Performance | Les fichiers doivent être copiés dans `public/sounds/` pour être servis statiquement (convention du projet). Aucun streaming. |
| Nommage des fichiers | Utiliser des noms sans espaces ni caractères spéciaux : `alarm.mp3`, `oh-no.mp3`, `refuel.mp3`, `space-atmosphere.mp3` |
| Compatibilité navigateur | MP3 standard, pas de format exotique. Phaser 3 gère nativement. |
| Volume | Pas de contrôle de volume exposé à l'utilisateur (out of scope). Volumes par défaut Phaser (1.0). |
| Nettoyage mémoire | Les sons avec référence (`_bgMusic`, `_alarmSound`) doivent être stoppés et détruits dans le handler `shutdown` de la `GameScene`. |

---

## Codebase Conventions to Follow

| Convention | Détail |
|-----------|--------|
| **Chargement des assets** | `BootScene.preload()` est le point unique de chargement. Ajouter les 4 entrées `this.load.audio(...)` dans le bloc audio existant (lignes 62–68). |
| **Pattern son avec loop** | Utiliser `this.sound.add('key', { loop: true })` et conserver la référence dans `this._xxx`, comme le fait `_thrustSound` (ligne 92 de `GameScene.js`). |
| **Pattern son one-shot** | Utiliser `this.sound.play('key')` directement, comme `success`, `splat`, `crash`, etc. |
| **Nettoyage scène** | Le handler `shutdown` via `this.events.once('shutdown', callback)` est déjà utilisé pour le Scale Manager. Y ajouter le `stop/destroy` des sons à référence. |
| **Boutons d'urgence** | Les sons hover se branchent avec `.on('pointerover', ...)` / `.on('pointerout', ...)` sur les objets retournés par `createButton()`, dans `_showEmergencyButtons()`. Ne pas modifier `createButton()`. |
| **Nommage fichiers sons** | Convention `kebab-case` sans espaces dans `public/sounds/`. |
| **Nommage clés Phaser** | Convention `kebab-case` : `'space-atmosphere'`, `'oh-no'`, `'refuel'`, `'alarm'`. |

---

## Files to Create / Modify

| Action | Fichier |
|--------|---------|
| Copier | `c:\Projects\workflowIA\alarm.mp3` → `public/sounds/alarm.mp3` |
| Copier | `c:\Projects\workflowIA\oh no.mp3` → `public/sounds/oh-no.mp3` |
| Copier | `c:\Projects\workflowIA\refuel.mp3` → `public/sounds/refuel.mp3` |
| Copier | `c:\Projects\workflowIA\Space Atmosphere.mp3` → `public/sounds/space-atmosphere.mp3` |
| Modifier | `src/scenes/BootScene.js` — ajouter 4 entrées `load.audio` |
| Modifier | `src/scenes/GameScene.js` — musique de fond, son refuel, sons hover boutons urgence |

---

## Out of Scope

- Contrôle du volume par l'utilisateur (bouton mute, slider).
- Effets sonores pour d'autres interactions (collecte d'astronautes, mort, victoire, explosion, inventaire plein).
- Chargement dynamique ou streaming audio.
- Musique de fond sur MenuScene, GameOverScene ou VictoryScene.
- Modification de la signature de `createButton()` pour y intégrer une option son générique.

---

## Open Questions and Assumptions

| # | Question / Hypothèse |
|---|----------------------|
| A1 | **Hypothèse** : les fichiers source (`alarm.mp3`, `oh no.mp3`, `refuel.mp3`, `Space Atmosphere.mp3`) sont valides et encodés en MP3 standard. |
| A2 | **Hypothèse** : le son `alarm` peut commencer depuis le début à chaque `pointerover` (pas de reprise depuis la position courante). |
| A3 | **Hypothèse** : si le joueur passe rapidement la souris plusieurs fois sur "AUTO DESTRUCTION", le son repart depuis le début à chaque `pointerover` (pas de guard contre le double démarrage). À vérifier si cela génère un artefact sonore. |
| A4 | **Question ouverte** : faut-il éviter de rejouer `oh-no` si le joueur survole "SACRIFIER" de manière répétée en moins d'une seconde ? → Hypothèse : non, comportement par défaut accepté. |
| A5 | **Hypothèse** : la musique de fond ne doit pas jouer sur la `MenuScene`. Confirmé par l'utilisateur. |
