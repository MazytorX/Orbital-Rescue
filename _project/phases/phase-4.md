# Phase 4 — HUD, UI et polish

**Durée estimée** : ~0.5 jour (réduit : la majorité du HUD et des feedbacks ont été anticipés en Phase 3)
**Statut** : À démarrer
**Dépendances** : Phase 3 (gameplay astronautes complet, HUD de base, feedbacks visuels)
**Débloque** : v1 jouable — dernière phase

---

## Objectif

Rendre le jeu entièrement poli et jouable du début à la fin sur desktop : vérifier la lisibilité du HUD, finaliser le polish visuel des formes géométriques, et valider le comportement cross-browser (Chrome, Firefox, Edge).

---

## Périmètre

### IN

- Polish visuel : couleurs, tailles, contrastes, lisibilité générale des formes
- Vérification et ajustement du HUD existant (lisibilité, positionnement, typographie)
- Test cross-browser : Chrome, Firefox, Edge — comportement gameplay identique
- Vérification responsive : redimensionnement fenêtre, différentes résolutions desktop
- Mise à jour de l'écran GameOver pour afficher également le score `PERDUS`
- Vérification de la cohérence visuelle MenuScene → GameScene → GameOverScene → VictoryScene

### OUT

- Contrôles tactiles / mobile — hors périmètre v1
- Feedback sonore — hors périmètre v1
- Effets de particules avancés (système de particules Phaser natif) — hors périmètre v1
- Sauvegarde du score — hors périmètre v1
- Niveaux multiples — hors périmètre v1

---

## Avancement hérité de Phase 3

Les tâches suivantes, initialement prévues en Phase 4, ont été anticipées :

| Tâche | Statut |
|-------|--------|
| HUD inventaire `À BORD X / 2` (haut gauche) | ✅ implémenté Phase 3 |
| HUD livraisons `LIVRÉS X / 10` (haut droite) | ✅ implémenté Phase 3 |
| HUD astronautes perdus `PERDUS X` (haut milieu) | ✅ implémenté Phase 3 |
| HUD responsive (resize fenêtre) | ✅ implémenté Phase 3 |
| Feedback ✓ vert collecte réussie | ✅ implémenté Phase 3 |
| Feedback ✓ vert livraison station | ✅ implémenté Phase 3 |
| Feedback giclée rouge explosion astronaute | ✅ implémenté Phase 3 |
| Feedback explosion joueur (flash + débris + shake) | ✅ implémenté Phase 2 |

---

## Tâches

### T-4.1 — Polish visuel global

Passer en revue l'ensemble des éléments graphiques et ajuster si nécessaire :

- [ ] **Soleil** : halo (alpha 0.15) et corps (rayon 100 px) — lisibles à tous les zooms ?
- [ ] **Planètes** : tailles (20–32 px) et couleurs (`0xAAAAAA`, `0xE8C46A`, `0x4488FF`, `0xCC4422`) — bien distinctes ?
- [ ] **Station** : croix blanche (± STATION_RADIUS 14 px) — visible en orbite autour de la Terre ?
- [ ] **Astronaute** : cercle vert + halo (rayon 8 px + halo 20 px) à `ASTRONAUT_ORBIT_RADIUS = 90 px` — visible à distance ?
- [ ] **Lignes d'orbite** : blanc, épaisseur 1 px, alpha 0.6 — assez discrètes sans être invisibles ?
- [ ] **Fusée joueur** : triangle blanc 28×18 px + flamme orange — lisible à zoom 1.0 ?
- [ ] **HUD** : fond semi-transparent (`#00000055`), police 17 px bold — lisible sur fond spatial sombre ?

### T-4.2 — Vérification responsive desktop

- [ ] Redimensionner la fenêtre du navigateur pendant la partie → HUD se repositionne correctement
- [ ] Ratio 16:9 (1920×1080), 16:10 (1920×1200), 4:3 (1024×768) — aucun élément HUD rogné
- [ ] Rechargement depuis une petite fenêtre puis agrandissement — MenuScene centrée correctement

### T-4.3 — Affichage `PERDUS` dans GameOverScene

Le compteur `killed` est visible en HUD pendant la partie mais absent de l'écran Game Over.

- [ ] Passer `killed` dans `scene.start('GameOverScene', { delivered, killed })` dans `GameScene._killPlayer()`
- [ ] Mettre à jour `GameOverScene.init(data)` pour lire `data.killed`
- [ ] Afficher `"Astronautes perdus : X"` entre le titre et les boutons

### T-4.4 — Test cross-browser

- [ ] **Chrome** (dernière version) : gameplay complet Début → Victoire
- [ ] **Firefox** (dernière version) : gameplay complet Début → Victoire
- [ ] **Edge** (dernière version) : gameplay complet Début → Victoire

Pour chacun, vérifier :
- Rendu des formes géométriques identique
- HUD positionné et lisible
- Contrôles ZQSD fonctionnels
- Animations (tweens, orbites) fluides à 60 fps
- Transitions scènes (Menu → Game → GameOver / Victory → Menu)

### T-4.5 — Cohérence visuelle des écrans de transition

- [ ] **MenuScene** : titre centré, bouton JOUER visible, fond sombre cohérent
- [ ] **GameOverScene** : titre rouge, score livraisons, score perdus (après T-4.3), boutons REJOUER / MENU
- [ ] **VictoryScene** : titre doré, "10 astronautes sauvés !", bouton MENU

---

## Critères de sortie de phase

- [ ] Tous les éléments graphiques sont lisibles à zoom 1.0 sur un écran 1920×1080
- [ ] Le HUD se repositionne correctement sur redimensionnement de fenêtre
- [ ] GameOverScene affiche livraisons ET astronautes perdus
- [ ] Le jeu se joue sans erreur de Début à Victoire sur Chrome, Firefox et Edge
- [ ] Aucune erreur console lors d'un cycle complet (Menu → Jouer → Game Over → Rejouer → Victoire → Menu)

---

## Dépendances et impacts

### Prérequis (bloquants)

- `GameScene.delivered` et `GameScene.killed` exposés ✅ Phase 3
- `GameOverScene.init({ delivered })` fonctionnel ✅ Phase 0
- HUD de base (3 compteurs, responsive) ✅ Phase 3
- Feedbacks visuels collecte / explosion / livraison ✅ Phase 3

### Débloque

- **v1 jouable** : le jeu est complet et diffusable
- Collecte de retours joueurs pour une éventuelle Phase 5 (idées futures)

---

## Références

- Analysis source : `_project/context/analysis.md` — section "Phase 4"
- Initial context : `_project/context/initial.md`
- Phase 3 résultats : `_project/phases/phase-3.results.md`
- Phase 3 doc opérationnelle : `docs/phases/phase-3/main.md`
