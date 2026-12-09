# The Marlon Crew · 3D Portfolio

An interactive 3D scene of a circus stage for **The Marlon Crew**, built with Three.js. Visitors move between predefined camera views, and each view applies its own lighting preset.

> **Status:** completed portfolio piece; last change February 2026.

**Live demo:** <https://the-marlon-crew-3d-portfolio.vercel.app/>

## Goal

Communicate the identity and atmosphere of the company through a navigable, procedurally built stage, not to simulate a full show or to provide a reusable engine.

## Implemented features

Verified against the code (`src/three`):

- Scene built **procedurally with Three.js**: stage, truss, towers, dome, tent, safety nets, gallery seating, curtains and a trapeze platform (`src/three/elements`). No external 3D models are used.
- **Moving-head lighting rig** (`lights/movingHead.js`, `lightsRig.js`) with positions defined as data.
- **Lighting presets per camera view** (`lights/presets`, `viewsConfig.js`).
- Camera navigation with `OrbitControls`.
- Post-processing with **UnrealBloom** and **ACES Filmic** tone mapping (`initScene.js`).
- Loading screen and entrance bulb animation.
- UI texts in **Spanish and English** (`src/i18n`).

## Stack

Astro 5 · Three.js · JavaScript (ES modules)

## Structure

```
src/
├── three/        # scene, camera, views, lights (rig, presets), elements
├── components/   # Astro shell and Three.js boot
├── scripts/      # loader, UI controller, i18n state
├── i18n/         # es.json, en.json
└── pages/        # index.astro
public/textures/  # texture assets
```

## Run locally

```bash
git clone https://github.com/toffycaluga/the-marlon-crew-3d-portfolio.git
cd the-marlon-crew-3d-portfolio
npm install
npm run dev      # Astro dev server
npm run build
npm run preview
```

## Testing and CI

No automated tests or CI are configured.

## Known limitations

- Desktop browser with WebGL is expected; mobile performance has not been measured here.
- No automated tests.
- Screenshots are not included yet.

## Author

**Abraham Lillo (Toffy Caluga)** · [LinkedIn](https://www.linkedin.com/in/abraham-lillo-lillo/) · [Portfolio](https://toffycaluga-portfolio.cirxoft.app/)
