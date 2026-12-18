import * as THREE from 'three';
import gsap from 'gsap';

export const ASSEMBLY_BPM = 120;
export const BEAT_DURATION_SEC = 60 / ASSEMBLY_BPM; // 0.5s per beat

export type AssemblyPhaseId =
  | 'foundation'
  | 'architecture'
  | 'furniture'
  | 'props'
  | 'lighting';

export const PHASE_SHORT_NAMES: Record<AssemblyPhaseId, string> = {
  foundation: 'FOUNDATION',
  architecture: 'STRUCTURE',
  furniture: 'FURNITURE',
  props: 'PROPS',
  lighting: 'LIGHTING',
};

export type AssemblyBeatState = {
  beatIndex: number;
  beatFraction: number;
  pulse: number;
};

export type AssemblyCameraOffset = {
  pos: [number, number, number];
  target: [number, number, number];
  fovDelta: number;
};

/**
 * Computes the quantized 120 BPM beat index, intra-beat fraction, and exponential decay pulse (`1 -> 0`).
 */
export function resolveAssemblyBeatState(timeSec: number): AssemblyBeatState {
  const safeTime = Number.isFinite(timeSec) ? Math.max(0, timeSec) : 0;
  const beatFloat = safeTime / BEAT_DURATION_SEC;
  const beatIndex = Math.floor(beatFloat);
  const beatFraction = beatFloat - beatIndex;
  const pulse = Math.exp(-beatFraction * 5.2);
  return { beatIndex, beatFraction, pulse };
}

/**
 * Resolves the active choreography phase from a GSAP timeline timestamp (in seconds).
 */
export function resolveAssemblyPhaseAtTime(timeSec: number): AssemblyPhaseId {
  if (timeSec < 0.5) return 'foundation';
  if (timeSec < 1.0) return 'architecture';
  if (timeSec < 1.5) return 'furniture';
  if (timeSec < 2.25) return 'props';
  return 'lighting';
}

/**
 * Parent container groups that must be traversed *through* rather than animated as a single block,
 * allowing floors, walls, desk slabs/legs, rack uprights/shelves, and individual props to fly in separately.
 */
export const CONTAINER_GROUP_PATTERNS: readonly RegExp[] = [
  /^StudioRoom$/i,
  /^StudioFurniture$/i,
  /^ContinuousLDesk$/i,
  /^PcMaintenanceScene$/i,
  /^WallHobbyRack$/i,
  /^SoftwareToolsDisplayBoard$/i,
  /^HobbyStation_/i,
  /^GamingStation$/i,
];

/**
 * Invisible hit proxies, shader outlines, night-only halos/strips, and contact shadows that must never
 * appear prematurely or be mutated during the room assembly choreography.
 */
export const IGNORED_OBJECT_PATTERNS: readonly RegExp[] = [
  /^SpecialElementShaderPad$/i,
  /_ShaderOutline$/i,
  /^PropHitProxy_/i,
  /^PortraitNightHalo$/i,
  /^RackNightLedStrip$/i,
  /^RackNightUpWash$/i,
];

type CachedMaterialState = {
  material: THREE.Material;
  transparent: boolean;
  opacity: number;
  depthWrite: boolean;
};

type CachedLightState = {
  light: THREE.Light;
  baseIntensity: number;
  isInterior: boolean;
};

type FurnitureTier = 0 | 1 | 2;

type TargetSubKind =
  | 'foundation-base'
  | 'foundation-rug'
  | 'wall-left'
  | 'wall-back'
  | 'wall-panel-back'
  | 'ceiling-drop'
  | 'furniture-right'
  | 'furniture-left'
  | 'furniture-back'
  | 'furniture-default'
  | 'prop'
  | 'wash';

type ArcFlightProfile = {
  startPos: THREE.Vector3;
  ctrlPos: THREE.Vector3;
  startRot: THREE.Euler;
  startScale: THREE.Vector3;
  peakScaleMul: number;
  fadeOpacity: boolean;
};

type CachedObjectTarget = {
  object: THREE.Object3D;
  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale: THREE.Vector3;
  visible: boolean;
  phase: AssemblyPhaseId;
  subKind: TargetSubKind;
  furnitureTier: FurnitureTier;
  worldX: number;
  worldY: number;
  worldZ: number;
  materials: CachedMaterialState[];
};

export type RoomAssemblyControllerOptions = {
  scene: THREE.Scene;
  onProgress?: (
    progress: number,
    activePhase: AssemblyPhaseId,
    beatState: AssemblyBeatState,
  ) => void;
  onInteriorLightRevealUpdate?: (reveal: number) => void;
  onCameraOffsetUpdate?: (offset: AssemblyCameraOffset | null) => void;
  onComplete?: () => void;
};

export type RoomAssemblyController = {
  prepareInitialState: () => void;
  playAssembly: () => void;
  replayAssembly: () => void;
  skipToAssembled: () => void;
  cancelCameraTween: () => void;
  isPlaying: () => boolean;
  getProgress: () => number;
  getCurrentPhase: () => AssemblyPhaseId;
  getBeatState: () => AssemblyBeatState;
  dispose: () => void;
};

function matchesAnyPattern(
  name: string,
  patterns: readonly RegExp[],
): boolean {
  if (!name) return false;
  for (let i = 0; i < patterns.length; i++) {
    if (patterns[i].test(name)) return true;
  }
  return false;
}

function isUnnamedTransparentHitMesh(obj: THREE.Object3D): boolean {
  if (obj.name) return false;
  const mesh = obj as THREE.Mesh;
  if (!mesh.isMesh) return false;
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  return (
    mats.length > 0 &&
    mats.every((m) => Boolean(m) && m.transparent === true && m.opacity === 0)
  );
}

function shouldIgnoreObject(obj: THREE.Object3D): boolean {
  if ((obj as THREE.Light).isLight || (obj as THREE.Camera).isCamera) {
    return true;
  }
  if (
    obj.userData?.isContactShadow === true ||
    obj.userData?.excludeFromAssembly === true
  ) {
    return true;
  }
  if (matchesAnyPattern(obj.name, IGNORED_OBJECT_PATTERNS)) {
    return true;
  }
  if (isUnnamedTransparentHitMesh(obj)) {
    return true;
  }
  return false;
}

function classifyTarget(
  obj: THREE.Object3D,
  worldX: number,
  worldZ: number,
): {
  phase: AssemblyPhaseId;
  subKind: TargetSubKind;
  furnitureTier: FurnitureTier;
} {
  const name = obj.name || '';

  // Phase 1: Foundation
  if (/^StudioFloor$/i.test(name) || /^StudioPlinthBase$/i.test(name)) {
    return { phase: 'foundation', subKind: 'foundation-base', furnitureTier: 0 };
  }
  if (/^StudioAreaRug$/i.test(name)) {
    return { phase: 'foundation', subKind: 'foundation-rug', furnitureTier: 0 };
  }

  // Phase 5: Architectural Wall & Cubby Washes
  if (
    /^LeftUnderDeskWallWash$/i.test(name) ||
    /^BackUnderDeskWallWash$/i.test(name) ||
    /^RackCubbyWash_/i.test(name) ||
    /^RackUnderShelfWash$/i.test(name)
  ) {
    return { phase: 'lighting', subKind: 'wash', furnitureTier: 0 };
  }

  // Phase 2: Architecture
  if (/^LeftWall/i.test(name)) {
    return { phase: 'architecture', subKind: 'wall-left', furnitureTier: 0 };
  }
  if (/^BackWall/i.test(name)) {
    return { phase: 'architecture', subKind: 'wall-back', furnitureTier: 0 };
  }
  if (
    /^SoftwareBoard(BackPlate|TopRail|BottomRail|LeftRail|RightRail|CenterDivider|Title|CategoryHeader)/i.test(
      name,
    )
  ) {
    return {
      phase: 'architecture',
      subKind: 'wall-panel-back',
      furnitureTier: 0,
    };
  }
  if (/ceiling|skylight/i.test(name)) {
    return { phase: 'architecture', subKind: 'ceiling-drop', furnitureTier: 0 };
  }

  // Phase 3: Furniture (three 16th-beat tiers)
  const isFurnitureTier0 =
    /^(DeskSupportLeg|DeskFootGlide|DeskLeftEndStretcher|DeskRightEndStretcher|RackOuterUpright)$/i.test(
      name,
    );
  const isFurnitureTier1 =
    /^(DeskMainFrontApron|DeskMainBackApron|DeskLeftInnerApron|DeskLeftOuterApron|RackLowerShelf|RackUpperShelf|RackTopCapShelf|RackLowerDivider|RackUpperDivider|RackShelfLedStrip|RackBottomLedStrip|UnderDeskTwoDrawerCabinet|InteractiveDrawerCabinet|PcTowerChassisBody)$/i.test(
      name,
    );
  const isFurnitureTier2 =
    /^(DeskMainTopSlab|DeskLeftWingSlab|DeskLeftInnerEdgeTrim|DeskBackFrontEdgeTrim|ErgonomicChair)$/i.test(
      name,
    );

  if (isFurnitureTier0 || isFurnitureTier1 || isFurnitureTier2) {
    const tier: FurnitureTier = isFurnitureTier0 ? 0 : isFurnitureTier1 ? 1 : 2;
    let subKind: TargetSubKind = 'furniture-default';
    if (/^ErgonomicChair$/i.test(name) || (worldX > 0.35 && worldZ > -0.6)) {
      subKind = 'furniture-right';
    } else if (
      /^DeskLeft/i.test(name) ||
      /^InteractiveDrawerCabinet$/i.test(name) ||
      worldX < -0.75
    ) {
      subKind = 'furniture-left';
    } else if (
      /^Rack/i.test(name) ||
      /^DeskMainBackApron$/i.test(name) ||
      /^UnderDeskTwoDrawerCabinet$/i.test(name) ||
      /^PcTowerChassisBody$/i.test(name) ||
      worldZ <= -0.9
    ) {
      subKind = 'furniture-back';
    }
    return { phase: 'furniture', subKind, furnitureTier: tier };
  }

  // Phase 4: All Studio Props & Interactive Stations
  return { phase: 'props', subKind: 'prop', furnitureTier: 0 };
}

function collectObjectMaterials(root: THREE.Object3D): CachedMaterialState[] {
  const seen = new Set<THREE.Material>();
  const states: CachedMaterialState[] = [];

  const visit = (node: THREE.Object3D) => {
    if (node !== root && shouldIgnoreObject(node)) {
      return;
    }
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh && mesh.material) {
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const mat of mats) {
        if (!mat || seen.has(mat)) continue;
        seen.add(mat);
        states.push({
          material: mat,
          transparent: mat.transparent,
          opacity: mat.opacity,
          depthWrite: mat.depthWrite,
        });
      }
    }
    for (const child of node.children) {
      visit(child);
    }
  };

  visit(root);
  return states;
}

function restoreMaterials(materials: CachedMaterialState[]): void {
  for (let i = 0; i < materials.length; i++) {
    const state = materials[i];
    state.material.transparent = state.transparent;
    state.material.opacity = state.opacity;
    state.material.depthWrite = state.depthWrite;
  }
}

function setMaterialsOpacity(
  materials: CachedMaterialState[],
  alpha: number,
  forceTransparent: boolean,
): void {
  for (let i = 0; i < materials.length; i++) {
    const state = materials[i];
    if (forceTransparent) {
      state.material.transparent = true;
      state.material.depthWrite = alpha >= 0.99 ? state.depthWrite : false;
    } else {
      state.material.transparent = state.transparent;
      state.material.depthWrite = state.depthWrite;
    }
    state.material.opacity = state.opacity * alpha;
  }
}

/**
 * Evaluates a quadratic Bezier point `(1-t)^2 * start + 2(1-t)t * ctrl + t^2 * end`.
 */
function evalQuadraticArcInto(
  out: THREE.Vector3,
  start: THREE.Vector3,
  ctrl: THREE.Vector3,
  end: THREE.Vector3,
  t: number,
): void {
  const omt = 1 - t;
  const w0 = omt * omt;
  const w1 = 2 * omt * t;
  const w2 = t * t;
  out.set(
    w0 * start.x + w1 * ctrl.x + w2 * end.x,
    w0 * start.y + w1 * ctrl.y + w2 * end.y,
    w0 * start.z + w1 * ctrl.z + w2 * end.z,
  );
}

/**
 * Computes a spatially varied, aesthetic Bezier flight arc + subtle tilt settle for each object
 * based on its phase, architectural wing, and deterministic index.
 */
function buildArcProfile(
  target: CachedObjectTarget,
  propIndex: number,
): ArcFlightProfile {
  const end = target.position;
  const endRot = target.rotation;
  const endScale = target.scale;

  let dx = 0;
  let dy = 0;
  let dz = 0;
  let arcLiftX = 0;
  let arcLiftY = 0;
  let arcLiftZ = 0;
  let rotDx = 0;
  let rotDy = 0;
  let rotDz = 0;
  let startScaleMul = 1;
  let peakScaleMul = 1;
  let fadeOpacity = false;

  switch (target.subKind) {
    case 'foundation-base':
      dy = -1.75;
      arcLiftY = 0.14;
      rotDy = -0.07;
      startScaleMul = 0.86;
      fadeOpacity = true;
      break;
    case 'foundation-rug':
      dx = 0.24;
      dy = -0.85;
      dz = 0.34;
      arcLiftY = 0.32;
      rotDy = 0.12;
      startScaleMul = 0.001;
      peakScaleMul = 1.03;
      break;
    case 'wall-left':
      dx = -2.2;
      dy = 0.15;
      dz = 0.18;
      arcLiftY = 0.24;
      rotDz = 0.04;
      fadeOpacity = true;
      break;
    case 'wall-back':
      dx = 0.18;
      dy = 0.15;
      dz = -2.2;
      arcLiftY = 0.24;
      rotDx = -0.04;
      fadeOpacity = true;
      break;
    case 'wall-panel-back':
      dy = 0.38;
      dz = -0.85;
      arcLiftY = 0.2;
      arcLiftZ = 0.16;
      rotDx = -0.08;
      fadeOpacity = true;
      break;
    case 'ceiling-drop':
      dy = 1.4;
      arcLiftY = 0.15;
      fadeOpacity = true;
      break;
    case 'furniture-right':
      dx = 0.85;
      dy = 0.35;
      dz = 0.65;
      arcLiftX = 0.14;
      arcLiftY = 0.44;
      arcLiftZ = 0.12;
      rotDy = /^ErgonomicChair$/i.test(target.object.name) ? 0.48 : 0.14;
      rotDz = -0.06;
      startScaleMul = 0.9;
      break;
    case 'furniture-left':
      dx = -0.8;
      dy = 0.55;
      dz = 0.22;
      arcLiftX = -0.12;
      arcLiftY = 0.36;
      rotDy = -0.12;
      rotDz = 0.06;
      startScaleMul = 0.9;
      break;
    case 'furniture-back':
      dy = 0.42;
      dz = -0.75;
      arcLiftY = 0.34;
      arcLiftZ = 0.14;
      rotDx = -0.09;
      startScaleMul = 0.9;
      break;
    case 'furniture-default':
      dx = 0.22;
      dy = 0.78;
      dz = 0.24;
      arcLiftY = 0.38;
      rotDx = 0.05;
      rotDy = -0.07;
      startScaleMul = 0.9;
      break;
    case 'wash':
      fadeOpacity = true;
      break;
    case 'prop': {
      // Varied aesthetic radial/wing arcs so props swoop gracefully into place rather than dropping straight down
      const sideSign = propIndex % 2 === 0 ? 1 : -1;
      const spreadJitter = ((propIndex % 5) - 2) * 0.06;
      startScaleMul = 0.001;
      peakScaleMul = 1.06;

      if (target.worldX < -0.68) {
        // Left wall & left desk wing: swoop inward from left-front with upward bow
        dx = -0.38 - (propIndex % 3) * 0.07;
        dy = 0.38 + (propIndex % 2) * 0.08;
        dz = 0.22 + spreadJitter;
        arcLiftX = -0.06;
        arcLiftY = 0.28;
        rotDy = -0.22;
        rotDz = 0.1;
      } else if (target.worldZ < -1.0 || target.worldY > 1.28) {
        // Back wall, hobby rack & software badges: arc forward and down from upper-back gallery plane
        dx = sideSign * 0.16 + spreadJitter;
        dy = 0.34 + (propIndex % 3) * 0.06;
        dz = -0.28;
        arcLiftY = 0.26;
        arcLiftZ = 0.18;
        rotDx = -0.14;
        rotDy = sideSign * 0.12;
      } else if (target.worldX > 0.45) {
        // Right wing (piano, headphones, night lamp, NAS, PC tools, floor plant): sweep from right-front
        dx = 0.42 + (propIndex % 3) * 0.06;
        dy = 0.42;
        dz = 0.24 + spreadJitter;
        arcLiftX = 0.08;
        arcLiftY = 0.3;
        rotDy = 0.24;
        rotDz = -0.09;
      } else {
        // Central desk hero props: lively alternating parabolic fan arcs
        dx = sideSign * (0.28 + (propIndex % 3) * 0.07);
        dy = 0.46 + (propIndex % 2) * 0.06;
        dz = 0.26 + spreadJitter;
        arcLiftX = sideSign * 0.08;
        arcLiftY = 0.32;
        rotDy = sideSign * 0.2;
        rotDx = 0.08;
      }
      break;
    }
  }

  const startPos = new THREE.Vector3(end.x + dx, end.y + dy, end.z + dz);
  const ctrlPos = new THREE.Vector3(
    (startPos.x + end.x) * 0.5 + arcLiftX,
    Math.max(startPos.y, end.y) + arcLiftY,
    (startPos.z + end.z) * 0.5 + arcLiftZ,
  );
  const startRot = new THREE.Euler(
    endRot.x + rotDx,
    endRot.y + rotDy,
    endRot.z + rotDz,
    endRot.order,
  );
  const startScale = new THREE.Vector3(
    endScale.x * startScaleMul,
    endScale.y * startScaleMul,
    endScale.z * startScaleMul,
  );

  return {
    startPos,
    ctrlPos,
    startRot,
    startScale,
    peakScaleMul,
    fadeOpacity,
  };
}

/**
 * Creates a non-destructive 120 BPM reverse-exploded architectural assembly controller for the 3D studio scene.
 * Caches exact authored transforms, material flags, and light intensities once during setup so repeated
 * `replayAssembly()` and `skipToAssembled()` calls never drift.
 */
export function createRoomAssemblyController(
  options: RoomAssemblyControllerOptions,
): RoomAssemblyController {
  const {
    scene,
    onProgress,
    onInteriorLightRevealUpdate,
    onCameraOffsetUpdate,
    onComplete,
  } = options;

  scene.updateMatrixWorld(true);

  const cachedTargets: CachedObjectTarget[] = [];
  const cachedLights: CachedLightState[] = [];
  const tempWorldPos = new THREE.Vector3();

  // 1. Collect lights (global vs interior)
  scene.traverse((obj) => {
    const light = obj as THREE.Light;
    if (!light.isLight) return;
    const isGlobal =
      (light as THREE.HemisphereLight).isHemisphereLight ||
      (light as THREE.DirectionalLight).isDirectionalLight;
    cachedLights.push({
      light,
      baseIntensity: light.intensity,
      isInterior: !isGlobal,
    });
  });

  // 2. Non-destructive hierarchy traversal avoiding parent/descendant animation collisions
  const traverseObjects = (node: THREE.Object3D) => {
    if (shouldIgnoreObject(node)) {
      return;
    }
    if (matchesAnyPattern(node.name, CONTAINER_GROUP_PATTERNS)) {
      for (const child of node.children) {
        traverseObjects(child);
      }
      return;
    }

    node.getWorldPosition(tempWorldPos);
    const { phase, subKind, furnitureTier } = classifyTarget(
      node,
      tempWorldPos.x,
      tempWorldPos.z,
    );
    cachedTargets.push({
      object: node,
      position: node.position.clone(),
      rotation: node.rotation.clone(),
      scale: node.scale.clone(),
      visible: node.visible,
      phase,
      subKind,
      furnitureTier,
      worldX: tempWorldPos.x,
      worldY: tempWorldPos.y,
      worldZ: tempWorldPos.z,
      materials: collectObjectMaterials(node),
    });
  };

  for (const child of scene.children) {
    traverseObjects(child);
  }

  // Precompute deterministic arc profiles once
  let propIdxCounter = 0;
  const arcProfiles = new Map<CachedObjectTarget, ArcFlightProfile>();
  for (const target of cachedTargets) {
    const idx = target.phase === 'props' ? propIdxCounter++ : 0;
    arcProfiles.set(target, buildArcProfile(target, idx));
  }

  let mainTimeline: gsap.core.Timeline | null = null;
  let cameraTween: gsap.core.Tween | null = null;
  let currentProgress = 0;
  let currentPhase: AssemblyPhaseId = 'foundation';
  let currentBeatState: AssemblyBeatState = resolveAssemblyBeatState(0);
  let playing = false;

  const killAnimations = () => {
    if (mainTimeline) {
      mainTimeline.kill();
      mainTimeline = null;
    }
    if (cameraTween) {
      cameraTween.kill();
      cameraTween = null;
    }
    playing = false;
  };

  const applyInteriorLightReveal = (reveal: number) => {
    const clamped = Math.max(0, Math.min(1, reveal));
    for (let i = 0; i < cachedLights.length; i++) {
      const l = cachedLights[i];
      if (l.isInterior) {
        l.light.intensity = l.baseIntensity * clamped;
      }
    }
    for (let i = 0; i < cachedTargets.length; i++) {
      const target = cachedTargets[i];
      if (target.phase === 'lighting') {
        target.object.visible = clamped > 0.005 ? target.visible : false;
        setMaterialsOpacity(target.materials, clamped, true);
      }
    }
    onInteriorLightRevealUpdate?.(clamped);
  };

  const applyTargetArcState = (
    target: CachedObjectTarget,
    profile: ArcFlightProfile,
    rawT: number,
  ) => {
    const t = Math.max(0, Math.min(1, rawT));
    evalQuadraticArcInto(
      target.object.position,
      profile.startPos,
      profile.ctrlPos,
      target.position,
      t,
    );

    const rotT = 1 - (1 - t) * (1 - t);
    target.object.rotation.set(
      profile.startRot.x + (target.rotation.x - profile.startRot.x) * rotT,
      profile.startRot.y + (target.rotation.y - profile.startRot.y) * rotT,
      profile.startRot.z + (target.rotation.z - profile.startRot.z) * rotT,
      target.rotation.order,
    );

    if (profile.peakScaleMul > 1.001) {
      // Single-pass smooth pop: startScale -> peakScaleMul around t=0.68 -> exact target.scale at t=1
      let sFactor: number;
      if (t <= 0.68) {
        const u = t / 0.68;
        const startRatio = profile.startScale.x / Math.max(1e-4, target.scale.x);
        sFactor = startRatio + (profile.peakScaleMul - startRatio) * u;
      } else {
        const u = (t - 0.68) / 0.32;
        sFactor = profile.peakScaleMul + (1 - profile.peakScaleMul) * u;
      }
      target.object.scale.set(
        target.scale.x * sFactor,
        target.scale.y * sFactor,
        target.scale.z * sFactor,
      );
    } else {
      target.object.scale.set(
        profile.startScale.x + (target.scale.x - profile.startScale.x) * t,
        profile.startScale.y + (target.scale.y - profile.startScale.y) * t,
        profile.startScale.z + (target.scale.z - profile.startScale.z) * t,
      );
    }

    if (profile.fadeOpacity) {
      const alpha = Math.min(1, t / 0.78);
      if (alpha >= 0.999) {
        restoreMaterials(target.materials);
      } else {
        setMaterialsOpacity(target.materials, alpha, true);
      }
    }
  };

  const prepareInitialState = () => {
    killAnimations();

    for (let i = 0; i < cachedTargets.length; i++) {
      const target = cachedTargets[i];
      const profile = arcProfiles.get(target)!;
      target.object.position.copy(profile.startPos);
      target.object.rotation.copy(profile.startRot);
      target.object.scale.copy(profile.startScale);
      target.object.visible = false;
      if (profile.fadeOpacity) {
        setMaterialsOpacity(target.materials, 0, true);
      } else {
        restoreMaterials(target.materials);
      }
    }

    for (let i = 0; i < cachedLights.length; i++) {
      const l = cachedLights[i];
      l.light.intensity = l.isInterior ? 0 : l.baseIntensity;
    }
    onInteriorLightRevealUpdate?.(0);

    onCameraOffsetUpdate?.({
      pos: [0.54, 0.3, 0.62],
      target: [0, -0.05, 0],
      fovDelta: 3.2,
    });

    currentProgress = 0;
    currentPhase = 'foundation';
    currentBeatState = resolveAssemblyBeatState(0);
    onProgress?.(0, currentPhase, currentBeatState);
  };

  const skipToAssembled = () => {
    killAnimations();

    for (let i = 0; i < cachedTargets.length; i++) {
      const target = cachedTargets[i];
      target.object.position.copy(target.position);
      target.object.rotation.copy(target.rotation);
      target.object.scale.copy(target.scale);
      target.object.visible = target.visible;
      restoreMaterials(target.materials);
    }

    for (let i = 0; i < cachedLights.length; i++) {
      cachedLights[i].light.intensity = cachedLights[i].baseIntensity;
    }
    onInteriorLightRevealUpdate?.(1);
    onCameraOffsetUpdate?.(null);

    currentProgress = 1;
    currentPhase = 'lighting';
    currentBeatState = resolveAssemblyBeatState(3.0);
    onProgress?.(1, currentPhase, currentBeatState);
  };

  const cancelCameraTween = () => {
    if (cameraTween) {
      cameraTween.kill();
      cameraTween = null;
    }
    onCameraOffsetUpdate?.(null);
  };

  const scheduleArcTween = (
    tl: gsap.core.Timeline,
    target: CachedObjectTarget,
    startAt: number,
    duration: number,
    ease: string,
  ) => {
    const profile = arcProfiles.get(target)!;
    const proxy = { t: 0 };
    let started = false;
    tl.to(
      proxy,
      {
        t: 1,
        duration,
        ease,
        onUpdate: () => {
          if (!started) {
            started = true;
            target.object.visible = target.visible;
          }
          applyTargetArcState(target, profile, proxy.t);
        },
        onComplete: () => {
          target.object.position.copy(target.position);
          target.object.rotation.copy(target.rotation);
          target.object.scale.copy(target.scale);
          target.object.visible = target.visible;
          if (profile.fadeOpacity) {
            restoreMaterials(target.materials);
          }
        },
      },
      startAt,
    );
  };

  const playAssembly = () => {
    prepareInitialState();
    playing = true;

    const tl = gsap.timeline({
      onUpdate: () => {
        const t = tl.time();
        const prog = tl.progress();
        currentProgress = prog;
        currentPhase = resolveAssemblyPhaseAtTime(t);
        currentBeatState = resolveAssemblyBeatState(t);
        onProgress?.(prog, currentPhase, currentBeatState);
      },
      onComplete: () => {
        playing = false;
        for (let i = 0; i < cachedTargets.length; i++) {
          const target = cachedTargets[i];
          target.object.position.copy(target.position);
          target.object.rotation.copy(target.rotation);
          target.object.scale.copy(target.scale);
          target.object.visible = target.visible;
          restoreMaterials(target.materials);
        }
        applyInteriorLightReveal(1);
        currentProgress = 1;
        currentPhase = 'lighting';
        currentBeatState = resolveAssemblyBeatState(tl.duration());
        onProgress?.(1, currentPhase, currentBeatState);
        onComplete?.();
      },
    });
    mainTimeline = tl;

    // Register beat-quantized phase labels
    tl.addLabel('foundation', 0.0);
    tl.addLabel('architecture', 0.5);
    tl.addLabel('furniture', 1.0);
    tl.addLabel('props', 1.5);
    tl.addLabel('lighting', 2.25);

    // Phase 1 — Beat 1 (0.00s): Foundation slabs & rug hop
    const foundationBases = cachedTargets.filter(
      (t) => t.subKind === 'foundation-base',
    );
    foundationBases.forEach((target, idx) => {
      scheduleArcTween(tl, target, idx * 0.0625, 0.55, 'power3.out');
    });

    const foundationRugs = cachedTargets.filter(
      (t) => t.subKind === 'foundation-rug',
    );
    foundationRugs.forEach((target) => {
      scheduleArcTween(tl, target, 0.25, 0.45, 'back.out(1.25)');
    });

    // Phase 2 — Beat 2 (0.50s): Architecture (walls, crown caps, cornices, baseboards, board frame)
    const archTargets = cachedTargets.filter((t) => t.phase === 'architecture');
    archTargets.forEach((target, idx) => {
      scheduleArcTween(tl, target, 0.5 + idx * 0.03125, 0.575, 'power3.out');
    });

    // Phase 3 — Beat 3 (1.00s): Furniture across three 16th-beat tiers (0s, 0.125s, 0.25s)
    const furnitureTargets = cachedTargets
      .filter((t) => t.phase === 'furniture')
      .sort((a, b) => a.furnitureTier - b.furnitureTier || a.worldX - b.worldX);
    const tierCounters: Record<FurnitureTier, number> = { 0: 0, 1: 0, 2: 0 };

    furnitureTargets.forEach((target) => {
      const tierDelay = target.furnitureTier * 0.125;
      const idxInTier = tierCounters[target.furnitureTier]++;
      const startAt = 1.0 + tierDelay + Math.min(0.1, idxInTier * 0.012);
      scheduleArcTween(tl, target, startAt, 0.525, 'back.out(1.25)');
    });

    // Phase 4 — Beat 4 (1.50s): Studio props & stations tight staccato arc burst
    const propTargets = cachedTargets
      .filter((t) => t.phase === 'props')
      .sort((a, b) => a.worldX + a.worldZ - (b.worldX + b.worldZ));
    const propStagger = Math.min(
      0.032,
      0.725 / Math.max(1, propTargets.length),
    );

    propTargets.forEach((target, idx) => {
      scheduleArcTween(tl, target, 1.5 + idx * propStagger, 0.38, 'power3.out');
    });

    // Phase 5 — Beat 5 (2.25s -> 3.00s): Interior lighting & wall/cubby washes swell warmly
    const lightRevealProxy = { value: 0 };
    tl.to(
      lightRevealProxy,
      {
        value: 1,
        duration: 0.75,
        ease: 'power2.out',
        onUpdate: () => {
          applyInteriorLightReveal(lightRevealProxy.value);
        },
      },
      2.25,
    );

    // Synced camera ease-in tween (separate from mainTimeline so cancelCameraTween kills ONLY camera)
    const timelineDuration = Math.max(3.0, tl.duration());
    const camOffsetProxy = {
      posX: 0.54,
      posY: 0.3,
      posZ: 0.62,
      targetX: 0,
      targetY: -0.05,
      targetZ: 0,
      fovDelta: 3.2,
    };
    cameraTween = gsap.to(camOffsetProxy, {
      posX: 0,
      posY: 0,
      posZ: 0,
      targetX: 0,
      targetY: 0,
      targetZ: 0,
      fovDelta: 0,
      duration: Math.max(1.8, timelineDuration * 0.96),
      ease: 'power3.out',
      onUpdate: () => {
        onCameraOffsetUpdate?.({
          pos: [camOffsetProxy.posX, camOffsetProxy.posY, camOffsetProxy.posZ],
          target: [
            camOffsetProxy.targetX,
            camOffsetProxy.targetY,
            camOffsetProxy.targetZ,
          ],
          fovDelta: camOffsetProxy.fovDelta,
        });
      },
      onComplete: () => {
        cameraTween = null;
        onCameraOffsetUpdate?.(null);
      },
    });
  };

  const replayAssembly = () => {
    playAssembly();
  };

  return {
    prepareInitialState,
    playAssembly,
    replayAssembly,
    skipToAssembled,
    cancelCameraTween,
    isPlaying: () => playing,
    getProgress: () => currentProgress,
    getCurrentPhase: () => currentPhase,
    getBeatState: () => currentBeatState,
    dispose: () => {
      killAnimations();
    },
  };
}
