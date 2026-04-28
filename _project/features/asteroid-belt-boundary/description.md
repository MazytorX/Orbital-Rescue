# Asteroid Belt Boundary

## Purpose
Ajouter une ceinture d'astéroïdes circulaire qui délimite le bord visible de la map.
Elle empêche le joueur de s'éloigner trop loin du système solaire et le tue instantanément (game over) s'il touche un astéroïde.

## Scope

### In scope
- Ceinture circulaire positionnée au bord de la zone de jeu visible (autour de l'ensemble Soleil–Mars).
- Les astéroïdes tournent collectivement autour du Soleil dans le même sens que les planètes.
- Chaque astéroïde a une petite rotation individuelle sur lui-même.
- La ceinture est suffisamment dense pour être impraticable : le joueur ne peut pas passer à travers.
- Si, pour des raisons techniques, la densité est réduite, une zone de kill invisible est ajoutée au-delà du rayon de la ceinture (sortir = game over).
- Toucher un astéroïde = mort du joueur (game over), même comportement que toucher une planète.
- Aucun astronaute ne peut apparaître dans la ceinture ou au-delà.
- Taille et forme des astéroïdes légèrement variées pour un aspect naturel.

### Out of scope
- Interaction des planètes ou de la station avec la ceinture.
- Astéroïdes destructibles ou interactifs autrement que le kill du joueur.
- Ceinture entre Mars et Jupiter (fiction narrative, pas réalisme astronomique).
- Effets sonores ou visuels de l'explosion (traités par le système de mort existant).
