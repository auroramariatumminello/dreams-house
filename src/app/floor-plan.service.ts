import { Injectable } from '@angular/core';
import * as THREE from 'three';

export interface MeasuredEdge {
  edge: number;
  length: number;
}

export interface RoomData {
  id: string;
  dimensionsLabel: string;
  measuredEdges: MeasuredEdge[];
  points: [number, number][];
}

export interface FloorPlanData {
  units: string;
  source: string;
  scale: string;
  ceilingHeight: number;
  measurementNotes: string;
  rooms: RoomData[];
}

export interface PlanBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  centerX: number;
  centerZ: number;
}

declare global {
  interface Window {
    FLOOR_PLAN?: FloorPlanData;
  }
}

export const ROOM_STYLE: Record<
  string,
  { label: string; color2d: string; floorReal: string; surface: 'wood' | 'tile' }
> = {
  studio: { label: 'Studio', color2d: '#d97d48', floorReal: '#c8a982', surface: 'wood' },
  bedroom: { label: 'Bedroom', color2d: '#4fa856', floorReal: '#bfa07a', surface: 'wood' },
  living_room: { label: 'Living Room', color2d: '#459e4c', floorReal: '#b5946d', surface: 'wood' },
  corridoio: { label: 'Corridoio', color2d: '#e0c14a', floorReal: '#d9cfc1', surface: 'tile' },
  entrance: { label: 'Entrance', color2d: '#d97d48', floorReal: '#c8a982', surface: 'wood' },
  ripostiglio: { label: 'Ripostiglio', color2d: '#c7b2ab', floorReal: '#d1cbc5', surface: 'tile' },
  bagno: { label: 'Bagno', color2d: '#2f96a8', floorReal: '#cfd8dc', surface: 'tile' },
  cucina: { label: 'Cucina', color2d: '#c8d64c', floorReal: '#e2dfd7', surface: 'tile' },
};

@Injectable({ providedIn: 'root' })
export class FloorPlanService {
  /** Loads window.FLOOR_PLAN from src/assets/floor-plan.js without altering measurements. */
  getFloorPlan(): FloorPlanData {
    if (!window.FLOOR_PLAN) {
      throw new Error('window.FLOOR_PLAN not loaded. Check src/assets/floor-plan.js.');
    }
    return window.FLOOR_PLAN;
  }

  getBounds(plan: FloorPlanData): PlanBounds {
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

    for (const room of plan.rooms) {
      for (const [x, z] of room.points) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }

    return {
      minX,
      maxX,
      minZ,
      maxZ,
      centerX: (minX + maxX) / 2,
      centerZ: (minZ + maxZ) / 2,
    };
  }

  getCentroid(points: [number, number][]): { x: number; z: number } {
    const sum = points.reduce(
      (acc, [x, z]) => ({ x: acc.x + x, z: acc.z + z }),
      { x: 0, z: 0 }
    );
    return { x: sum.x / points.length, z: sum.z / points.length };
  }

  isPointInRoom(room: RoomData, x: number, z: number): boolean {
    let inside = false;
    const pts = room.points;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, zi] = pts[i];
      const [xj, zj] = pts[j];
      const intersect = zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-9) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  /** Builds an extruded Three.js floor slab from the exact room polygon vertices. */
  createRoomFloorMesh(
    room: RoomData,
    materialMode: 'color' | 'realistic',
    selected: boolean
  ): THREE.Mesh {
    const style = ROOM_STYLE[room.id] ?? {
      label: room.id,
      color2d: '#d4d4d8',
      floorReal: '#d4d4d8',
      surface: 'tile' as const,
    };

    const shape = new THREE.Shape();
    room.points.forEach(([x, z], index) => {
      if (index === 0) shape.moveTo(x, -z);
      else shape.lineTo(x, -z);
    });
    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false });
    const color = selected
      ? '#18181b'
      : materialMode === 'realistic'
        ? style.floorReal
        : style.color2d;

    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: style.surface === 'wood' ? 0.68 : 0.78,
      metalness: 0.04,
      emissive: selected ? '#f59e0b' : '#000000',
      emissiveIntensity: selected ? 0.22 : 0,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -0.08;
    mesh.receiveShadow = true;
    mesh.userData = { roomId: room.id };
    return mesh;
  }

  /** Renders the 2D blueprint rooms and dimension labels onto a Canvas context. */
  render2D(
    ctx: CanvasRenderingContext2D,
    plan: FloorPlanData,
    toScreen: (x: number, z: number) => [number, number],
    scale: number,
    selectedRoomId: string | null,
    showLabels: boolean
  ): void {
    for (const room of plan.rooms) {
      const style = ROOM_STYLE[room.id];
      const isSelected = selectedRoomId === room.id;

      ctx.beginPath();
      room.points.forEach(([x, z], idx) => {
        const [sx, sy] = toScreen(x, z);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();

      ctx.fillStyle = style?.color2d ?? '#d4d4d8';
      ctx.globalAlpha = isSelected ? 0.96 : 0.82;
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.strokeStyle = isSelected ? '#18181b' : '#27272a';
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.stroke();

      if (showLabels) {
        const { x, z } = this.getCentroid(room.points);
        const [cx, cy] = toScreen(x, z);
        const fontSize = Math.max(9, Math.min(13, scale * 0.25));

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#18181b';
        ctx.font = `700 ${fontSize}px Inter, sans-serif`;
        ctx.fillText((style?.label ?? room.id).toUpperCase(), cx, cy - fontSize * 0.55);

        ctx.fillStyle = 'rgba(24,24,27,0.82)';
        ctx.font = `500 ${Math.max(8, fontSize * 0.78)}px Inter, sans-serif`;
        ctx.fillText(room.dimensionsLabel, cx, cy + fontSize * 0.55);
      }
    }
  }
}
