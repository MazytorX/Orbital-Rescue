# Phase 4 — HUD, UI et polish

> Documentation opérationnelle · Solar System Game · v1 finale
> Voir aussi : [Implémentation technique](./implement.md)

---

## Vue d'ensemble

La Phase 4 finalise la v1 jouable. Elle enrichit l'écran Game Over avec le bilan complet (astronautes livrés **et** perdus), ajoute un sous-titre contextuel au Menu, des félicitations à l'écran Victoire, et harmonise la gestion du cycle de vie (resize responsive + nettoyage mémoire) sur toutes les scènes.

La majorité du HUD et des feedbacks visuels avaient été anticipés en Phase 3. Cette phase conclut le projet.

---

## Écrans impactés

### MenuScene

```
┌─────────────────────────────┐
│                             │
│       SOLAR SYSTEM          │  ← titre blanc 48 px
│  Sauvez 10 astronautes...   │  ← sous-titre gris 16 px  (NOUVEAU)
│                             │
│        ▶  JOUER             │  ← bouton vert
│                             │
└─────────────────────────────┘
```

### GameOverScene

```
┌─────────────────────────────┐
│                             │
│         GAME OVER           │  ← titre rouge 52 px
│                             │
│  Astronautes livrés : 3/10  │  ← vert 24 px
│  Astronautes perdus : 2     │  ← rouge clair 20 px  (NOUVEAU)
│                             │
│       ↺  REJOUER            │
│       ⌂  MENU               │
│                             │
└─────────────────────────────┘
```

### VictoryScene

```
┌─────────────────────────────┐
│                             │
│        VICTOIRE !           │  ← titre doré 52 px
│  10 astronautes sauvés !    │  ← blanc 24 px
│  Félicitations, mission...  │  ← gris 16 px  (NOUVEAU)
│                             │
│        ⌂  MENU              │  ← bouton doré  (NOUVEAU)
│                             │
└─────────────────────────────┘
```

---

## Paramètres

Aucun nouveau paramètre. Les constantes utilisées (`VICTORY_TARGET`) sont inchangées depuis Phase 0.

---

## Lancer et vérifier

```cmd
npm run dev    ← depuis cmd.exe
```
→ http://localhost:5173/

### Checklist de vérification manuelle

#### Fonctionnel
- [ ] MenuScene : titre + sous-titre + bouton JOUER centré
- [ ] Jouer une partie, perdre 2 astronautes, se crasher → GameOver affiche "livrés : X/10" ET "perdus : 2"
- [ ] Se crasher sans avoir perdu d'astronaute → "perdus : 0"
- [ ] Jouer jusqu'à 10 livraisons → VictoryScene : titre doré + félicitations + bouton MENU doré
- [ ] REJOUER → nouvelle partie propre, HUD à 0

#### Responsive
- [ ] Redimensionner la fenêtre pendant la partie → HUD 3 compteurs se repositionnent
- [ ] Redimensionner sur MenuScene / GameOverScene / VictoryScene → UI se recentre
- [ ] Petite fenêtre (1024×768) → aucun texte rogné

#### Robustesse mémoire
- [ ] REJOUER 5 fois consécutivement → aucune erreur console
- [ ] Navigateur DevTools Memory → pas de croissance anormale entre parties

#### Cross-browser

| Navigateur | Rendu | ZQSD | Animations | Transitions | Console |
|------------|-------|------|------------|-------------|---------|
| Chrome (dernière) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Firefox (dernière) | ☐ | ☐ | ☐ | ☐ | ☐ |
| Edge (dernière) | ☐ | ☐ | ☐ | ☐ | ☐ |

---

## Critères d'acceptation — Phase 4

| Critère | Statut |
|---|---|
| GameOverScene affiche livrés ET perdus | ✅ |
| MenuScene affiche un sous-titre contextuel | ✅ |
| VictoryScene affiche félicitations + bouton doré | ✅ |
| Shutdown cleanup sur toutes les scènes UI | ✅ |
| HUD responsive (déjà Phase 3, confirmé) | ✅ |
| Cross-browser Chrome/Firefox/Edge | ☐ test manuel |

---

## Limitations connues

- **Cross-browser non validé automatiquement** — test manuel requis (checklist ci-dessus)
- **Mobile non supporté** — hors périmètre v1 (pas de contrôles tactiles)
- **Score `killed` non persisté** — reset à chaque partie, pas de meilleur score sauvegardé
- **Pas de feedback sonore** — hors périmètre v1

---

## Liens

- [Documentation technique](./implement.md)
- [Spec de phase](../../../_project/phases/phase-4.md)
- [Résultats d'implémentation](../../../_project/phases/phase-4.results.md)
- [Review](../../../_project/phases/phase-4-review-2026-04-27.md)
- [Phase 3](../phase-3/main.md)
