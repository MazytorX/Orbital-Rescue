# Effets sonores et musique de fond

> Documentation fonctionnelle — voir aussi [implement.md](./implement.md) pour les détails techniques.

---

## Vue d'ensemble

Cette feature enrichit l'expérience sonore du jeu en ajoutant quatre sons contextuels qui réagissent aux événements du gameplay :

| Son | Fichier | Comportement |
|-----|---------|-------------|
| Alarme | `alarm.mp3` | Boucle en continu pendant le survol du bouton "AUTO DESTRUCTION" ; stoppe dès que la souris quitte le bouton |
| "Oh no" | `oh-no.mp3` | Joué une fois au survol du bouton "SACRIFIER" ; coupé au désurvol |
| Ravitaillement | `refuel.mp3` | Joué une seule fois à chaque contact avec la station spatiale |
| Ambiance spatiale | `space-atmosphere.mp3` | Musique de fond en boucle pendant toute la durée de la partie |

---

## Flux utilisateur

### Musique de fond

1. Le joueur clique sur "JOUER" et la `GameScene` se charge.
2. La musique d'ambiance démarre immédiatement en boucle.
3. Elle joue sans interruption jusqu'à la fin de la partie — que le joueur meure, gagne, ou revienne au menu.
4. La musique s'arrête proprement lors de la transition vers n'importe quel autre écran (Game Over, Victoire, Menu).
5. Si le joueur relance une partie, une nouvelle instance démarre sans superposition.

### Son de ravitaillement

1. Le joueur pilote sa fusée vers la station spatiale.
2. Au **premier contact** (front montant), `refuel.mp3` est joué une seule fois.
3. Tant que le joueur reste en contact, le son n'est pas rejoué.
4. Il se déclenche à nouveau au prochain contact distinct (le joueur s'éloigne puis revient).

> Le ravitaillement en carburant et la livraison d'astronautes ont lieu au même contact. Le son joue dans les deux cas, même si l'inventaire est vide.

### Sons des boutons d'urgence (carburant épuisé)

Quand le carburant atteint 0, deux boutons d'urgence apparaissent :

**Bouton "💥 AUTO DESTRUCTION"**
- Survol → `alarm.mp3` démarre en boucle.
- Désurvol → l'alarme s'arrête.
- Glissement vers le bouton "SACRIFIER" → l'alarme s'arrête, et si `oh-no.mp3` était encore en cours il est coupé avant.
- Clic (autodestruction) → l'alarme s'arrête avant la mort.

**Bouton "👨‍🚀 SACRIFIER"** *(visible si inventaire ≥ 1 astronaute)*
- Survol → `oh-no.mp3` joué une fois.
- Désurvol → le son est coupé immédiatement s'il est encore en cours.
- Glissement vers "AUTO DESTRUCTION" → `oh-no.mp3` est coupé, puis l'alarme démarre.

> Un seul son de bouton joue à la fois : glisser d'un bouton à l'autre coupe le son du bouton quitté avant de démarrer celui du bouton rejoint.

---

## Configuration

Aucune constante à ajuster. Les fichiers audio sont servis statiquement depuis `public/sounds/`.

| Fichier | Chemin |
|---------|--------|
| Alarme | `public/sounds/alarm.mp3` |
| "Oh no" | `public/sounds/oh-no.mp3` |
| Ravitaillement | `public/sounds/refuel.mp3` |
| Ambiance spatiale | `public/sounds/space-atmosphere.mp3` |

---

## Notes de déploiement

Aucune dépendance externe. Les fichiers MP3 doivent être présents dans `public/sounds/` avant le build. Ils sont chargés par la `BootScene` au démarrage du jeu.

> **Autoplay navigateur** : la musique de fond peut démarrer avec un très court délai si l'`AudioContext` n'est pas encore débloqué. Phaser 3 gère ce déverrouillage automatiquement au premier clic ou toucher de l'utilisateur — aucune action supplémentaire n'est nécessaire.

---

## Dépannage

| Symptôme | Cause probable | Solution |
|----------|---------------|----------|
| Aucun son en jeu | Fichiers MP3 absents de `public/sounds/` | Vérifier que les 4 fichiers sont présents ; contrôler la console réseau du navigateur (404 ?) |
| Musique de fond ne démarre pas | AudioContext bloqué avant le premier clic | Vérifier que le joueur a bien interagi avec la page avant le démarrage de la partie |
| Musique continue après la partie | Handler `shutdown` non déclenché | Régression dans `GameScene` — vérifier que `this.scene.start(...)` est bien appelé pour transitionner |
| Alarme ne s'arrête pas en glissant d'un bouton à l'autre | Listeners `pointerout` absents | Vérifier `_showEmergencyButtons()` dans `GameScene.js` |
| Son `refuel` joué plusieurs fois par contact | Utilisation de `_touchingStation` incorrecte | Vérifier la logique de front montant dans `GameScene.update()` |

---

## Limitations connues et améliorations futures

- **Pas de contrôle de volume** : tous les sons jouent au volume par défaut Phaser (100 %). Un futur bouton mute ou slider de volume nécessiterait d'exposer les références `_bgMusic` et `_alarmSound` à un éventuel gestionnaire audio.
- **Survols répétés rapides de "SACRIFIER"** : si le joueur survole et désurvole très rapidement, plusieurs instances de `oh-no.mp3` peuvent se lancer successivement (chaque `pointerover` en déclenche une nouvelle). Cela reste rare et non bloquant ; un cooldown temporel pourrait être ajouté si cela s'avère gênant en playtest.
- **Sons sur les autres écrans** : aucun son ni musique sur le menu, l'écran Game Over ou l'écran Victoire (hors scope v1).
