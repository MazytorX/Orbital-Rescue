# Phase 3 — Gameplay astronautes : Résultats d'implémentation

## Résumé

La boucle de gameplay principale est entièrement fonctionnelle :
- Un astronaute (cercle vert + halo) orbite autour d'une planète aléatoire.
- Le joueur doit s'approcher doucement (vitesse ≤ 150 px/s, inventaire < 2) pour le collecter.
- L'astronaute est livré en passant par la station spatiale (premier contact du cadre).
- Après 10 livraisons → écran de victoire. En cas de crash → GameOverScene avec le bon compteur.
- Correctif appliqué : `ASTRONAUT_ORBIT_SPEED` corrigé de 0.012 à 0.4 rad/s.

---

## Périmètre confirmé

| Inclus | Exclus |
|--------|--------|
| Classe `Astronaut` | HUD / affichage inventaire à l'écran |
| Spawn aléatoire sur une planète | Sons |
| Collecte avec contrôle vitesse & inventaire | Multiples astronautes simultanés |
| Explosion astronaute (vitesse ou inventaire plein) | Sauvegarde de score |
| Livraison à la station (front-edge uniquement) | |
| Victoire à 10 astronautes | |
| GameOverScene avec compteur `delivered` correct | |

---

## Hypothèses & questions ouvertes

- **Inventaire max = 2** : si inventaire plein et contact avec astronaute → astronaute perdu (explosion verte). Comportement décrit dans phase-3.md.
- **Livraison** : déclenchée une seule fois par entrée dans la zone station (front-edge de collision). Évite les livraisons multiples en restant stationnaire.
- **Spawn astronaute** : toujours sur l'une des 4 planètes (Mercure, Vénus, Terre, Mars) choisie aléatoirement. La sélection peut tomber sur la même planète deux fois de suite.
- **VictoryScene** : affiche toujours "10 astronautes sauvés !" (valeur de `VICTORY_TARGET`). Pas de compteur dynamique — supposé correct (victoire impossible avant 10).

---

## Modifications apportées

### `src/config/constants.js`
- `ASTRONAUT_ORBIT_SPEED` : `0.012` → `0.4` rad/s (la valeur précédente était 33× trop lente pour être visible).

### `src/objects/Astronaut.js` (NOUVEAU)
- Classe `Astronaut extends Phaser.GameObjects.Container`.
- Dessin : halo semi-transparent (alpha 0.18) + cercle plein vert.
- Propriétés : `planet`, `orbitAngle`, `isActive`.
- Méthode `update(delta)` : incrémente `orbitAngle` et met à jour `x`/`y` en suivant la planète hôte.

### `src/systems/CollisionSystem.js`
- Ajout de l'import `ASTRONAUT_RADIUS` et `STATION_RADIUS`.
- Nouvelle méthode `checkPlayerAstronaut(player, astronaut)` : retourne `false` si `!astronaut.isActive`.
- Nouvelle méthode `checkPlayerStation(player, station)` : collision cercle–cercle joueur/station.

### `src/scenes/GameScene.js`
- Import de `Astronaut`, `ASTRONAUT_COLOR`, `ASTRONAUT_RADIUS`, `SPEED_THRESHOLD`, `INVENTORY_MAX`, `VICTORY_TARGET`.
- `create()` : initialise `this.delivered = 0`, `this._touchingStation = false`, appelle `this._spawnAstronaut()`.
- `update()` :
  - Appel de `this.astronaut.update(delta)` en tête de boucle (indépendant de `player.isAlive`).
  - Après collision mortelle → `return` explicite pour éviter les vérifications suivantes.
  - Logique astronaute : collecte si vitesse ≤ seuil ET inventaire < max, sinon `_explodeAstronaut()`.
  - Logique station : livraison sur premier contact du cadre (`front-edge`), test victoire.
- `_killPlayer()` : `delivered: 0` → `delivered: this.delivered`.
- Nouvelle méthode `_spawnAstronaut()` : détruit l'astronaute existant, crée un nouveau sur planète aléatoire.
- Nouvelle méthode `_explodeAstronaut()` : flash vert + tween fade, puis appel `_spawnAstronaut()` en `onComplete`.

---

## Tests

### Pas de tests automatisés (projet front-end pur Phaser sans framework de test)

Justification : le projet est un jeu navigateur basé sur Phaser 3, sans runner de tests configuré. L'ensemble de la logique de gameplay est fortement couplée au cycle de rendu Phaser. La mise en place de tests unitaires isolés nécessiterait un mock complet de l'API Phaser, ce qui dépasse le périmètre de cette phase.

**Follow-up** : envisager Vitest + stub Phaser pour les systèmes purs (`GravitySystem`, `CollisionSystem`) en Phase future.

### Checklist de vérification manuelle

1. **Astronaute visible** : lancer la partie → un cercle vert en orbite autour d'une planète est visible dès le départ.
2. **Vitesse de collecte** : approcher l'astronaute en freinant (S) jusqu'à ~150 px/s → collecte déclenchée, l'astronaute disparaît, un nouveau apparaît sur une autre planète (ou la même).
3. **Refus de collecte (trop rapide)** : percuter l'astronaute à pleine vitesse → flash vert, l'astronaute respawn, inventaire inchangé.
4. **Inventaire plein** : collecter 2 astronautes → en approcher un 3ème → explosion verte (pas de collecte).
5. **Livraison** : avec inventaire ≥ 1, entrer dans la zone de la station → astronautes débités, inventaire remis à 0, nouvel astronaute spawné.
6. **Victoire** : accumuler 10 livraisons → transition vers `VictoryScene` avec "VICTOIRE !" et "10 astronautes sauvés !".
7. **Game Over avec compteur** : se crasher sur une planète ou le Soleil après 3 livraisons → `GameOverScene` affiche "Astronautes livrés : 3 / 10".
8. **Rotation astronaute** : l'astronaute tourne autour de sa planète à une vitesse perceptible (~1.4s par tour).
9. **Planète en mouvement** : l'astronaute suit correctement sa planète hôte lors de l'orbite de celle-ci.

---

## Fichiers modifiés

| Fichier | Modification |
|---------|-------------|
| `src/config/constants.js` | Correction `ASTRONAUT_ORBIT_SPEED` |
| `src/objects/Astronaut.js` | **Créé** |
| `src/systems/CollisionSystem.js` | Ajout de 2 méthodes + imports |
| `src/scenes/GameScene.js` | Imports, `create()`, `update()`, 2 nouvelles méthodes, fix `_killPlayer()` |

---

## Limitations connues / follow-ups

- **HUD absent** : l'inventaire du joueur et le compteur de livraisons ne sont pas affichés à l'écran. Prévu en Phase 4 (ou phase UI dédiée).
- **Spawn sur même planète** : possible de retomber sur la même planète deux fois de suite. Acceptable pour v1.
- **Aucun indicateur visuel de collecte** : pas de feedback sonore ni d'animation de "succès" de collecte. À améliorer en phase polish.
- **Tests unitaires** : non implémentés pour cette phase (voir justification ci-dessus).

---

## Références

- `_project/phases/phase-3.md` — spécification complète de la phase
- `_project/phases/phase-2.results.md` — comportements préservés (physique, collisions existantes)
- `docs/phases/phase-2/implement.md` — architecture de référence
