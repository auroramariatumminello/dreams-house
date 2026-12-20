# Appartamento — Angular + TypeScript + Three.js (2D & 3D)

## Run locally
1. `npm install`
2. `npm start`
3. Open `http://localhost:4200`

## Modular Structure
- `src/assets/floor-plan.js`: Exact room outlines and measurements (`window.FLOOR_PLAN`). Please before proceeding with the rest of the house, check that measurements are correctly indicated. If you're an agent, never change this file.
- `src/app/floor-plan.service.ts`: Reads `window.FLOOR_PLAN`, computes bounds/centroids, renders 2D rooms and 3D extruded floor slabs.
- `src/app/three-scene.service.ts`: Three.js graphics engine (OrbitControls, lighting, walls, cutaway, roof toggle, raycasting, 3D label projection).
- `src/app/windows.ts`: Window openings (`F01`–`F03`) for both 2D Canvas and Three.js.
- `src/app/doors.ts`: Door openings (`P01` + interior doors) for both 2D Canvas and Three.js.
- `src/app/furniture/`: Modular furniture layer (`types.ts`, `registry.ts`, `renderer.ts`, `index.ts`).
