import * as THREE from 'three';

export interface WindowOpening {
  id: string;
  code: 'F01' | 'F02' | 'F03';
  roomId: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width: number;
  height: number;
  sill: number;
}

/** Window openings strictly using labeled codes/dimensions from floor_plan_with_measures.jpg. */
export const WINDOWS: WindowOpening[] = [
  { id: 'win_studio_s', code: 'F01', roomId: 'studio', x1: 1.39, z1: 7.99, x2: 2.79, z2: 7.99, width: 1.30, height: 2.60, sill: 0.40 },
  { id: 'win_bedroom_s', code: 'F02', roomId: 'bedroom', x1: 4.86, z1: 7.99, x2: 6.23, z2: 7.99, width: 1.30, height: 2.60, sill: 0.40 },
  { id: 'win_living_e', code: 'F02', roomId: 'living_room', x1: 10.24, z1: 3.35, x2: 10.24, z2: 4.65, width: 1.30, height: 2.60, sill: 0.40 },
  { id: 'win_bagno_n', code: 'F03', roomId: 'bagno', x1: 5.82, z1: 0.41, x2: 6.52, z2: 0.41, width: 0.70, height: 2.60, sill: 0.40 },
  { id: 'win_cucina_n', code: 'F03', roomId: 'cucina', x1: 8.85, z1: 0.00, x2: 9.55, z2: 0.00, width: 0.70, height: 2.60, sill: 0.40 },
  { id: 'win_cucina_e', code: 'F03', roomId: 'cucina', x1: 10.24, z1: 1.30, x2: 10.24, z2: 2.00, width: 0.70, height: 2.60, sill: 0.40 },
];

export function renderWindows2D(
  ctx: CanvasRenderingContext2D,
  toScreen: (x: number, z: number) => [number, number]
): void {
  for (const win of WINDOWS) {
    const [sx1, sy1] = toScreen(win.x1, win.z1);
    const [sx2, sy2] = toScreen(win.x2, win.z2);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy2);
    ctx.stroke();

    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy2);
    ctx.stroke();

    ctx.fillStyle = '#0369a1';
    ctx.font = '700 9px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(win.code, (sx1 + sx2) / 2, (sy1 + sy2) / 2 - 7);
  }
}

export function buildWindows3D(wallHeight: number): THREE.Group {
  const group = new THREE.Group();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#a8d5e5',
    transparent: true,
    opacity: 0.45,
    roughness: 0.1,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#52525b', roughness: 0.5 });

  for (const win of WINDOWS) {
    const dx = win.x2 - win.x1;
    const dz = win.z2 - win.z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dz, dx);
    const paneH = Math.max(0.2, Math.min(win.height, wallHeight - win.sill));

    const item = new THREE.Group();
    item.position.set((win.x1 + win.x2) / 2, win.sill + paneH / 2, (win.z1 + win.z2) / 2);
    item.rotation.y = -angle;

    const glass = new THREE.Mesh(new THREE.BoxGeometry(len, paneH, 0.03), glassMat);
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.04, paneH, 0.06), frameMat);
    item.add(glass, mullion);
    group.add(item);
  }

  return group;
}
