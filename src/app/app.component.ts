import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FloorPlanData, FloorPlanService, PlanBounds, ROOM_STYLE, RoomData } from './floor-plan.service';
import { ThreeSceneService } from './three-scene.service';
import { renderWindows2D } from './windows';
import { renderDoors2D } from './doors';
import { renderFurniture2D } from './furniture';

type ViewMode = '3d' | '2d' | 'split';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative w-screen h-screen overflow-hidden flex flex-col bg-[#f4f5f7]">
      <header class="fixed top-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div class="glass-panel rounded-2xl px-4 py-2.5 pointer-events-auto">
          <div class="text-sm font-semibold text-zinc-900">Appartamento — 2D &amp; 3D</div>
          <div class="text-[11px] text-zinc-500">Scale {{ plan?.scale }} • Ceiling {{ plan?.ceilingHeight }} m</div>
        </div>

        <div class="glass-panel rounded-2xl p-1 flex items-center gap-1 pointer-events-auto">
          <button (click)="setViewMode('3d')" [class]="modeBtnClass('3d')">3D Model</button>
          <button (click)="setViewMode('2d')" [class]="modeBtnClass('2d')">2D Plan</button>
          <button (click)="setViewMode('split')" [class]="modeBtnClass('split')">Split</button>
        </div>

        <button (click)="sidebarOpen = !sidebarOpen" class="glass-panel rounded-2xl px-3.5 py-2.5 text-xs font-medium text-zinc-700 pointer-events-auto">
          Controls
        </button>
      </header>

      <main class="relative flex-1 w-full h-full flex overflow-hidden">
        <div #container2d [style.display]="viewMode === '3d' ? 'none' : 'block'" [style.width]="viewMode === '2d' ? '100%' : '50%'" class="relative h-full border-r border-zinc-200">
          <canvas #canvas2d (click)="onCanvas2DClick($event)" class="w-full h-full block cursor-pointer"></canvas>
        </div>

        <div #container3d [style.display]="viewMode === '2d' ? 'none' : 'block'" class="relative flex-1 h-full">
          <div #threeMount class="w-full h-full"></div>
          <div #labels3d class="absolute inset-0 pointer-events-none overflow-hidden" [style.display]="showLabels && viewMode !== '2d' ? 'block' : 'none'">
            <div *ngFor="let room of plan?.rooms" [attr.data-room-id]="room.id" class="label-3d">
              <div class="text-[11px] font-semibold text-zinc-900">{{ roomLabel(room.id) }}</div>
              <div class="text-[9px] text-zinc-500">{{ room.dimensionsLabel }}</div>
            </div>
          </div>
        </div>
      </main>

      <aside *ngIf="sidebarOpen" class="fixed top-20 right-3 bottom-4 w-72 max-w-panel z-30 flex flex-col gap-3 pointer-events-none">
        <div class="glass-panel rounded-2xl p-4 flex flex-col gap-3 pointer-events-auto">
          <div class="text-xs font-semibold uppercase tracking-wider text-zinc-500 border-b border-zinc-200 pb-2">
            Model Controls
          </div>

          <div>
            <div class="flex justify-between text-xs mb-1">
              <span>Wall Height</span>
              <span class="font-semibold">{{ wallHeight.toFixed(2) }} m</span>
            </div>
            <input type="range" min="2.4" max="3.5" step="0.05" [value]="wallHeight" (input)="onWallHeight($event)" />
          </div>

          <label class="flex items-center justify-between text-xs cursor-pointer">
            <span>Cutaway (1.1m)</span>
            <input type="checkbox" [checked]="cutaway" (change)="cutaway = !cutaway; rebuildAll()" />
          </label>
          <label class="flex items-center justify-between text-xs cursor-pointer">
            <span>Ceiling / Roof</span>
            <input type="checkbox" [checked]="showRoof" (change)="showRoof = !showRoof; rebuildAll()" />
          </label>
          <label class="flex items-center justify-between text-xs cursor-pointer">
            <span>Labels</span>
            <input type="checkbox" [checked]="showLabels" (change)="showLabels = !showLabels; draw2D()" />
          </label>
          <label class="flex items-center justify-between text-xs cursor-pointer">
            <span>Furniture Layer</span>
            <input type="checkbox" [checked]="showFurniture" (change)="showFurniture = !showFurniture; draw2D()" />
          </label>

          <div class="grid grid-cols-2 gap-1 bg-zinc-100 p-1 rounded-xl text-[11px]">
            <button (click)="materialMode = 'color'; rebuildAll()" [class]="materialMode === 'color' ? 'bg-white rounded-lg py-1 font-medium shadow-sm' : 'py-1 text-zinc-600'">Color-Coded</button>
            <button (click)="materialMode = 'realistic'; rebuildAll()" [class]="materialMode === 'realistic' ? 'bg-white rounded-lg py-1 font-medium shadow-sm' : 'py-1 text-zinc-600'">Realistic</button>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-1">
            <button (click)="sceneService.resetCamera()" class="px-3 py-2 rounded-xl bg-zinc-100 text-xs font-medium">Reset View</button>
            <button (click)="sceneService.topDownCamera()" class="px-3 py-2 rounded-xl bg-zinc-100 text-xs font-medium">Top-Down</button>
          </div>
        </div>

        <div class="glass-panel rounded-2xl p-4 pointer-events-auto text-xs">
          <div class="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">Room Inspector</div>
          <ng-container *ngIf="selectedRoom as room; else noRoom">
            <div class="font-bold text-sm text-zinc-900">{{ roomLabel(room.id) }}</div>
            <div class="text-zinc-600 mt-1">Dimensions: <strong>{{ room.dimensionsLabel }}</strong></div>
            <div class="text-zinc-500 mt-1">Vertices: {{ room.points.length }}</div>
          </ng-container>
          <ng-template #noRoom>
            <p class="text-zinc-500">Click any room in 2D or 3D to inspect its measurements.</p>
          </ng-template>
        </div>
      </aside>
    </div>
  `,
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('threeMount', { static: true }) threeMountRef!: ElementRef<HTMLDivElement>;
  @ViewChild('labels3d') labels3dRef?: ElementRef<HTMLDivElement>;
  @ViewChild('canvas2d') canvas2dRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('container2d') container2dRef?: ElementRef<HTMLDivElement>;

  plan?: FloorPlanData;
  bounds?: PlanBounds;
  viewMode: ViewMode = '3d';
  sidebarOpen = true;
  wallHeight = 2.8;
  cutaway = false;
  showRoof = false;
  showLabels = true;
  showFurniture = true;
  materialMode: 'color' | 'realistic' = 'color';
  selectedRoomId: string | null = null;

  private lastTransform2D = { scale: 40, offsetX: 60, offsetY: 60 };

  constructor(
    private readonly planService: FloorPlanService,
    public readonly sceneService: ThreeSceneService
  ) {}

  get selectedRoom(): RoomData | undefined {
    return this.plan?.rooms.find((r) => r.id === this.selectedRoomId);
  }

  roomLabel(id: string): string {
    return ROOM_STYLE[id]?.label ?? id;
  }

  modeBtnClass(mode: ViewMode): string {
    const active = this.viewMode === mode;
    return active
      ? 'px-3.5 py-1.5 rounded-xl text-xs font-medium bg-zinc-900 text-white shadow-sm'
      : 'px-3.5 py-1.5 rounded-xl text-xs font-medium text-zinc-600 hover:text-zinc-900';
  }

  ngAfterViewInit(): void {
    this.plan = this.planService.getFloorPlan();
    this.bounds = this.planService.getBounds(this.plan);

    this.sceneService.mount(
      this.threeMountRef.nativeElement,
      this.plan,
      this.bounds,
      this.sceneOptions(),
      (roomId) => {
        this.selectedRoomId = roomId;
        this.rebuildAll();
      },
      () => this.update3DLabels()
    );

    window.addEventListener('resize', this.handleResize);
    requestAnimationFrame(() => this.handleResize());
  }

  setViewMode(mode: ViewMode): void {
    this.viewMode = mode;
    requestAnimationFrame(() => this.handleResize());
  }

  onWallHeight(event: Event): void {
    this.wallHeight = parseFloat((event.target as HTMLInputElement).value);
    if (!this.cutaway) this.rebuildAll();
  }

  rebuildAll(): void {
    if (!this.plan) return;
    this.sceneService.rebuild(this.plan, this.sceneOptions(), this.planService);
    this.draw2D();
  }

  draw2D(): void {
    if (!this.plan || !this.bounds || this.viewMode === '3d') return;
    const canvas = this.canvas2dRef?.nativeElement;
    const container = this.container2dRef?.nativeElement;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (cw === 0 || ch === 0) return;

    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const worldW = this.bounds.maxX - this.bounds.minX + 1.2;
    const worldH = this.bounds.maxZ - this.bounds.minZ + 1.2;
    const pad = 50;
    const scale = Math.min((cw - pad * 2) / worldW, (ch - pad * 2) / worldH);
    const offsetX = (cw - worldW * scale) / 2 + 0.6 * scale;
    const offsetY = (ch - worldH * scale) / 2 + 0.6 * scale;
    this.lastTransform2D = { scale, offsetX, offsetY };

    const toScreen = (x: number, z: number): [number, number] => [offsetX + x * scale, offsetY + z * scale];

    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, cw, ch);

    this.planService.render2D(ctx, this.plan, toScreen, scale, this.selectedRoomId, this.showLabels);
    renderWindows2D(ctx, toScreen);
    renderDoors2D(ctx, toScreen, scale);
    if (this.showFurniture) renderFurniture2D(ctx, toScreen, scale);
  }

  onCanvas2DClick(event: MouseEvent): void {
    if (!this.plan) return;
    const rect = (event.target as HTMLCanvasElement).getBoundingClientRect();
    const { scale, offsetX, offsetY } = this.lastTransform2D;
    const wx = (event.clientX - rect.left - offsetX) / scale;
    const wz = (event.clientY - rect.top - offsetY) / scale;

    const hit = this.plan.rooms.find((r) => this.planService.isPointInRoom(r, wx, wz));
    this.selectedRoomId = hit ? hit.id : null;
    this.rebuildAll();
  }

  private update3DLabels(): void {
    if (!this.plan || !this.showLabels || this.viewMode === '2d') return;
    const host = this.labels3dRef?.nativeElement;
    if (!host) return;

    const w = host.clientWidth;
    const h = host.clientHeight;
    for (const room of this.plan.rooms) {
      const el = host.querySelector(`[data-room-id="${room.id}"]`) as HTMLElement | null;
      if (!el) continue;
      const { x, z } = this.planService.getCentroid(room.points);
      const proj = this.sceneService.projectToScreen(x, 0.35, z, w, h);
      el.style.opacity = proj.visible ? '1' : '0';
      el.style.left = `${proj.left}px`;
      el.style.top = `${proj.top}px`;
    }
  }

  private handleResize = (): void => {
    const mount = this.threeMountRef.nativeElement;
    this.sceneService.resize(mount.clientWidth, mount.clientHeight);
    this.draw2D();
  };

  private sceneOptions() {
    return {
      wallHeight: this.wallHeight,
      cutaway: this.cutaway,
      showRoof: this.showRoof,
      materialMode: this.materialMode,
      selectedRoomId: this.selectedRoomId,
    };
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.handleResize);
    this.sceneService.dispose();
  }
}
