# Phase 0 — Documentation technique

> Voir aussi : [Documentation opérationnelle](./main.md)

---

## Périmètre

Phase de setup pur — aucune logique de jeu. Tout le code produit ici est de l'infrastructure servant de fondation aux phases 1–4.

---

## Architecture & structure de fichiers

```
SolarSystem/
│
├── index.html                  ← point d'entrée HTML, container #game
│                                 (charge lib/phaser.js en <script> classique)
├── vite.config.js              ← config Vite (alias phaser→wrapper ESM, server, build)
├── package.json                ← scripts + dépendance vite (devDep)
├── .gitignore
│
├── lib/
│   └── phaser.js               ← build UMD Phaser 3 (local, non npm)
│
└── src/
    ├── main.js                 ← instanciation Phaser.Game
    ├── phaser-global.js        ← wrapper ESM → export default window.Phaser
    │
    ├── config/
    │   └── constants.js        ← toutes les constantes de jeu
    │
    ├── scenes/
    │   ├── MenuScene.js        ← écran titre (bouton Jouer)
    │   ├── GameScene.js        ← VIDE — implémentée Phase 1+
    │   ├── GameOverScene.js    ← score + Rejouer + Menu
    │   └── VictoryScene.js     ← victoire + Menu
    │
    ├── ui/
    │   └── button.js           ← helper createButton()
    │
    ├── objects/                ← VIDE — Phase 1+
    ├── systems/                ← VIDE — Phase 2+
    └── assets/
        ├── sprites/            ← VIDE — Phase 4
        └── fonts/              ← VIDE — Phase 4
```

---

## Modules clés

### `src/main.js` — Point d'entrée Phaser

Configure et instancie `Phaser.Game`.

```js
const config = {
  type: Phaser.AUTO,        // WebGL si disponible, sinon Canvas
  parent: 'game',           // ID du div container dans index.html
  backgroundColor: COLOR_BACKGROUND,
  width:  window.innerWidth,   // dimensions explicites requises pour que
  height: window.innerHeight,  // this.scale.width/height soient valides à create()
  scale: {
    mode:       Phaser.Scale.RESIZE,       // canvas redimensionné à chaque resize
    autoCenter: Phaser.Scale.CENTER_BOTH,  // centrage auto dans le container
  },
  scene: [MenuScene, GameScene, GameOverScene, VictoryScene],
};
```

La première scène dans le tableau (`MenuScene`) est démarrée automatiquement.

> **Pourquoi `width`/`height` explicites ?** Sans ces valeurs, Phaser démarre à 800×600 par défaut, et `Scale.RESIZE` peut retarder la mise à jour des dimensions. En passant `window.innerWidth/Height`, `this.scale.width` et `this.scale.height` retournent des valeurs correctes dès le premier appel de `create()`, ce qui garantit que les textes sont bien centrés.

---

### `src/config/constants.js` — Constantes centralisées

Toutes les valeurs numériques et de couleur du jeu sont ici. **Jamais de magic number dans les autres fichiers.**

Groupes de constantes :
- `WORLD_WIDTH / WORLD_HEIGHT` — dimensions monde
- `SUN_RADIUS / SUN_COLOR` — soleil
- `PLANETS` — objet indexé par clé (`mercury`, `venus`, `earth`, `mars`) contenant `radius`, `orbitRadius`, `orbitSpeed`, `spinSpeed`, `color`, `mass`, `name`
- `PLANET_KEYS` — tableau ordonné des clés pour le spawn aléatoire
- `STATION_*` — station spatiale
- `PLAYER_*` — fusée joueur
- `GRAVITY_CONSTANT` — intensité gravité
- `ASTRONAUT_*` — astronaute
- `SPEED_THRESHOLD` — seuil explosion
- `INVENTORY_MAX / VICTORY_TARGET` — règles de jeu
- `COLOR_HUD_TEXT / COLOR_BACKGROUND` — couleurs UI

---

### `src/ui/button.js` — Helper bouton

```js
createButton(scene, x, y, label, onClick, colors = {})
// → Phaser.GameObjects.Text interactif
```

Gère les 3 événements Phaser (`pointerover`, `pointerout`, `pointerdown`) en interne. Les couleurs `normal`, `hover`, `bg` sont surchargeables.

Utilisé par : `MenuScene`, `GameOverScene`, `VictoryScene`.

---

### Scènes UI — Pattern commun

Les 3 scènes avec UI (`MenuScene`, `GameOverScene`, `VictoryScene`) partagent la même structure :

```js
create() {
  this._buildUI();
  this.scale.on('resize', this._onResize, this);
}

_buildUI() {
  this.children.removeAll(true);   // nettoyage avant reconstruct
  const { width, height } = this.scale;
  // ... création des textes et boutons centrés sur (width/2, height/2)
}

_onResize() {
  this._buildUI();                  // reconstruit au resize
}
```

**Pourquoi `removeAll(true)` ?** Avec `Phaser.Scale.RESIZE`, les Game Objects gardent leurs coordonnées absolues lors d'un resize. Sans nettoyage, `_buildUI()` empilérait des objets sur les anciens. Le flag `true` détruit aussi les objets (libère la mémoire).

---

### `vite.config.js` — Configuration Vite

Trois responsabilités :

1. **Alias `phaser`** — redirige `import Phaser from 'phaser'` vers `src/phaser-global.js` (wrapper ESM)
2. **`server.open: true`** — ouvre le navigateur automatiquement au lancement
3. **`manualChunks`** — isole Phaser dans son propre chunk au build (évite un bundle trop gros)

```js
resolve: {
  alias: {
    phaser: resolve(__dirname, 'src/phaser-global.js'),
  },
},
```

> `__dirname` est disponible dans `vite.config.js` même en mode ESM : Vite le fournit en tant que global lors du traitement du fichier de config.

---

## Flux de démarrage

```
Browser → index.html
  → <script src="/lib/phaser.js">          (script classique — s'exécute en premier)
      → window.Phaser = factory()          (UMD global mode)

  → <script type="module" src="/src/main.js">   (différé — s'exécute après)
      → import Phaser from 'phaser'
           alias Vite → src/phaser-global.js → export default window.Phaser
      → import MenuScene, GameScene, GameOverScene, VictoryScene
      → import COLOR_BACKGROUND from constants.js
      → new Phaser.Game({ width: window.innerWidth, height: window.innerHeight, ... })
          → Phaser initialise WebGL/Canvas dans <div id="game">
          → Lance MenuScene (première scène de la liste)
              → MenuScene.create() appelle _buildUI()
                  → Texte "SOLAR SYSTEM" (color: '#FFFFFF')
                  → createButton("JOUER") → pointerdown → scene.start('GameScene')
                  → Écoute scale.on('resize', _onResize)
```

---

## Transitions de scène

```
MenuScene
  → [JOUER]       → scene.start('GameScene')

GameScene
  → [player:dead] → scene.start('GameOverScene', { delivered: n })   // Phase 2
  → [victoire]    → scene.start('VictoryScene')                       // Phase 3

GameOverScene
  → [REJOUER]     → scene.start('GameScene')
  → [MENU]        → scene.start('MenuScene')

VictoryScene
  → [MENU]        → scene.start('MenuScene')
```

Les données entre scènes sont passées via le second paramètre de `scene.start()` et récupérées dans `init(data)`.

---

## Intégration Phaser local (UMD)

Le bundle UMD de Phaser (`lib/phaser.js`) n'est **pas** importé directement en tant que module ES — cela lèverait une `SyntaxError: does not provide an export named 'default'` car le format UMD n'expose pas de `export default` au sens ESM natif.

### Solution retenue : script global + wrapper ESM

```
index.html
  └── <script src="/lib/phaser.js">        ← script classique, exécuté en premier
        → window.Phaser = Phaser (global)

  └── <script type="module" src="/src/main.js">
        → import Phaser from 'phaser'
             alias Vite → src/phaser-global.js
                → export default window.Phaser  ← lit le global
```

`src/phaser-global.js` :
```js
export default window.Phaser;
```

**Pourquoi le `<script>` classique s'exécute avant le module ?**
Les `<script type="module">` sont automatiquement différés (équivalent `defer`). Un `<script>` classique sans `defer`/`async` s'exécute immédiatement, avant tout module. Phaser est donc disponible dans `window` quand le code ESM s'exécute.

**Avantages :** Aucune dépendance npm supplémentaire, imports inchangés dans les sources.
**Inconvénient :** Mises à jour manuelles de `lib/phaser.js`.

### Propriété de couleur des textes Phaser

Dans les styles `Phaser.GameObjects.Text`, la propriété de couleur standard est **`color`** (et non `fill` qui est ignoré dans certaines versions). Tous les textes et le helper `createButton` utilisent `color`.

---

## Stratégie de test

Aucun test automatisé en Phase 0 — la surface testable est nulle (pas de logique). Les tests seront ajoutés en Phase 4 pour les systèmes de jeu.

**Vérification manuelle Phase 0 :**

```
1. npm run dev (cmd.exe)
2. http://localhost:5173/ → canvas visible, MenuScene active
3. Clic "JOUER" → GameScene (vide, sans erreur)
4. Redimensionner → boutons recentrés
```

---

## Considérations de performance

- Phaser chargé en un seul chunk de ~2.5MB (UMD non minifié). À minifier pour la prod avec `npm run build`.
- `Scale.RESIZE` avec reconstruction `_buildUI()` au resize est acceptable pour des scènes Menu/GameOver légères. Pour `GameScene` (Phase 1+), les objets de jeu ne seront pas reconstruits au resize — la caméra Phaser gère le viewport.

---

## Considérations de sécurité

- Pas d'inputs utilisateur, pas de données sensibles, pas de backend.
- `lib/phaser.js` est un fichier local — pas de CDN externe, pas de risque de supply chain.

---

## Dette technique intentionnelle

| Item | Décision | Résolution prévue |
|---|---|---|
| Phaser non versionné dans `package.json` | Choix forcé (réseau bloqué) | Quand npm est débloqué : `npm install phaser`, supprimer `lib/phaser.js`, `src/phaser-global.js` et l'alias |
| Chargement Phaser via `<script>` global | Contournement de la limitation UMD/ESM — pas de plugin npm nécessaire | Si Phaser est installé via npm (version ESM), remplacer par un import direct |
| `__dirname` dans `vite.config.js` | Fonctionne, mais non-standard ESM | Optionnel : remplacer par `fileURLToPath(new URL('.', import.meta.url))` |
| GameScene vide | Intentionnel Phase 0 | Phase 1 |

---

## Liens

- [Documentation opérationnelle](./main.md)
- [Spec de phase](../../../_project/phases/phase-0.md)
- [Résultats](_project/phases/phase-0.results.md)
- [Review](_project/phases/phase-0-review-2026-04-27.md)
