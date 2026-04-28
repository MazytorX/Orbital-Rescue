# Résultats d'implémentation — Barre de carburant

## Résumé

La mécanique de carburant est entièrement implémentée :
- Barre visuelle en bas de l'écran (dégradé vert → orange → rouge)
- Consommation à chaque propulsion (Z ou S)
- Rechargement au contact de la station
- Boutons d'urgence "AUTO DESTRUCTION" et "SACRIFIER" quand le carburant atteint 0

**Scope :** frontend uniquement (jeu Phaser.js, pas de backend)

---

## Fichiers modifiés

| Fichier | Modifications |
|---------|--------------|
| `src/config/constants.js` | +2 constantes : `FUEL_MAX = 100`, `FUEL_DRAIN_RATE = 1.5` |
| `src/objects/Player.js` | +import `FUEL_MAX`, +champ `this.fuel = FUEL_MAX` |
| `src/scenes/GameScene.js` | Voir détail ci-dessous |

### Détail `GameScene.js`

| Zone | Changement |
|------|-----------|
| Imports | Ajout `createButton`, `FUEL_MAX`, `FUEL_DRAIN_RATE` |
| `create()` | Création `_fuelBarBg`, `_fuelBarFill`, `_fuelLabel`, `_emergencyButtons = null` ; shutdown listener étendu |
| `_onResize()` | Repositionnement label + barre + boutons d'urgence |
| `_drawFuelBarBg()` | Nouvelle méthode — dessine le fond gris de la barre |
| `_updateHUD()` | Redessine le remplissage coloré chaque frame ; met à jour la visibilité du bouton "SACRIFIER" |
| `update()` — propulsion | Ajout flag `hasFuel` ; consommation `FUEL_DRAIN_RATE * dt` ; clamping à 0 ; son bloqué si fuel = 0 |
| `update()` — boutons | Apparition/disparition des boutons d'urgence en fonction de `fuel` |
| `update()` — station | Rechargement `player.fuel = FUEL_MAX` au premier contact (même sans inventaire) |
| `_showEmergencyButtons()` | Nouvelle méthode — 2 boutons côte à côte, scrollFactor 0, depth 30 |
| `_hideEmergencyButtons()` | Nouvelle méthode — destroy + null |
| `_sacrificeAstronaut()` | Nouvelle méthode — inventory--, killed++, fuel +25 %, son splat |
| `_killPlayer()` | Appel `_hideEmergencyButtons()` en début de méthode |

---

## Hypothèses confirmées

| # | Hypothèse | Décision finale |
|---|-----------|----------------|
| Q1 | Z et S consomment tous les deux | Confirmé |
| Q3 | Sacrifier incrémente `killed` | Confirmé |
| Q4 | Seul "AUTO DESTRUCTION" si inventory = 0 | "SACRIFIER" masqué via `setVisible(false)`, présent dans le DOM mais invisible |
| Q5 | `FUEL_DRAIN_RATE = 1.5` | Valeur retenue (ajustable dans constants.js) |
| Q6 | Dégradé vert → orange → rouge | Implémenté (>50% vert, 25-50% orange, <25% rouge) |

---

## Tests

Ce projet ne dispose pas d'une infrastructure de tests automatisés (pas de Jest/Vitest configuré).

### Checklist de vérification manuelle

**Lancer le jeu :** `npm run dev` puis ouvrir http://localhost:5173

| # | Action | Résultat attendu |
|---|--------|-----------------|
| 1 | Démarrer une partie | Barre "CARBURANT" visible en bas de l'écran, pleine, verte |
| 2 | Maintenir Z appuyé | La barre se vide progressivement (~67 s pour vider) |
| 3 | Maintenir S appuyé | La barre se vide au même rythme que Z |
| 4 | Appuyer Q ou D seul | La barre ne bouge pas |
| 5 | Barre à ~40 % | Couleur passe à orange |
| 6 | Barre à ~20 % | Couleur passe à rouge |
| 7 | Barre atteint 0 | La propulsion s'arrête (pas de flamme), le son s'arrête, 2 boutons apparaissent |
| 8 | Fuel=0, inventaire=0 | Seul "AUTO DESTRUCTION" visible ("SACRIFIER" masqué) |
| 9 | Fuel=0, inventaire=1 | Les 2 boutons sont visibles côte à côte |
| 10 | Cliquer "AUTO DESTRUCTION" | Explosion + Game Over |
| 11 | Cliquer "SACRIFIER" (inv=1) | Compteur "PERDUS" +1, inventory passe à 0, carburant +25%, bouton "SACRIFIER" masqué |
| 12 | Sacrifier et carburant > 0 | Boutons disparaissent, propulsion disponible |
| 13 | Ramasser astronaute, aller à la station | Carburant rechargé à 100 % + livraison effectuée |
| 14 | Toucher station sans astronaute | Carburant rechargé à 100 %, aucun livraison comptée |
| 15 | Fuel=0, collision avec planète | Explosion normale, boutons disparus proprement (pas d'erreur console) |
| 16 | Redimensionner la fenêtre | Barre et boutons (si actifs) se repositionnent correctement |
| 17 | Rejouer après Game Over | Barre de carburant repart à 100 % |

---

## Limitations et suites possibles

- `FUEL_DRAIN_RATE = 1.5` est une valeur de départ à équilibrer après tests de jeu.
- Pas d'indicateur sonore "carburant faible" (hors scope).
- Pas d'animation de rechargement à la station (hors scope, rechargement instantané).
- Mode debug (fuel illimité) non implémenté (hors scope).

---

## Références

- [Feature analysis](_project/features/fuel-bar/feature-analysis.md)
- [Frontend implementation plan](_project/features/fuel-bar/frontend-implementation-plan.md)
