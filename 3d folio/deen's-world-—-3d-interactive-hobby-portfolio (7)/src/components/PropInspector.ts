import * as THREE from 'three';
import { HOBBY_STATION_MAP, HobbyId } from '../config/hobbyStations';
import { DrawerId, InspectableSubPropMeta } from './DrawerSystem';
import { isSoftwareBadgePropId } from './software-display/softwareData';

export type ObjectInteractionState =
  | 'idle'
  | 'hovered'
  | 'focused'
  | 'selected'
  | 'disabled';

export type InspectedPropInfo = {
  propId: string;
  title: string;
  category: string;
  subtitle: string;
  state: ObjectInteractionState;
  drawerId?: DrawerId;
};

type EmissiveRecord = {
  material: THREE.MeshStandardMaterial;
  baseHex: number;
  baseIntensity: number;
};

export type RegisteredPropEntry = InspectableSubPropMeta & {
  state: ObjectInteractionState;
  emissiveRecords: EmissiveRecord[];
  hitProxy?: THREE.Mesh;
  basePosition: THREE.Vector3;
  baseRotation: THREE.Euler;
  animBlend: number;
};

const STATION_MANAGED_PROP_IDS = new Set<string>([
  'painting-easel',
  'painting-palette',
  'painting-brushes',
  'ipad',
  'apple-pencil',
  'mechanical-keyboard',
  'gaming-mouse',
  'gamepad-controller',
  'badminton-shuttlecock',
  'esp32-module',
  'oled-breakout',
  'jumper-wires',
  'contact-phone',
  'contact-envelope',
]);

/**
 * Prop IDs and patterns that MUST NOT undergo physical hover/selection transforms
 * (floating, yawing, rolling). Books, manga, CDs, notebooks, shelf collections,
 * certificates, and plaques remain strictly stationary in their physical slots so they
 * never clip through shelves or furniture.
 */
export const STATIONARY_HOVER_PROP_IDS = new Set<string>([
  'shelf-books',
  'shelf-manga',
  'shelf-game-cds',
  'blog-notebook',
  'pc-tower',
  'ergonomic-chair',
  'corner-sketchbooks',
  'studio-headphones',
  'wall-identity',
  'behance-showcase',
  'software-board',
  'night-mode-lamp',
]);

export function isStationaryInspectableProp(propId: string): boolean {
  if (STATIONARY_HOVER_PROP_IDS.has(propId)) return true;
  if (isSoftwareBadgePropId(propId)) return true;
  const lower = propId.toLowerCase();
  return (
    lower.includes('book') ||
    lower.includes('manga') ||
    lower.includes('cd') ||
    lower.startsWith('shelf-') ||
    lower.startsWith('cert-') ||
    lower.startsWith('plaque-')
  );
}

const TURQUOISE_HIGHLIGHT_HEX = 0x2ec4b6;

/**
 * Computes a well-framed, unobstructed studio camera pose (`position` and `target`)
 * for inspecting any individual prop in the room using its world-space bounding box.
 */
export function computePropInspectionCameraFrame(
  object: THREE.Object3D,
  propId: string,
  drawerId?: DrawerId,
): {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
} {
  // 1. Non-snap 3D stations (Gaming, NAS, Electronics, Piano, 3D Printing) use their
  //    authored, test-verified left-balanced studio camera poses so the right-hand
  //    PropDetailsPanel never covers the inspected 3D station.
  if (propId.startsWith('station-')) {
    const stationId = propId.slice('station-'.length) as HobbyId;
    const station = HOBBY_STATION_MAP[stationId];
    if (station) {
      return {
        position: [...station.cameraPosition],
        target: [...station.cameraTarget],
        fov: station.fov,
      };
    }
  }

  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(object);
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);

  const maxDim = Math.max(size.x, size.y, size.z, 0.08);
  const dist = THREE.MathUtils.clamp(maxDim * 2.4, 0.34, 0.88);

  const camPos = new THREE.Vector3();

  if (isSoftwareBadgePropId(propId)) {
    // Wall-mounted Software & Creative Tools collector board sits flush against the back-right wall (Z ~ -1.38).
    // Frame perpendicular in front of the selected badge with a slight +X offset so the right-side
    // editorial SoftwareInspectionPanel sits cleanly beside the badge without obscuring it.
    const camX = THREE.MathUtils.clamp(center.x + 0.085, -1.42, 1.65);
    const camY = THREE.MathUtils.clamp(center.y - 0.01, 1.32, 2.25);
    const camZ = center.z + 0.44;
    return {
      position: [camX, camY, camZ],
      target: [center.x + 0.06, center.y - 0.005, center.z],
      fov: 30,
    };
  } else if (propId === 'wall-identity') {
    // Inner-left wall stacked circular Deen portrait above "DINESH A — DESIGNER | ARTIST" (Z ≈ -0.44)
    return {
      position: [0.42, 1.68, -0.40],
      target: [-1.58, 1.68, -0.64],
      fov: 34,
    };
  } else if (propId === 'behance-showcase') {
    // Front-left half of Left Wall (Z ≈ +0.76): tall vertical cyan-backlit Behance Showcase display.
    // Close-up perpendicular pose shifted right (-Z) so the glowing 3D display fills the
    // left half of the viewport beside the right-hand Behance Showcase close-up section.
    return {
      position: [0.20, 1.71, 0.72],
      target: [-1.58, 1.71, 0.36],
      fov: 38,
    };
  } else if (propId === 'ergonomic-chair') {
    return {
      position: [1.34, 1.18, 1.38],
      target: [0.36, 0.56, 0.28],
      fov: 30,
    };
  } else if (propId === 'pc-tower') {
    // Under-desk right PC Tower chassis: stay below tabletop underside (Y = 0.72) and frame the open cyan interior
    return {
      position: [0.38, 0.52, -0.12],
      target: [0.96, 0.27, -0.98],
      fov: 30,
    };
  } else if (drawerId || propId.startsWith('drawer-')) {
    // Drawers & drawer contents sit at X ~ -0.66 when open (outside the X = -0.80 left desk edge).
    const isSubItem = !propId.startsWith('drawer-');
    if (isSubItem) {
      camPos.set(center.x + 0.32, center.y + 0.28, center.z + 0.14);
    } else {
      camPos.set(-0.20, center.y + 0.36, 0.22);
    }
  } else if (
    propId === 'standalone-gpu' ||
    propId === 'pc-screwdriver' ||
    propId === 'pc-tool-mat' ||
    (center.x > 0.65 && center.y < 0.72)
  ) {
    // Under-desk right PC Tower props: keep camera below the Y = 0.72 tabletop underside
    // and in front of the Z = -0.56 desk edge so the tabletop never occludes the GPU on the PC case!
    camPos.set(center.x - 0.32, Math.min(center.y + 0.14, 0.63), center.z + 0.56);
  } else if (center.x < -0.82) {
    // Left desk props (iPad, Apple Pencil, Rolled Canvas, Easel, Palette, Brushes, Sketchbooks)
    camPos.set(
      center.x + dist * 0.76,
      center.y + dist * 0.66,
      center.z + dist * 0.52,
    );
  } else if (propId === 'blog-notebook') {
    // Close-up editorial view over the open Blog Notebook right next to the monitor (left-framed)
    camPos.set(center.x + 0.14, center.y + 0.24, center.z + 0.22);
    return {
      position: [
        THREE.MathUtils.clamp(camPos.x, -1.55, 3.6),
        THREE.MathUtils.clamp(camPos.y, 0.28, 2.55),
        THREE.MathUtils.clamp(camPos.z, -1.25, 2.8),
      ],
      target: [center.x + 0.08, center.y, center.z],
      fov: 28,
    };
  } else if (
    propId === 'shelf-books' ||
    propId === 'shelf-manga' ||
    propId === 'shelf-game-cds'
  ) {
    // Dedicated close-up framing for shelf collections (Books, Manga, Game CDs):
    // offset camera target slightly +X so the 3D spines fill the left viewport cleanly beside the list panel
    const closeDist = THREE.MathUtils.clamp(maxDim * 1.95, 0.42, 0.78);
    camPos.set(
      center.x + 0.18,
      center.y + 0.06,
      center.z + closeDist,
    );
    return {
      position: [
        THREE.MathUtils.clamp(camPos.x, -1.55, 3.6),
        THREE.MathUtils.clamp(camPos.y, 0.28, 2.55),
        THREE.MathUtils.clamp(camPos.z, -1.25, 2.8),
      ],
      target: [center.x + 0.14, center.y, center.z],
      fov: 30,
    };
  } else if (center.y > 1.18) {
    // Upper/lower hobby rack props (ESP32, Jumper Wires, OLED, Certificates, Plaques)
    camPos.set(
      center.x + dist * 0.28,
      center.y + dist * 0.22,
      center.z + dist * 0.90,
    );
  } else {
    // Main desk props (Headphones, etc.)
    camPos.set(
      center.x + dist * 0.28,
      center.y + dist * 0.54,
      center.z + dist * 0.88,
    );
  }

  // Clamp within safe room boundaries
  camPos.x = THREE.MathUtils.clamp(camPos.x, -1.55, 3.6);
  camPos.y = THREE.MathUtils.clamp(camPos.y, 0.28, 2.55);
  camPos.z = THREE.MathUtils.clamp(camPos.z, -1.25, 2.8);

  const rightTargetBias = center.x > -0.82 ? 0.09 : 0;

  return {
    position: [camPos.x, camPos.y, camPos.z],
    target: [center.x + rightTargetBias, center.y, center.z],
    fov: 28,
  };
}

/**
 * Manages the registry of all individually inspectable props across the workspace,
 * their `ObjectInteractionState` ('idle' | 'hovered' | 'focused' | 'selected' | 'disabled'),
 * padded raycast hit proxies for tiny props, and subtle turquoise hover/selection highlights.
 */
export class PropInspectionManager {
  private entries = new Map<string, RegisteredPropEntry>();
  private hoveredPropId: string | null = null;
  private selectedPropId: string | null = null;

  public registerProp(meta: InspectableSubPropMeta): void {
    if (this.entries.has(meta.propId)) {
      return;
    }

    const emissiveRecords: EmissiveRecord[] = [];
    const seenMaterials = new Set<THREE.Material>();
    // Software badges, board frame & Behance showcase preserve authentic artwork colors and manage their own highlights
    const isSoftwareBadge = isSoftwareBadgePropId(meta.propId);
    const preservesAuthenticSurface =
      isSoftwareBadge ||
      meta.propId === 'software-board' ||
      meta.propId === 'behance-showcase' ||
      meta.propId === 'night-mode-lamp';

    const skipPaddedHitProxy =
      meta.propId.startsWith('station-') ||
      meta.propId === 'pc-tower' ||
      meta.propId === 'ergonomic-chair' ||
      meta.propId === 'wall-identity' ||
      meta.propId === 'behance-showcase' ||
      meta.propId === 'software-board';

    meta.object.traverse((child) => {
      const existingPropId = child.userData.inspectPropId as string | undefined;
      if (!existingPropId || existingPropId === meta.propId) {
        child.userData.inspectPropId = meta.propId;
      }
      if (meta.drawerId && !child.userData.drawerId) {
        child.userData.drawerId = meta.drawerId;
      }
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.layers.enable(1);

        if (preservesAuthenticSurface) {
          return;
        }

        const registerMat = (mat: THREE.Material) => {
          if (
            mat instanceof THREE.MeshStandardMaterial &&
            !seenMaterials.has(mat) &&
            mat.emissiveIntensity < 0.9
          ) {
            seenMaterials.add(mat);
            const cloned = mat.clone();
            emissiveRecords.push({
              material: cloned,
              baseHex: cloned.emissive.getHex(),
              baseIntensity: cloned.emissiveIntensity,
            });
            return cloned;
          }
          return mat;
        };

        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(registerMat);
        } else if (mesh.material) {
          mesh.material = registerMat(mesh.material);
        }
      }
    });

    // Add a generous invisible bounding-box hit proxy so small props (Apple Pencil, Cars, ESP32, etc.)
    // are effortless to hover and click without pixel-hunting tiny triangles.
    // Skip padded box proxies on large furniture/station wrappers so nested sub-props stay independently clickable.
    let hitProxy: THREE.Mesh | undefined;
    if (!skipPaddedHitProxy) {
      meta.object.updateWorldMatrix(true, true);
      const localBox = new THREE.Box3().setFromObject(meta.object);
      if (!localBox.isEmpty()) {
        const worldCenter = new THREE.Vector3();
        const worldSize = new THREE.Vector3();
        localBox.getCenter(worldCenter);
        localBox.getSize(worldSize);

        const proxyW = Math.max(worldSize.x + 0.018, 0.045);
        const proxyH = Math.max(worldSize.y + 0.018, 0.036);
        const proxyD = Math.max(worldSize.z + 0.018, 0.045);

        const invMat = new THREE.Matrix4()
          .copy(meta.object.matrixWorld)
          .invert();
        const localCenter = worldCenter.clone().applyMatrix4(invMat);

        hitProxy = new THREE.Mesh(
          new THREE.BoxGeometry(proxyW, proxyH, proxyD),
          new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
        );
        hitProxy.name = `PropHitProxy_${meta.propId}`;
        hitProxy.position.copy(localCenter);
        hitProxy.layers.set(1);
        hitProxy.userData.inspectPropId = meta.propId;
        if (meta.drawerId) {
          hitProxy.userData.drawerId = meta.drawerId;
        }
        meta.object.add(hitProxy);
      }
    }

    this.entries.set(meta.propId, {
      ...meta,
      state: 'idle',
      emissiveRecords,
      hitProxy,
      basePosition: meta.object.position.clone(),
      baseRotation: meta.object.rotation.clone(),
      animBlend: 0,
    });
  }

  public registerProps(list: InspectableSubPropMeta[]): void {
    for (const item of list) {
      this.registerProp(item);
    }
  }

  public getProp(propId: string): RegisteredPropEntry | undefined {
    return this.entries.get(propId);
  }

  public getAllProps(): RegisteredPropEntry[] {
    return Array.from(this.entries.values());
  }

  public setHoveredProp(propId: string | null): InspectedPropInfo | null {
    if (this.hoveredPropId === propId) {
      return propId ? this.getPropInfo(propId) : null;
    }
    const prev = this.hoveredPropId;
    this.hoveredPropId = propId;
    if (prev) this.syncPropState(prev);
    if (propId) this.syncPropState(propId);
    return propId ? this.getPropInfo(propId) : null;
  }

  public setSelectedProp(propId: string | null): InspectedPropInfo | null {
    const prev = this.selectedPropId;
    this.selectedPropId = propId;
    if (prev) this.syncPropState(prev);
    if (propId) this.syncPropState(propId);
    return propId ? this.getPropInfo(propId) : null;
  }

  public getSelectedPropInfo(): InspectedPropInfo | null {
    return this.selectedPropId ? this.getPropInfo(this.selectedPropId) : null;
  }

  private syncPropState(propId: string): void {
    const entry = this.entries.get(propId);
    if (!entry) return;
    if (entry.state === 'disabled') return;

    if (this.selectedPropId === propId) {
      entry.state = 'selected';
    } else if (this.hoveredPropId === propId) {
      entry.state = 'hovered';
    } else {
      entry.state = 'idle';
    }
  }

  public getPropInfo(propId: string): InspectedPropInfo | null {
    const entry = this.entries.get(propId);
    if (!entry) return null;
    return {
      propId: entry.propId,
      title: entry.title,
      category: entry.category,
      subtitle: entry.subtitle,
      state: entry.state,
      drawerId: entry.drawerId,
    };
  }

  /**
   * Smoothly damps emissive turquoise highlight and looping hover/selection animation
   * across all registered props based on their current `ObjectInteractionState`.
   */
  public update(dt: number, elapsedSec = 0): void {
    const clampedDt = Math.min(dt, 0.1);
    for (const entry of this.entries.values()) {
      const isHovered = entry.state === 'hovered';
      const isSelected =
        entry.state === 'selected' || entry.state === 'focused';
      const isActive = isHovered || isSelected;

      for (const rec of entry.emissiveRecords) {
        if (isActive) {
          rec.material.emissive.setHex(TURQUOISE_HIGHLIGHT_HEX);
          const targetInt = isHovered ? 0.24 : 0.14;
          rec.material.emissiveIntensity = THREE.MathUtils.damp(
            rec.material.emissiveIntensity,
            targetInt,
            14,
            clampedDt,
          );
        } else {
          rec.material.emissive.setHex(rec.baseHex);
          rec.material.emissiveIntensity = THREE.MathUtils.damp(
            rec.material.emissiveIntensity,
            rec.baseIntensity,
            12,
            clampedDt,
          );
        }
      }

      // Skip transform animation on drawer shells (handled by DrawerSystem),
      // station-managed sub-props (handled by station.updateStationAnimation),
      // and stationary props (books, manga, CDs, notebooks, plaques, certificates)
      // to completely prevent clipping and erratic group movement
      const isDrawerShell = entry.propId.startsWith('drawer-');
      const isStationWrapper = entry.propId.startsWith('station-');
      const isStationary = isStationaryInspectableProp(entry.propId);

      if (
        !isDrawerShell &&
        !isStationWrapper &&
        !isStationary &&
        !STATION_MANAGED_PROP_IDS.has(entry.propId)
      ) {
        const targetBlend = isActive ? 1.0 : 0.0;
        entry.animBlend = THREE.MathUtils.damp(
          entry.animBlend,
          targetBlend,
          isActive ? 10 : 8,
          clampedDt,
        );
        if (entry.animBlend < 0.001 && targetBlend === 0) {
          entry.animBlend = 0;
          entry.object.position.copy(entry.basePosition);
          entry.object.rotation.copy(entry.baseRotation);
        } else {
          const liftWave =
            (0.007 + Math.sin(elapsedSec * 4.2) * 0.0045) * entry.animBlend;
          const yawWave = Math.sin(elapsedSec * 3.2) * 0.065 * entry.animBlend;
          const rollWave = Math.cos(elapsedSec * 3.8) * 0.035 * entry.animBlend;
          entry.object.position.set(
            entry.basePosition.x,
            entry.basePosition.y + liftWave,
            entry.basePosition.z,
          );
          entry.object.rotation.set(
            entry.baseRotation.x,
            entry.baseRotation.y + yawWave,
            entry.baseRotation.z + rollWave,
          );
        }
      } else {
        // Enforce that stationary or managed props remain locked at their base transform
        entry.animBlend = 0;
        if (
          !isDrawerShell &&
          !isStationWrapper &&
          !STATION_MANAGED_PROP_IDS.has(entry.propId)
        ) {
          entry.object.position.copy(entry.basePosition);
          entry.object.rotation.copy(entry.baseRotation);
        }
      }
    }
  }
}
