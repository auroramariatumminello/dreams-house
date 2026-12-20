import * as THREE from 'three';

export interface DoorOpening {
  id: string;
  code?: string;
  roomId: string;
  x: number;
  z: number;
  width: number;
  height: number;
  angleStart: number;
  angleEnd: number;
}

export const DOORS: DoorOpening[] = [
  { id: 'door_entrance', code: 'P01', roomId: 'entrance', x: 1.95, z: 1.69, width: 0.90, height: 2.10, angleStart: 0, angleEnd: Math.PI / 2 },
  { id: 'door_studio', roomId: 'studio', x: 2.40, z: 3.31, width: 0.80, height: 2.10, angleStart: 0, angleEnd: Math.PI / 2 },
  { id: 'door_bedroom', roomId: 'bedroom', x: 3.70, z: 3.55, width: 0.80, height: 2.10, angleStart: 0, angleEnd: Math.PI / 2 },
  { id: 'door_living', roomId: 'living_room', x: 7.00, z: 3.31, width: 0.80, height: 2.10, angleStart: 0, angleEnd: Math.PI / 2 },
  { id: 'door_ripostiglio', roomId: 'ripostiglio', x: 3.40, z: 2.20, width: 0.70, height: 2.10, angleStart: -Math.PI / 2, angleEnd: 0 },
  { id: 'door_bagno', roomId: 'bagno', x: 5.00, z: 2.11, width: 0.80, height: 2.10, angleStart: -Math.PI / 2, angleEnd: 0 },
  { id: 'door_cucina', roomId: 'cucina', x: 8.20, z: 2.14, width: 0.80, height: 2.10, angleStart: 0, angleEnd: Math.PI / 2 },
];

export function renderDoors2D(
  ctx: CanvasRenderingContext2D,
  toScreen: (x: number, z: number) => [number, number],
  scale: number
): void {
  for (const door of DOORS) {
    const [hx, hy] = toScreen(door.x, door.z);
    const radius = door.width * scale;

    ctx.strokeStyle = 'rgba(24,24,27,0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(hx, hy, radius, door.angleStart, door.angleEnd);
    ctx.stroke();

    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + Math.cos(door.angleEnd) * radius, hy + Math.sin(door.angleEnd) * radius);
    ctx.stroke();

    if (door.code) {
      ctx.fillStyle = '#18181b';
      ctx.font = '700 9px Inter, sans-serif';
      ctx.fillText(door.code, hx + 6, hy - 6);
    }
  }
}

export function buildDoors3D(wallHeight: number): THREE.Group {
  const group = new THREE.Group();
  const jambMat = new THREE.MeshStandardMaterial({ color: '#52525b', roughness: 0.5 });

  for (const door of DOORS) {
    const h = Math.min(door.height, wallHeight);
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.16), jambMat);
    jamb.position.set(door.x, h / 2, door.z);
    jamb.castShadow = true;
    group.add(jamb);
  }

  return group;
}
