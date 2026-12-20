import * as THREE from 'three';
import { FURNITURE_ITEMS } from './registry';

export function renderFurniture2D(
  ctx: CanvasRenderingContext2D,
  toScreen: (x: number, z: number) => [number, number],
  scale: number
): void {
  for (const item of FURNITURE_ITEMS) {
    const [sx, sy] = toScreen(item.x, item.z);
    ctx.fillStyle = item.color;
    ctx.fillRect(sx, sy, item.w * scale, item.d * scale);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, sy, item.w * scale, item.d * scale);

    ctx.fillStyle = '#18181b';
    ctx.font = '600 9px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.label, sx + (item.w * scale) / 2, sy + (item.d * scale) / 2);
  }
}

export function buildFurniture3D(): THREE.Group {
  const group = new THREE.Group();

  for (const item of FURNITURE_ITEMS) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(item.w, item.height, item.d),
      new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.65 })
    );
    mesh.position.set(item.x + item.w / 2, item.height / 2, item.z + item.d / 2);
    mesh.rotation.y = item.rotationY ?? 0;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  return group;
}
