# AQUO — pilotage du robot de piscine AQUO One

PWA mobile (projet d'école **fictif**) : robot 3D, mesures de l'eau simulées, programmation, alarme, newsletter et espace client.
Aucun backend, aucune API, aucune authentification : toutes les données sont simulées et les réglages restent dans le `localStorage` du téléphone.

**Prod :** https://aquo-app.vercel.app

Stack : Vite · React 19 · TypeScript · Tailwind CSS 4 · three.js (@react-three/fiber + drei) · vite-plugin-pwa · Vercel.

## Lancer en local

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # build de prod dans dist/
npm run preview    # sert dist/ (service worker et hors ligne testables ici)
```

Contrôles exécutés par la CI GitHub Actions sur chaque PR : `npm run lint`, `npm run typecheck`, `npm run build`.

## Déployer

Le projet Vercel est relié au repo GitHub : chaque merge sur `main` est déployé automatiquement en production.
Déploiement manuel possible :

```bash
vercel --prod
```

## Remplacer le modèle 3D

L'application affiche `public/models/robot.glb` s'il existe. Sinon, elle affiche un robot modélisé en primitives three.js.
Le fichier est détecté au build : aucun code à modifier.

```bash
cp ~/Téléchargements/mon-robot.glb public/models/robot.glb
npm run optimize:glb      # compresse (meshopt + textures WebP 1024 px), objectif < 5 Mo
git add public/models/robot.glb
git commit -m "feat: update robot model"
git push                  # Vercel redéploie automatiquement
```

- `npm run optimize:glb` sauvegarde l'original dans `.cache/robot.source.glb` (non versionné) et affiche la taille avant/après.
- Orientation, échelle et éclairage se règlent dans [`src/config/robot.ts`](src/config/robot.ts) : `rotationY` (0 = l'avant regarde +Z), `scale`, `yOffset`, `envIntensity`, `rimIntensity`.
- Les modèles compressés en Draco sont aussi pris en charge, avec un décodeur auto-hébergé dans `public/draco/` (aucun CDN).
- En développement, relancez `npm run dev` après avoir ajouté ou retiré le fichier.
- Si le `.glb` est illisible, l'app revient automatiquement au robot en primitives.

## Changer le nom de la marque

Une seule ligne dans [`src/config/brand.ts`](src/config/brand.ts) :

```ts
const BRAND_NAME = 'AQUO'
```

Le nom du robot (`AQUO One`), les formules, l'email SAV, le titre de la page et le manifest PWA en dérivent.
Les icônes de l'app se trouvent dans `public/icon.svg`. Pour les régénérer : `npm run generate:icons`.

## Astuces pour la démo

- **Scénarios de mesures** : un appui long (0,8 s) sur la carte « État de l'eau » ouvre le choix Normal / pH élevé / Chlore bas / Niveau bas. Le même choix existe dans Profil → Paramètres.
- **Alarme** : Programmation → Alarme → « Activer l'alarme », puis « Simuler une intrusion (démo) ». Code de désarmement : `0000`.
- **Réinitialiser** : Profil → Paramètres → « Réinitialiser la démo ».

## Installer sur iPhone

1. Ouvrir https://aquo-app.vercel.app dans **Safari**.
2. Toucher **Partager** (carré avec une flèche).
3. Choisir **Sur l'écran d'accueil**, puis **Ajouter**.
4. Lancer **AQUO** depuis l'écran d'accueil : plein écran, et l'app fonctionne hors ligne après la première ouverture.

Sur Android (Chrome) : menu ⋮ → **Installer l'application**.
