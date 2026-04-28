# Barre de carburant

> Documentation fonctionnelle — voir aussi [implement.md](./implement.md) pour les détails techniques.

---

## Vue d'ensemble

La mécanique de carburant contraint le joueur à gérer activement sa propulsion et à ravitailler régulièrement à la station spatiale. Elle ajoute une tension permanente au gameplay : chaque impulsion compte, et un mauvais dosage peut laisser la fusée à la dérive.

---

## Flux utilisateur

### Flux normal

1. Le joueur commence la partie avec la barre de carburant pleine (verte).
2. Chaque pression sur **Z** (propulsion avant) ou **S** (frein arrière) consomme du carburant.
3. La barre change de couleur selon le niveau restant :
   - **Vert** : > 50 %
   - **Orange** : 25 – 50 %
   - **Rouge** : < 25 %
4. En touchant la **station spatiale** (orbite autour de la Terre), le carburant est rechargé à 100 % instantanément — que le joueur ait des astronautes à livrer ou non.

### Carburant épuisé (fuel = 0)

1. La propulsion est désactivée. La fusée continue de dériver sous l'effet de la gravité.
2. Le son de propulsion s'arrête. La flamme disparaît.
3. Deux boutons apparaissent côte à côte, au-dessus de la barre vide :

| Bouton | Condition d'affichage | Effet |
|--------|-----------------------|-------|
| **💥 AUTO DESTRUCTION** | Toujours visible | Explosion de la fusée → Game Over |
| **👨‍🚀 SACRIFIER** | Visible si inventaire ≥ 1 astronaute | Sacrifie 1 astronaute (comptabilisé comme "perdu") et recharge 25 % de carburant |

4. Le joueur peut répéter le sacrifice tant qu'il a des astronautes à bord.
5. Dès que le carburant remonte au-dessus de 0, les boutons disparaissent et la propulsion est rétablie.

### Mort par autre cause pendant la panne

Si le joueur percute une planète, le Soleil ou la ceinture d'astéroïdes pendant que les boutons d'urgence sont affichés, ceux-ci sont détruits proprement avant le passage à l'écran Game Over.

---

## Configuration

| Constante | Fichier | Valeur par défaut | Description |
|-----------|---------|-------------------|-------------|
| `FUEL_MAX` | `src/config/constants.js` | `100` | Capacité maximale de la barre |
| `FUEL_DRAIN_RATE` | `src/config/constants.js` | *(réglable)* | Unités/seconde consommées pendant la propulsion. Formule : durée (s) = `FUEL_MAX / FUEL_DRAIN_RATE` |

**Exemples de valeurs pour `FUEL_DRAIN_RATE` :**

| Valeur | Durée de propulsion continue |
|--------|------------------------------|
| `1.5` | ~67 s |
| `3.33` | ~30 s |
| `5` | ~20 s |

---

## Notes de déploiement

Aucune dépendance externe. Modification en code uniquement dans `src/config/constants.js` pour ajuster le rythme de consommation.

---

## Dépannage

| Symptôme | Cause probable | Solution |
|----------|---------------|----------|
| La barre ne se vide pas | `FUEL_DRAIN_RATE` trop faible ou touches non reconnues | Vérifier la valeur et les bindings clavier dans `GameScene.create()` |
| Les boutons d'urgence n'apparaissent pas à 0 | Régression dans `update()` | Vérifier le bloc de gestion `_emergencyButtons` dans `GameScene.update()` |
| Les boutons persistent après rechargement à la station | `_hideEmergencyButtons()` non appelé | Vérifier que `player.fuel = FUEL_MAX` déclenche bien la disparition via la condition `fuel > 0` dans `update()` |
| La barre disparaît lors d'un resize | `_drawFuelBarBg()` non appelé dans `_onResize()` | Vérifier `GameScene._onResize()` |

---

## Limitations connues et améliorations futures

- Appuyer simultanément sur Z et S consomme le carburant **deux fois** (`2 × FUEL_DRAIN_RATE * dt`). Ce cas est rare en jeu normal mais pourrait être corrigé en n'appliquant la consommation qu'une seule fois par frame.
- Pas d'indicateur sonore de carburant faible (alerte à 25 % par exemple).
- Pas d'animation de rechargement à la station (instantané).
- Mode debug (carburant illimité) non implémenté.
