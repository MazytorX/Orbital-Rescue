# Barre de carburant

## Purpose
Ajouter une mécanique de gestion du carburant qui contraint le joueur à gérer sa propulsion et à ravitailler régulièrement à la station spatiale.

## Scope

### In scope
- Affichage d'une barre de carburant en bas de l'écran, centrée horizontalement
- Consommation du carburant à chaque impulsion de propulsion (rythme ni trop rapide ni trop lent)
- Rechargement complet de la barre au contact de la station orbitant autour de la Terre
- Lorsque le carburant atteint 0 :
  - La propulsion est désactivée (la fusée continue de dériver)
  - Deux boutons apparaissent côte à côte :
    - **Auto destruction** : le joueur explose → Game Over
    - **Sacrifier un astronaute** : visible uniquement si l'inventaire contient au moins 1 astronaute ; sacrifie 1 astronaute contre 25 % de carburant

### Out of scope
- Mode debug avec carburant illimité
- Power-ups ou autres sources de carburant que la station
- Recharge automatique avec le temps
