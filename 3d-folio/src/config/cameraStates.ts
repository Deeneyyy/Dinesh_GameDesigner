import {
  EditorialSide,
  HOBBY_STATIONS,
  HobbyId,
} from './hobbyStations';

export interface CameraStationConfig {
  id: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  fov: number;
  objectSide: 'left' | 'right';
  panelSide: 'left' | 'right';
  focusObject: string;
  zoomMin: number;
  zoomMax: number;
}

export type PrimarySectionId = HobbyId | 'software';
export type CameraSectionId = 'overview' | PrimarySectionId;

export type CameraState = {
  index: number; // 0 to 6
  id: CameraSectionId;
  name: string;
  shortLabel: string;
  badgeCode: string;
  editorialHeadline: string;
  tagline: string;
  description: string;
  categoryMeta: string;
  accentColor: string;
  objectSide: EditorialSide;
  panelSide: EditorialSide;
  focusObject: string;
  zoomMin: number;
  zoomMax: number;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  fov: number;
  panAmplitude?: number;
  url?: string;
};

/**
 * Only the primary portfolio, visual art gallery, software stack, and contact sections
 * snap during scroll/navigation. Secondary craft stations ('gaming', 'selfhosting',
 * 'electronics', 'piano', 'printing') remain interactive in the 3D studio without snap stops.
 */
export const SNAP_HOBBY_IDS: readonly HobbyId[] = [
  'monitor',
  'painting',
  'digitalpainting',
  'photography',
  'contact',
];

export const SNAP_HOBBY_STATIONS = HOBBY_STATIONS.filter((station) =>
  SNAP_HOBBY_IDS.includes(station.id),
);

const SOFTWARE_BOARD_CAMERA_STATE: Omit<CameraState, 'index' | 'badgeCode'> = {
  id: 'software',
  name: 'Software & Creative Tools',
  shortLabel: 'SOFTWARE',
  editorialHeadline: 'SOFTWARE & CREATIVE TOOLS',
  tagline: 'DESIGN, 3D, GAME ENGINES, MOTION & INTERACTIVE PIPELINE',
  description:
    'My work moves across disciplines, and this stack reflects how I take an idea from first sketch to playable build: painting in Photoshop and Procreate, modeling in Blender and Maya, prototyping in Unity and Unreal, designing UI/UX in Figma and Framer, and finishing edits in DaVinci Resolve. Select any badge to see how I use it.',
  categoryMeta: '05 · SOFTWARE & CREATIVE TOOLS',
  accentColor: '#C59A5B',
  objectSide: 'left',
  panelSide: 'right',
  focusObject: 'SoftwareToolsDisplayBoard',
  zoomMin: 0.55,
  zoomMax: 1.45,
  cameraPosition: [1.42, 1.75, 0.90],
  cameraTarget: [1.40, 1.75, -1.38],
  fov: 32,
  panAmplitude: 0.025,
};

const SNAP_STATIONS_BEFORE_CONTACT = SNAP_HOBBY_STATIONS.filter(
  (station) => station.id !== 'contact',
);
const CONTACT_SNAP_STATION = SNAP_HOBBY_STATIONS.find(
  (station) => station.id === 'contact',
);

const ORDERED_SECTION_CONFIGS: Omit<CameraState, 'index' | 'badgeCode'>[] = [
  ...SNAP_STATIONS_BEFORE_CONTACT.map((station) => ({
    id: station.id as CameraSectionId,
    name: station.name,
    shortLabel: station.shortLabel,
    editorialHeadline: station.editorialHeadline,
    tagline: station.tagline,
    description: station.description,
    categoryMeta: station.categoryMeta,
    accentColor: station.accentColor,
    objectSide: station.objectSide,
    panelSide: station.panelSide,
    focusObject: station.focusObject,
    zoomMin: station.zoomMin,
    zoomMax: station.zoomMax,
    cameraPosition: station.cameraPosition,
    cameraTarget: station.cameraTarget,
    fov: station.fov,
    panAmplitude: station.panAmplitude ?? 0,
    url: station.url,
  })),
  SOFTWARE_BOARD_CAMERA_STATE,
  ...(CONTACT_SNAP_STATION
    ? [
        {
          id: CONTACT_SNAP_STATION.id as CameraSectionId,
          name: CONTACT_SNAP_STATION.name,
          shortLabel: CONTACT_SNAP_STATION.shortLabel,
          editorialHeadline: CONTACT_SNAP_STATION.editorialHeadline,
          tagline: CONTACT_SNAP_STATION.tagline,
          description: CONTACT_SNAP_STATION.description,
          categoryMeta: CONTACT_SNAP_STATION.categoryMeta,
          accentColor: CONTACT_SNAP_STATION.accentColor,
          objectSide: CONTACT_SNAP_STATION.objectSide,
          panelSide: CONTACT_SNAP_STATION.panelSide,
          focusObject: CONTACT_SNAP_STATION.focusObject,
          zoomMin: CONTACT_SNAP_STATION.zoomMin,
          zoomMax: CONTACT_SNAP_STATION.zoomMax,
          cameraPosition: CONTACT_SNAP_STATION.cameraPosition,
          cameraTarget: CONTACT_SNAP_STATION.cameraTarget,
          fov: CONTACT_SNAP_STATION.fov,
          panAmplitude: CONTACT_SNAP_STATION.panAmplitude ?? 0,
          url: CONTACT_SNAP_STATION.url,
        },
      ]
    : []),
];

export const CAMERA_STATES: CameraState[] = [
  {
    index: 0,
    id: 'overview',
    name: 'Workspace Overview',
    shortLabel: 'OVERVIEW',
    badgeCode: '00',
    editorialHeadline: 'WELCOME TO THE WORKSPACE',
    tagline: 'AN INTERACTIVE CREATIVE SPACE · DINESH A',
    description:
      'Click the illuminated studio monitor to launch the Virtual Game Design OS, scroll to step through each station in Guided Mode, or switch to Explore Mode to roam the 3D room freely.',
    categoryMeta: '00 · FULL ROOM OVERVIEW',
    accentColor: '#89917A',
    objectSide: 'center',
    panelSide: 'left',
    focusObject: 'StudioRoom',
    zoomMin: 0.65,
    zoomMax: 1.55,
    cameraPosition: [3.12, 2.62, 3.18],
    cameraTarget: [-0.12, 0.92, -0.16],
    fov: 35,
    panAmplitude: 0,
  },
  ...ORDERED_SECTION_CONFIGS.map((section, idx) => {
    const snapIndex = idx + 1;
    return {
      ...section,
      index: snapIndex,
      badgeCode: String(snapIndex).padStart(2, '0'),
    };
  }),
];

/**
 * Close-up inspection camera preset for Academic Certificates & Sculptural Brand Awards
 * on the upper-right shelf (Part 10).
 */
export const CREDENTIALS_INSPECTION_CAMERA: CameraStationConfig = {
  id: 'credentials',
  cameraPosition: [-0.24, 1.98, -0.24],
  cameraTarget: [-0.22, 1.90, -1.21],
  fov: 28,
  objectSide: 'left',
  panelSide: 'right',
  focusObject: 'WallHobbyRack',
  zoomMin: 0.45,
  zoomMax: 1.4,
};

export const TOTAL_CAMERA_STATES = CAMERA_STATES.length; // 7 (00 Overview + 01 Monitor + 02 Painting + 03 Digital Painting + 04 Photography + 05 Software + 06 Contact)

export function clampCameraStateIndex(index: number): number {
  if (Number.isNaN(index)) return 0;
  return Math.max(0, Math.min(TOTAL_CAMERA_STATES - 1, Math.round(index)));
}

const STATION_TRUE_CENTERS: Record<PrimarySectionId, [number, number]> = {
  monitor: [-0.56, -0.96],
  painting: [-1.18, 0.17],
  digitalpainting: [-1.11, -0.37],
  gaming: [-0.53, -0.80],
  selfhosting: [1.28, -0.78],
  electronics: [-0.22, -1.22],
  photography: [-0.80, -1.18],
  piano: [0.88, -0.80],
  printing: [-0.12, -1.24],
  software: [0.92, -1.38],
  contact: [-0.98, 0.70],
};

/**
 * Pure helper to adjust camera position, lookAt target, and FOV across Desktop, Tablet, and Mobile.
 * - On Desktop (`aspect >= 1.18`): preserves the authored asymmetric left/right framing so the 3D object
 *   sits cleanly between the left section title rail and the right description card.
 * - On Mobile (`aspect < 0.95`): centers the 3D object horizontally and shifts both camera and target
 *   downward so the 3D object sits centered inside the top `45–52%` interactive 3D viewport while the
 *   bottom editorial reading sheet occupies the lower half without covering the 3D object.
 */
export function getResponsiveCameraFrame(
  state: CameraState,
  aspect: number,
): {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
} {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 16 / 9;

  if (safeAspect >= 1.18) {
    return {
      position: [...state.cameraPosition],
      target: [...state.cameraTarget],
      fov: state.fov,
    };
  }

  const dx = state.cameraPosition[0] - state.cameraTarget[0];
  const dy = state.cameraPosition[1] - state.cameraTarget[1];
  const dz = state.cameraPosition[2] - state.cameraTarget[2];
  const baseDist = Math.hypot(dx, dy, dz);

  const narrowFactor = Math.min(1, Math.max(0, (1.18 - safeAspect) / 0.72));
  const isMobilePortrait = safeAspect < 0.85;

  if (state.id === 'overview') {
    const distanceMultiplier =
      1 + narrowFactor * (isMobilePortrait ? 0.68 : 0.32);
    const fovBoost = narrowFactor * (isMobilePortrait ? 12 : 5);
    const targetShiftY = -0.38 * narrowFactor;
    const targetShiftX = 0.06 * narrowFactor;
    const cameraLiftY = 0.18 * narrowFactor;

    return {
      position: [
        state.cameraTarget[0] + targetShiftX + dx * distanceMultiplier,
        state.cameraTarget[1] + dy * distanceMultiplier + cameraLiftY,
        state.cameraTarget[2] + dz * distanceMultiplier,
      ],
      target: [
        state.cameraTarget[0] + targetShiftX,
        state.cameraTarget[1] + targetShiftY,
        state.cameraTarget[2],
      ],
      fov: Math.min(52, state.fov + fovBoost),
    };
  }

  if (state.id === 'monitor') {
    return {
      position: [...state.cameraPosition],
      target: [...state.cameraTarget],
      fov: state.fov,
    };
  }

  const trueXZ = STATION_TRUE_CENTERS[state.id as PrimarySectionId];
  const trueCenterX = trueXZ ? trueXZ[0] : state.cameraTarget[0];
  const trueCenterZ = trueXZ ? trueXZ[1] : state.cameraTarget[2];
  const centeredBaseY = state.cameraTarget[1];

  const centeredTargetX =
    state.cameraTarget[0] + (trueCenterX - state.cameraTarget[0]) * narrowFactor;
  const centeredTargetZ =
    state.cameraTarget[2] + (trueCenterZ - state.cameraTarget[2]) * narrowFactor;

  const distanceMultiplier =
    1 + narrowFactor * (isMobilePortrait ? 0.56 : 0.24);
  const fovBoost = narrowFactor * (isMobilePortrait ? 9 : 4);
  const mobileFov = Math.min(48, state.fov + fovBoost);
  const mobileDist = baseDist * distanceMultiplier;
  const halfHeightAtTarget =
    mobileDist * Math.tan((mobileFov * Math.PI) / 360);

  // Shift both eye and target downward relative to the object so the 3D object projects into the upper 3D showcase zone (NDC.y ≈ +0.26..+0.32)
  const verticalShift = -0.29 * halfHeightAtTarget * narrowFactor;

  return {
    position: [
      centeredTargetX + dx * distanceMultiplier,
      centeredBaseY + dy * distanceMultiplier + verticalShift,
      centeredTargetZ + dz * distanceMultiplier,
    ],
    target: [
      centeredTargetX,
      centeredBaseY + verticalShift,
      centeredTargetZ,
    ],
    fov: mobileFov,
  };
}

/**
 * Smoothly interpolates between two camera states given a continuous progress value.
 * When transitioning into or out of the Studio Monitor (`index === 1`), uses a curved
 * staging trajectory along the monitor's perpendicular normal so the camera lines up
 * in front of the desk and dives straight into the monitor screen.
 */
export function interpolateCameraProgress(
  continuousStep: number,
  aspect: number,
): {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  activeIndex: number;
} {
  const clamped = Math.max(0, Math.min(TOTAL_CAMERA_STATES - 1, continuousStep));
  const lowerIndex = Math.floor(clamped);
  const upperIndex = Math.min(TOTAL_CAMERA_STATES - 1, lowerIndex + 1);
  const t = clamped - lowerIndex;

  const smoothT = t * t * (3 - 2 * t);

  const frameA = getResponsiveCameraFrame(CAMERA_STATES[lowerIndex], aspect);
  const frameB = getResponsiveCameraFrame(CAMERA_STATES[upperIndex], aspect);

  // Curved "align & zoom straight into monitor" trajectory between Overview (0) <-> Monitor (1)
  if (lowerIndex === 0 && upperIndex === 1) {
    // P1 sweeps from room corner in front of the L-desk; P2 aligns directly on the monitor's
    // perpendicular normal vector (1.60m in front of the screen) so the second half of the
    // motion is a pure axial zoom straight into the 3D monitor screen.
    const ctrl1: [number, number, number] = [0.42, 1.38, 1.28];
    const ctrl2: [number, number, number] = [-0.159, 1.105, 0.601];
    const u = smoothT;
    const inv = 1 - u;
    const b0 = inv * inv * inv;
    const b1 = 3 * inv * inv * u;
    const b2 = 3 * inv * u * u;
    const b3 = u * u * u;

    // Lock gaze onto the center of the monitor screen early so the zoom is dead-center
    const targetBlend = Math.min(1, Math.pow(u, 0.46));
    // Smoothly narrow FOV during the final axial push into the screen
    const fovBlend = Math.pow(u, 1.15);

    return {
      position: [
        b0 * frameA.position[0] +
          b1 * ctrl1[0] +
          b2 * ctrl2[0] +
          b3 * frameB.position[0],
        b0 * frameA.position[1] +
          b1 * ctrl1[1] +
          b2 * ctrl2[1] +
          b3 * frameB.position[1],
        b0 * frameA.position[2] +
          b1 * ctrl1[2] +
          b2 * ctrl2[2] +
          b3 * frameB.position[2],
      ],
      target: [
        frameA.target[0] + (frameB.target[0] - frameA.target[0]) * targetBlend,
        frameA.target[1] + (frameB.target[1] - frameA.target[1]) * targetBlend,
        frameA.target[2] + (frameB.target[2] - frameA.target[2]) * targetBlend,
      ],
      fov: frameA.fov + (frameB.fov - frameA.fov) * fovBlend,
      activeIndex: Math.round(clamped),
    };
  }

  // Curved pullback trajectory between Monitor (1) <-> Painting (2)
  if (lowerIndex === 1 && upperIndex === 2) {
    const ctrlPos: [number, number, number] = [-0.18, 1.16, 0.52];
    const inv = 1 - smoothT;
    const targetBlend = Math.pow(smoothT, 1.35);

    return {
      position: [
        inv * inv * frameA.position[0] +
          2 * inv * smoothT * ctrlPos[0] +
          smoothT * smoothT * frameB.position[0],
        inv * inv * frameA.position[1] +
          2 * inv * smoothT * ctrlPos[1] +
          smoothT * smoothT * frameB.position[1],
        inv * inv * frameA.position[2] +
          2 * inv * smoothT * ctrlPos[2] +
          smoothT * smoothT * frameB.position[2],
      ],
      target: [
        frameA.target[0] + (frameB.target[0] - frameA.target[0]) * targetBlend,
        frameA.target[1] + (frameB.target[1] - frameA.target[1]) * targetBlend,
        frameA.target[2] + (frameB.target[2] - frameA.target[2]) * targetBlend,
      ],
      fov: frameA.fov + (frameB.fov - frameA.fov) * smoothT,
      activeIndex: Math.round(clamped),
    };
  }

  return {
    position: [
      frameA.position[0] + (frameB.position[0] - frameA.position[0]) * smoothT,
      frameA.position[1] + (frameB.position[1] - frameA.position[1]) * smoothT,
      frameA.position[2] + (frameB.position[2] - frameA.position[2]) * smoothT,
    ],
    target: [
      frameA.target[0] + (frameB.target[0] - frameA.target[0]) * smoothT,
      frameA.target[1] + (frameB.target[1] - frameA.target[1]) * smoothT,
      frameA.target[2] + (frameB.target[2] - frameA.target[2]) * smoothT,
    ],
    fov: frameA.fov + (frameB.fov - frameA.fov) * smoothT,
    activeIndex: Math.round(clamped),
  };
}

export type MobileWorkspaceTourPose = {
  /** Smooth orbital yaw offset (radians) staying strictly inside the open +X/+Z room cutaway */
  yawOffset: number;
  /** Vertical eye lift/dip offset (meters) */
  elevationOffset: number;
  /** Radial distance multiplier (< 1 glides closer inside the workspace, 1 returns to wide hero) */
  distanceScale: number;
  /** Target offset [dx, dy, dz] gliding attention across art corner, monitor desk, and music/lamp wing */
  targetOffset: [number, number, number];
};

const MOBILE_TOUR_CYCLE_SEC = 22;

/**
 * Pure closed-loop cinematic camera tour for mobile viewports.
 * Sweeps gracefully across the studio's open front-right cutaway:
 * Isometric Hero -> Left Art/Behance Wing -> Center Monitor & Rack -> Right Software/Piano/Lamp Wing -> Hero.
 * Guaranteed to stay well clear of the solid -X and -Z room walls and desk slabs.
 */
export function computeMobileWorkspaceTour(
  elapsedSec: number,
): MobileWorkspaceTourPose {
  if (!Number.isFinite(elapsedSec) || elapsedSec <= 0) {
    return {
      yawOffset: 0,
      elevationOffset: 0,
      distanceScale: 1,
      targetOffset: [0, 0, 0],
    };
  }

  // Smooth fade-in over the first 2.2 seconds so the landing view settles calmly before gliding
  const ramp = Math.min(1, elapsedSec / 2.2);
  const weight = ramp * ramp * (3 - 2 * ramp);

  const phase = ((elapsedSec % MOBILE_TOUR_CYCLE_SEC) / MOBILE_TOUR_CYCLE_SEC) * Math.PI * 2;

  // Sweep horizontally across the open cutaway arc (-0.46 rad Art wing <-> +0.48 rad Piano/Lamp wing)
  const yawOffset = Math.sin(phase) * 0.46 * weight;

  // Gently glide closer into the workspace during the wing & center passes, pulling back slightly at Hero
  // (1 - cos(phase)) peaks at phase = PI (center monitor/rack close glide) and dips softly at phase = 0 (overview)
  const closeFactor = 0.5 * (1 - Math.cos(phase));
  const wingFactor = Math.sin(phase) * Math.sin(phase);
  const distanceScale = 1 - (0.28 * closeFactor + 0.14 * wingFactor) * weight;

  // Lower camera height as we glide closer into the workspace so we inspect desk-level details naturally
  const elevationOffset = -(0.46 * closeFactor + 0.18 * wingFactor) * weight;

  // Shift lookAt smoothly between Left Art Corner (-X), Center Monitor/Rack (-Z), and Right Piano/Software (+X, -Z)
  const targetDx = (Math.sin(phase) * 0.54 - 0.08 * closeFactor) * weight;
  const targetDy = (0.18 * closeFactor + 0.12 * wingFactor) * weight;
  const targetDz = (-0.42 * closeFactor - 0.16 * wingFactor) * weight;

  return {
    yawOffset,
    elevationOffset,
    distanceScale,
    targetOffset: [targetDx, targetDy, targetDz],
  };
}


