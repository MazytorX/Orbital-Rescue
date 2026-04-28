# Implementation Plan — Planet Sprites

## User Q&A

| Question | Réponse / Décision | Impact sur le plan |
|----------|--------------------|--------------------|
| OQ-2 : supprimer le champ `color` de `PLANETS` ? | Oui — plus rien ne l'utilise après ce changement. Supprimer aussi `SUN_COLOR` dans constants.js et son import dans GameScene. | Nettoyage dans constants.js + GameScene.js |
| OQ-3 : conserver le halo du Soleil ? | Oui — le halo améliore la lisibilité du Soleil sur le fond noir. Le cercle glow (alpha 0.15) est conservé derrière le sprite. | GameScene.create() : cercle glow + image sun |
| OQ-5 : sprites pas carrés ? | `setDisplaySize(diameter, diameter)` est appliqué dans tous les cas. Légère déformation acceptée si le PNG n'est pas carré. | Planet.js + GameScene.create() |

---

## Vue d'ensemble des fichiers à modifier

| Fichier | Action |
|---------|--------|
| `assets/sprites/*.png` → `public/sprites/*.png` | **Déplacement** des 5 sprites (Vite sert uniquement `public/`) |
| `src/config/constants.js` | Ajouter `spriteKey` à chaque entrée de `PLANETS` ; supprimer `color` et `SUN_COLOR` |
| `src/scenes/GameScene.js` | Ajouter les 5 `this.load.image()` dans `preload()` ; remplacer les cercles du Soleil dans `create()` ; retirer l'import `SUN_COLOR` |
| `src/objects/Planet.js` | Remplacer `scene.add.circle()` + indicateur par `scene.add.image().setDisplaySize()` |

---

## Étapes détaillées

### Étape 1 — Déplacer les sprites dans `public/sprites/`

Créer le dossier `public/sprites/` et y copier les 5 fichiers :

```
public/
  sprites/
    sun.png
    mercury.png
    venus.png
    earth.png
    mars.png
```

Commande PowerShell :
```powershell
New-Item -ItemType Directory -Force "public\sprites"
Move-Item "assets\sprites\*.png" "public\sprites\"
```

> Le dossier `assets/sprites/` peut rester vide ou être supprimé.

---

### Étape 2 — `src/config/constants.js`

**Modifications :**
- Supprimer `SUN_COLOR`
- Ajouter `spriteKey` dans chaque entrée de `PLANETS`
- Supprimer le champ `color` de chaque entrée de `PLANETS`

Résultat attendu pour la section PLANETS :

```js
export const PLANETS = {
  mercury: {
    name:        'Mercure',
    spriteKey:   'mercury',
    radius:      20,
    orbitRadius: 300,
    orbitSpeed:  0.4,
    spinSpeed:   0.04,
    mass:        6,
  },
  venus: {
    name:        'Vénus',
    spriteKey:   'venus',
    radius:      28,
    orbitRadius: 450,
    orbitSpeed:  0.16,
    spinSpeed:  -0.8,
    mass:        12,
  },
  earth: {
    name:        'Terre',
    spriteKey:   'earth',
    radius:      32,
    orbitRadius: 650,
    orbitSpeed:  0.1,
    spinSpeed:   1.2,
    mass:        8,
  },
  mars: {
    name:        'Mars',
    spriteKey:   'mars',
    radius:      24,
    orbitRadius: 900,
    orbitSpeed:  0.053,
    spinSpeed:   1.12,
    mass:        10,
  },
};
```

Et supprimer la ligne :
```js
export const SUN_COLOR  = 0xFFD700;
```

---

### Étape 3 — `src/scenes/GameScene.js`

#### 3a — `preload()` : charger les 5 sprites

Ajouter après les lignes `this.load.audio(...)` :

```js
// Sprites planètes
this.load.image('sun',     'sprites/sun.png');
this.load.image('mercury', 'sprites/mercury.png');
this.load.image('venus',   'sprites/venus.png');
this.load.image('earth',   'sprites/earth.png');
this.load.image('mars',    'sprites/mars.png');
```

#### 3b — `create()` : remplacer les cercles du Soleil

Remplacer :
```js
this.add.circle(this.sunX, this.sunY, SUN_RADIUS * 1.4, SUN_COLOR, 0.15);
this.add.circle(this.sunX, this.sunY, SUN_RADIUS, SUN_COLOR);
```

Par :
```js
// Halo glow (conservé pour lisibilité visuelle)
this.add.circle(this.sunX, this.sunY, SUN_RADIUS * 1.4, 0xFFD700, 0.15);
// Sprite du Soleil
this.add.image(this.sunX, this.sunY, 'sun')
  .setDisplaySize(SUN_RADIUS * 2, SUN_RADIUS * 2);
```

> Note : la couleur du halo `0xFFD700` est inline puisque `SUN_COLOR` est supprimé.

#### 3c — Import : retirer `SUN_COLOR`

Retirer `SUN_COLOR` de la ligne d'import depuis `'../config/constants.js'`.

---

### Étape 4 — `src/objects/Planet.js`

**Modifications :**
- Remplacer `scene.add.circle(0, 0, config.radius, config.color)` par `scene.add.image(0, 0, config.spriteKey).setDisplaySize(config.radius * 2, config.radius * 2)`
- Supprimer l'indicateur de rotation (les 2 lignes `const indicator = ...` et `this.add(indicator)`)

Avant :
```js
// Corps principal de la planète
const body = scene.add.circle(0, 0, config.radius, config.color);
this.add(body);

// Indicateur de rotation propre : petit cercle blanc sur le bord supérieur
const indicator = scene.add.circle(0, -config.radius * 0.7, config.radius * 0.25, 0xFFFFFF);
this.add(indicator);
```

Après :
```js
const body = scene.add.image(0, 0, config.spriteKey)
  .setDisplaySize(config.radius * 2, config.radius * 2);
this.add(body);
```

---

## Ordre d'exécution recommandé

1. Déplacer les sprites (`public/sprites/`)
2. Modifier `constants.js`
3. Modifier `Planet.js`
4. Modifier `GameScene.js`
5. Lancer `npm run dev` et vérifier visuellement

---

## Points de vérification après implémentation

| Test | Attendu |
|------|---------|
| Les 5 planètes s'affichent avec leur sprite | ✓ Plus de cercles colorés |
| Le Soleil affiche `sun.png` avec halo orange | ✓ |
| Chaque planète tourne visiblement sur elle-même | ✓ La rotation du Container fait tourner le sprite |
| La collision joueur/planète fonctionne | ✓ `config.radius` inchangé |
| Aucune erreur console de texture manquante | ✓ Sprites dans `public/sprites/` |
| Pas d'import cassé (`SUN_COLOR` supprimé proprement) | ✓ |

---

## Risques & mitigations

| Risque | Mitigation |
|--------|-----------|
| Sprite non carré → déformation | `setDisplaySize(r*2, r*2)` force le carré ; les PNGs planètes fournis semblent ronds sur fond transparent, donc acceptable |
| `SUN_COLOR` encore utilisé ailleurs | Vérifier via grep avant suppression |
| Rotation peu lisible sur sprites symétriques (ex: Mars, Mercure) | Hors scope — la rotation reste active même si peu perceptible visuellement |
