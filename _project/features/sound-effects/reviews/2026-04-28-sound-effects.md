# Rapport de revue — Sound Effects

> **Date :** 28 avril 2026
> **Type :** fromscratch
> **Reviewer :** Agent (review_and_dedup)

---

## Scope et inputs

**Fichiers lus :**
- `_project/features/sound-effects/feature-analysis.md`
- `_project/features/sound-effects/frontend-implementation-plan.md`
- `_project/features/sound-effects/implementation-results.md`
- `src/scenes/BootScene.js`
- `src/scenes/GameScene.js`
- `src/ui/button.js`

**Changements inspectés (git diff HEAD) :**
- `src/scenes/BootScene.js` : +4 lignes `load.audio`
- `src/scenes/GameScene.js` : +22 lignes (sons, cleanup, hover, refuel)
- `public/sounds/` : +4 fichiers MP3 copiés

---

## Résumé

L'implémentation est **conforme au plan**. Toutes les exigences fonctionnelles (FR-1 à FR-7) sont satisfaites. Les patterns Phaser existants (`_thrustSound`, `sound.play(...)`) sont respectés. Un problème pré-existant sur `_thrustSound` a été corrigé dans cette revue.

---

## Vérification des exigences fonctionnelles

| Exigence | Statut | Note |
|----------|--------|------|
| FR-1 — 4 `load.audio` dans BootScene | ✅ Implémenté | Lignes 69–72 de BootScene.js |
| FR-2 — `_bgMusic` loop dans create() | ✅ Implémenté | Lignes 95–96 de GameScene.js |
| FR-3 — `_bgMusic` stop au shutdown | ✅ Implémenté | Shutdown handler |
| FR-4 — `refuel` sur front montant station | ✅ Implémenté | Dans `if (touchingStation && !this._touchingStation)` |
| FR-5 — `alarm` loop hover AUTO DESTRUCTION | ✅ Implémenté | Guard `!isPlaying` + play/stop |
| FR-6 — `alarm` stop à la destruction des boutons | ✅ Implémenté | Début de `_hideEmergencyButtons()` |
| FR-7 — `oh-no` one-shot hover SACRIFIER | ✅ Implémenté | `pointerover` sur btnSacrifice |
| FR-8 — Compatibilité AudioContext désactivé | ✅ Couvert | Phaser gère nativement l'unlock |

---

## Problèmes trouvés

### [LOW — Corrigé] `_thrustSound` non stoppé au shutdown

**Description :** Avant cette revue, `_thrustSound` n'était pas explicitement arrêté dans le handler `shutdown`. Si le joueur appuyait sur Z ou S au moment où la victoire se déclenchait (`scene.start('VictoryScene')`), le son de propulsion continuait de jouer dans la `VictoryScene` (le `SoundManager` Phaser est global).

**Impact :** Le son de propulsion saignait dans l'écran de victoire — bug audio d'immersion faible mais incohérent avec le nettoyage propre des autres sons.

**Correction appliquée** dans le handler `shutdown` :
```js
if (this._thrustSound?.isPlaying) this._thrustSound.stop();
```

**Fichier :** `src/scenes/GameScene.js`

---

### [INFO — Pas de correction nécessaire] Double stop sur `_alarmSound` au shutdown

**Description :** Le handler `shutdown` appelle d'abord `_hideEmergencyButtons()` (qui stoppe `_alarmSound` si actif), puis appelle à nouveau `this._alarmSound.stop()`. Appel redondant mais inoffensif.

**Décision :** Aucune modification. Ce comportement défensif est volontaire et sans impact négatif.

---

## Analyse des cas limites

| Scénario | Comportement observé | Verdict |
|----------|---------------------|---------|
| Joueur touche station avec fuel=0 (boutons urgence affichés) | Frame N : refuel joué, fuel=FUEL_MAX. Frame N+1 : hide buttons → alarm stoppée | ✅ Correct |
| Resize fenêtre avec boutons urgence actifs | `_hideEmergencyButtons()` → alarm stoppée, `_showEmergencyButtons()` → boutons recréés, alarm repart uniquement sur prochain hover | ✅ Correct |
| Partie relancée après GameOver | Shutdown → bgMusic/alarmSound détruits. Nouveau create() → nouvelles instances | ✅ Pas de superposition |
| Victoire via station (thrustant) | Shutdown : `_thrustSound` stoppé (correction appliquée), `_bgMusic` stoppé | ✅ Propre |
| AUTO DESTRUCTION cliqué | `_killPlayer()` → `_hideEmergencyButtons()` → alarm stoppée | ✅ Correct |
| Survol rapide AUTO DESTRUCTION multiple fois | Guard `if (!this._alarmSound.isPlaying)` empêche les redémarrages parasites | ✅ Correct |

---

## Déduplication

Aucun code dupliqué introduit. Le pattern de nettoyage dans `shutdown` est cohérent avec les 3 sons à référence (`_thrustSound`, `_bgMusic`, `_alarmSound`). Pas d'abstraction prématurée nécessaire.

---

## Changements effectués dans cette revue

| Fichier | Modification |
|---------|-------------|
| `src/scenes/GameScene.js` | +1 ligne dans shutdown handler : stop `_thrustSound` si en cours |

---

## Recommandations sans modification de code

1. **Volume configurable (hors scope v1)** : si un contrôle de volume est ajouté ultérieurement, les références `_bgMusic` et `_alarmSound` sont déjà en place pour appliquer `setVolume()`.
2. **`oh-no` cooldown (hors scope)** : si le survol répété de "SACRIFIER" génère un artefact sonore perçu en playtest, ajouter un guard temporel (`if (this.time.now - this._lastOhNo > 500)`) dans le handler `pointerover`.
3. **Ceinture son/vibration mobile** : si le jeu est adapté en mobile, vérifier que l'`AudioContext` se débloque bien sur le premier tap (Phaser 3.60+ gère cela nativement).

---

## Comment vérifier

### Lancement
```bash
npm run dev
```

### Checklist manuelle
- [ ] Pas d'erreur dans la console navigateur au démarrage
- [ ] Musique de fond démarre dès le début de la partie, boucle sans coupure
- [ ] Musique stoppe à la mort, à la victoire et au retour menu
- [ ] Relancer une partie : pas de superposition de musique
- [ ] Toucher la station → son `refuel` (une fois par contact)
- [ ] Fuel = 0 → survoler "AUTO DESTRUCTION" → alarme en boucle
- [ ] Retirer la souris → alarme stoppe
- [ ] Cliquer "AUTO DESTRUCTION" → alarme stoppe avant la mort
- [ ] Carburant remonte (sacrifice) → boutons disparaissent, alarme stoppée
- [ ] Survoler "SACRIFIER" → `oh-no` joué une fois
- [ ] Victoire en thrustant → le son de propulsion ne continue pas dans VictoryScene (correction revue)

---

## Références

- [`feature-analysis.md`](../feature-analysis.md)
- [`frontend-implementation-plan.md`](../frontend-implementation-plan.md)
- [`implementation-results.md`](../implementation-results.md)
