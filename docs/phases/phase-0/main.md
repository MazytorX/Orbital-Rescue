# Phase 0 — Setup projet

> Documentation opérationnelle · Solar System Game
> Voir aussi : [Implémentation technique](./implement.md)

---

## Vue d'ensemble

La Phase 0 établit l'environnement de développement complet du jeu **Solar System**. Elle ne contient aucune logique de jeu — son seul objectif est d'avoir une base solide et lançable sur laquelle construire les phases suivantes.

À l'issue de la Phase 0 :
- Le serveur de développement Vite est opérationnel (`npm run dev`)
- Phaser 3 est intégré et initialisé
- Les 4 scènes du jeu existent (dont 3 avec leur UI finale et 1 vide)
- Toutes les constantes de gameplay sont définies dans un fichier centralisé

---

## Écrans impactés

### MenuScene — Écran titre

Affiché au démarrage du jeu.

```
┌─────────────────────────────────┐
│                                 │
│         SOLAR SYSTEM            │  ← texte blanc, 48px
│                                 │
│         [▶  JOUER]              │  ← bouton vert → démarre GameScene
│                                 │
└─────────────────────────────────┘
```

**Comportement :** Clic sur "JOUER" → `this.scene.start('GameScene')`

---

### GameScene — Scène de jeu principale

**Vide en Phase 0.** Contenu ajouté en Phases 1–3.
Pour l'instant : canvas noir sans erreur.

---

### GameOverScene — Écran de défaite

Affiché quand le joueur touche une planète (câblé en Phase 2).
Reçoit `{ delivered: number }` via `scene.start('GameOverScene', data)`.

```
┌─────────────────────────────────┐
│                                 │
│           GAME OVER             │  ← texte rouge, 52px
│                                 │
│   Astronautes livrés : 3 / 10   │  ← score dynamique
│                                 │
│         [↺  REJOUER]            │  ← restart GameScene
│           [⌂  MENU]             │  ← retour MenuScene
│                                 │
└─────────────────────────────────┘
```

---

### VictoryScene — Écran de victoire

Affiché quand 10 astronautes ont été livrés (câblé en Phase 3).

```
┌─────────────────────────────────┐
│                                 │
│          VICTOIRE !             │  ← texte doré, 52px
│                                 │
│    10 astronautes sauvés !      │
│                                 │
│           [⌂  MENU]             │  ← retour MenuScene
│                                 │
└─────────────────────────────────┘
```

---

## Lancer le projet

> **Important :** Sur ce poste, utiliser **cmd.exe** (pas PowerShell) — la politique d'exécution PowerShell bloque les scripts npm.

```cmd
cd c:\Projects\workflowIA\SolarSystem
npm run dev
```

Ouvrir : http://localhost:5173/

Pour le build de production :
```cmd
npm run build
npm run preview
```

---

## Configuration

Aucune variable d'environnement requise. Toutes les constantes de jeu sont dans `src/config/constants.js`.

### Constantes principales

| Constante | Valeur | Rôle |
|---|---|---|
| `WORLD_WIDTH / WORLD_HEIGHT` | `3000 × 3000` | Taille de la scène de jeu |
| `VICTORY_TARGET` | `10` | Nombre d'astronautes à livrer pour gagner |
| `INVENTORY_MAX` | `2` | Capacité max de la fusée |
| `SPEED_THRESHOLD` | `150 px/s` | Vitesse max pour récupérer un astronaute sans explosion |
| `GRAVITY_CONSTANT` | `8000` | Intensité de la gravité (tunable) |
| `PLAYER_THRUST` | `120 px/s²` | Accélération de la fusée |
| `PLAYER_ROTATION_SPEED` | `2.5 rad/s` | Vitesse de rotation (Q/D) |

### Phaser local

Phaser 3 est inclus sous `lib/phaser.js` (build UMD officiel). Il est chargé via une `<script>` classique dans `index.html`, ce qui le rend disponible en tant que `window.Phaser`. Un wrapper ESM (`src/phaser-global.js`) l'expose comme default export, permettant aux sources d'écrire normalement `import Phaser from 'phaser'` grâce à l'alias Vite.

> **Pourquoi cette approche ?** Le bundle UMD n'expose pas de `default` export au sens ES module. Vite en mode ESM natif lève une `SyntaxError` si on tente de l'importer directement. Charger Phaser en `<script>` classique contourne ce problème sans nécessiter de plugin supplémentaire.

---

## Critères d'acceptation — Phase 0

| Critère | Statut |
|---|---|
| `npm run dev` se lance sans erreur | ✅ |
| Canvas plein écran, fond sombre | ✅ |
| `MenuScene` active au démarrage avec titre et bouton "JOUER" visibles | ✅ |
| 4 scènes enregistrées sans erreur | ✅ |
| `constants.js` avec toutes les constantes | ✅ |
| Structure de dossiers complète | ✅ |
| Textes et boutons se recentrent au resize | ✅ (corrigé en review) |
| Clic "JOUER" → transition vers `GameScene` sans erreur console | ✅ |

---

## Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| `npm run dev` échoue — "scripts désactivés" | PowerShell bloque les `.ps1` | Utiliser cmd.exe |
| Canvas blanc ou erreur Phaser au démarrage | `lib/phaser.js` manquant | Vérifier que `lib/phaser.js` existe dans `lib/` |
| `SyntaxError: does not provide an export named 'default'` | Import ESM direct du bundle UMD | Vérifier que `index.html` charge `lib/phaser.js` en `<script>` classique et que l'alias Vite pointe vers `src/phaser-global.js` |
| Textes/boutons invisibles, fond seul affiché | `this.scale.width/height` retourne 0 au démarrage | Vérifier que `width: window.innerWidth, height: window.innerHeight` sont présents dans la config Phaser de `main.js` |
| Textes absents ou décentrés après resize | Problème de handler resize | Vérifier que `this.scale.on('resize', ...)` est bien dans chaque scène |
| Erreur `__dirname is not defined` | Vite en mode ESM strict | Ajouter `fileURLToPath` dans `vite.config.js` (cf. R-01 dans la review) |

---

## Limitations connues

- **Phaser non versionné dans package.json** : `lib/phaser.js` est un fichier local. Si Phaser doit être mis à jour, le fichier doit être re-téléchargé manuellement depuis [phaser.io](https://phaser.io).
- **GameScene vide** : Intentionnel — implémentée en Phase 1.
- **Pas de tests automatisés** : Hors périmètre Phase 0. Ajoutés en Phase 4 (polish).
- **PowerShell bloqué** : Limitation du poste de développement, pas du projet.

---

## Liens

- [Documentation technique](./implement.md)
- [Spec de phase](_project/phases/phase-0.md)
- [Résultats d'implémentation](_project/phases/phase-0.results.md)
- [Rapport de review](_project/phases/phase-0-review-2026-04-27.md)
- [Analyse projet](_project/context/analysis.md)
