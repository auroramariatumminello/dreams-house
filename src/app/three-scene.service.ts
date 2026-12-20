import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FloorPlanData, FloorPlanService, PlanBounds } from './floor-plan.service';
import { buildWindows3D } from './windows';
import { buildDoors3D } from './doors';
import { buildFurniture3D } from './furniture';

export interface SceneOptions {
  wallHeight: number;
  cutaway: boolean;
  showRoof: boolean;
  materialMode: 'color' | 'realistic';
  selectedRoomId: string | null;
}

@Injectable({ providedIn: 'root' })
export class ThreeSceneService {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private houseGroup!: THREE.Group;
  private dynamicGroup = new THREE.Group();
  private bounds!: PlanBounds;
  private rafId = 0;
  private onSelectRoom?: (roomId: string | null) => void;
  private onProjectLabels?: () => void;

  mount(
    container: HTMLElement,
    plan: FloorPlanData,
    bounds: PlanBounds,
    options: SceneOptions,
    onSelectRoom: (roomId: string | null) => void,
    onProjectLabels: () => void
  ): void {
    this.bounds = bounds;
    this.onSelectRoom = onSelectRoom;
    this.onProjectLabels = onProjectLabels;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#eef0f3');

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;

    this.houseGroup = new THREE.Group();
    this.houseGroup.position.set(-bounds.centerX, 0, -bounds.centerZ);
    this.houseGroup.add(this.dynamicGroup);
    this.scene.add(this.houseGroup);

    const grid = new THREE.GridHelper(32, 32, '#cfd5dc', '#e2e6eb');
    grid.position.y = -0.09;
    this.scene.add(grid);

    this.scene.add(new THREE.AmbientLight('#ffffff', 0.68));
    const hemi = new THREE.HemisphereLight('#ffffff', '#d8dce2', 0.42);
    this.scene.add(hemi);

    const dirLight = new THREE.DirectionalLight('#fffbf2', 0.85);
    dirLight.position.set(14, 22, 16);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    this.scene.add(dirLight);

    this.rebuild(plan, options, this.floorPlanServiceRef);
    this.resetCamera();
    this.bindPicking();
    this.animate();
  }

  private floorPlanServiceRef = new FloorPlanService();

  rebuild(plan: FloorPlanData, options: SceneOptions, planService: FloorPlanService): void {
    this.dynamicGroup.clear();

    const effectiveHeight = options.cutaway ? 1.1 : options.wallHeight;
    const wallMat = new THREE.MeshStandardMaterial({
      color: options.materialMode === 'realistic' ? '#faf9f6' : '#ffffff',
      roughness: 0.85,
    });

    for (const room of plan.rooms) {
      const floor = planService.createRoomFloorMesh(
        room,
        options.materialMode,
        options.selectedRoomId === room.id
      );
      this.dynamicGroup.add(floor);

      const pts = room.points;
      for (let i = 0; i < pts.length; i++) {
        const [x1, z1] = pts[i];
        const [x2, z2] = pts[(i + 1) % pts.length];
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        if (len < 0.05) continue;

        const wall = new THREE.Mesh(new THREE.BoxGeometry(len, effectiveHeight, 0.14), wallMat);
        wall.position.set((x1 + x2) / 2, effectiveHeight / 2, (z1 + z2) / 2);
        wall.rotation.y = -Math.atan2(dz, dx);
        wall.castShadow = true;
        wall.receiveShadow = true;
        this.dynamicGroup.add(wall);
      }

      if (options.showRoof) {
        const roof = planService.createRoomFloorMesh(room, 'color', false);
        roof.position.y = effectiveHeight + 0.08;
        (roof.material as THREE.MeshStandardMaterial).color.set('#f4f5f7');
        (roof.material as THREE.MeshStandardMaterial).transparent = true;
        (roof.material as THREE.MeshStandardMaterial).opacity = 0.45;
        this.dynamicGroup.add(roof);
      }
    }

    this.dynamicGroup.add(buildWindows3D(effectiveHeight));
    this.dynamicGroup.add(buildDoors3D(effectiveHeight));
    this.dynamicGroup.add(buildFurniture3D());
  }

  projectToScreen(x: number, y: number, z: number, width: number, height: number): {
    left: number;
    top: number;
    visible: boolean;
  } {
    const v = new THREE.Vector3(x - this.bounds.centerX, y, z - this.bounds.centerZ);
    v.project(this.camera);
    return {
      left: (v.x * 0.5 + 0.5) * width,
      top: (-v.y * 0.5 + 0.5) * height,
      visible: v.z <= 1,
    };
  }

  resetCamera(): void {
    this.camera.position.set(10.5, 11.5, 12.5);
    this.controls.target.set(0, 0.6, 0);
    this.controls.update();
  }

  topDownCamera(): void {
    this.camera.position.set(0, 17, 0.1);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  resize(width: number, height: number): void {
    if (!this.renderer || width <= 0 || height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private bindPicking(): void {
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', (e) => {
      downX = e.clientX;
      downY = e.clientY;
    });

    el.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = el.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, this.camera);

      const floors = this.dynamicGroup.children.filter((c) => Boolean(c.userData?.roomId));
      const hits = raycaster.intersectObjects(floors, false);
      this.onSelectRoom?.(hits.length > 0 ? (hits[0].object.userData['roomId'] as string) : null);
    });
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.onProjectLabels?.();
  };

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.renderer?.dispose();
  }
}
