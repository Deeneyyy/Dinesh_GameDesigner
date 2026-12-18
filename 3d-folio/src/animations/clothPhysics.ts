import type { AssemblyBeatState } from './roomAssembly';

export type ClothSimState = 'entering' | 'swaying' | 'falling' | 'settled';
export type ClothDropOrder = 'left-first' | 'right-first';

export type ClothStripConfig = {
  id: string;
  viewportWidth: number;
  viewportHeight: number;
  tiltDeg: number;
  nodeCount?: number;
  spanRatio?: number;
  dropOrder: ClothDropOrder;
  dropDelaySec: number;
  peelDurationSec: number;
  phaseOffset?: number;
};

export type ClothNode = {
  index: number;
  u: number;
  x: number;
  y: number;
  z: number;
  prevX: number;
  prevY: number;
  prevZ: number;
  anchorX: number;
  anchorY: number;
  pinned: boolean;
  adhered: boolean;
};

export type ClothPointSample = {
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  nx: number;
  ny: number;
  angleRad: number;
};

export type ClothPointerState = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
};

export type ClothSimulation = {
  id: string;
  state: ClothSimState;
  viewportWidth: number;
  viewportHeight: number;
  tiltRad: number;
  nodeCount: number;
  spanRatio: number;
  chordStep: number;
  segmentLength: number;
  dropOrder: ClothDropOrder;
  dropDelaySec: number;
  peelDurationSec: number;
  phaseOffset: number;
  dropElapsedSec: number;
  breakawaySnapped: boolean;
  accumulatorSec: number;
  nodes: ClothNode[];
  dirX: number;
  dirY: number;
  normX: number;
  normY: number;
};

const FIXED_SUBSTEP_SEC = 1 / 120;
const MAX_FRAME_DT_SEC = 0.15;
const SOLVER_ITERATIONS = 9;
const SPRING_TENSION = 115;
const BEND_STIFFNESS_TAUT = 0.86;
const BEND_STIFFNESS_PEEL = 0.46;
const PEEL_GRAVITY_PX_S2 = 3000;
const BREAKAWAY_GRAVITY_PX_S2 = 4500;
const CURSOR_FLEX_RADIUS_PX = 160;
const OFF_SCREEN_MARGIN_PX = 140;

function computeStripBasis(tiltRad: number): {
  dirX: number;
  dirY: number;
  normX: number;
  normY: number;
} {
  const dirX = Math.cos(tiltRad);
  const dirY = Math.sin(tiltRad);
  return {
    dirX,
    dirY,
    normX: -dirY,
    normY: dirX,
  };
}

function populateAnchors(sim: ClothSimulation, snapNodes: boolean): void {
  const cx = sim.viewportWidth * 0.5;
  const cy = sim.viewportHeight * 0.5;
  const totalSpan = sim.viewportWidth * sim.spanRatio;
  sim.chordStep = totalSpan / Math.max(1, sim.nodeCount - 1);
  sim.segmentLength = sim.chordStep * 1.0003;

  for (let i = 0; i < sim.nodeCount; i++) {
    const u = i / Math.max(1, sim.nodeCount - 1);
    const s = (u - 0.5) * totalSpan;
    const ax = cx + sim.dirX * s;
    const ay = cy + sim.dirY * s;
    const node = sim.nodes[i];
    node.u = u;
    node.anchorX = ax;
    node.anchorY = ay;
    if (snapNodes) {
      node.x = ax;
      node.y = ay;
      node.z = 0;
      node.prevX = ax;
      node.prevY = ay;
      node.prevZ = 0;
    }
  }
}

/**
 * Creates a taut 23-node Verlet tape simulation spanning 165% of the viewport width.
 */
export function createClothSimulation(
  config: ClothStripConfig,
): ClothSimulation {
  const nodeCount = config.nodeCount ?? 23;
  const spanRatio = config.spanRatio ?? 1.65;
  const tiltRad = (config.tiltDeg * Math.PI) / 180;
  const basis = computeStripBasis(tiltRad);

  const nodes: ClothNode[] = [];
  for (let i = 0; i < nodeCount; i++) {
    const u = i / Math.max(1, nodeCount - 1);
    nodes.push({
      index: i,
      u,
      x: 0,
      y: 0,
      z: 0,
      prevX: 0,
      prevY: 0,
      prevZ: 0,
      anchorX: 0,
      anchorY: 0,
      pinned: i === 0 || i === nodeCount - 1,
      adhered: false,
    });
  }

  const sim: ClothSimulation = {
    id: config.id,
    state: 'swaying',
    viewportWidth: Math.max(320, config.viewportWidth),
    viewportHeight: Math.max(240, config.viewportHeight),
    tiltRad,
    nodeCount,
    spanRatio,
    chordStep: 0,
    segmentLength: 0,
    dropOrder: config.dropOrder,
    dropDelaySec: config.dropDelaySec,
    peelDurationSec: config.peelDurationSec,
    phaseOffset: config.phaseOffset ?? 0,
    dropElapsedSec: 0,
    breakawaySnapped: false,
    accumulatorSec: 0,
    nodes,
    ...basis,
  };

  populateAnchors(sim, true);
  return sim;
}

/**
 * Updates diagonal anchor coordinates when the viewport resizes without resetting live motion.
 */
export function resizeClothSimulation(
  sim: ClothSimulation,
  viewportWidth: number,
  viewportHeight: number,
): void {
  const nextW = Math.max(320, viewportWidth);
  const nextH = Math.max(240, viewportHeight);
  if (
    Math.abs(nextW - sim.viewportWidth) < 0.5 &&
    Math.abs(nextH - sim.viewportHeight) < 0.5
  ) {
    return;
  }
  sim.viewportWidth = nextW;
  sim.viewportHeight = nextH;
  populateAnchors(sim, sim.state === 'entering');
}

/**
 * Initiates the progressive adhesive peel-off + breakaway gravity drop from the viewport edges.
 */
export function triggerClothDrop(sim: ClothSimulation): void {
  if (sim.state === 'falling' || sim.state === 'settled') {
    return;
  }
  sim.state = 'falling';
  sim.dropElapsedSec = 0;
  sim.breakawaySnapped = false;
  sim.accumulatorSec = 0;

  // Lock nodes cleanly along their diagonal adhesive line so the peel front unzips smoothly
  for (const node of sim.nodes) {
    node.adhered = true;
    node.pinned = true;
    node.x = node.anchorX;
    node.y = node.anchorY;
    node.z = 0;
    node.prevX = node.anchorX;
    node.prevY = node.anchorY;
    node.prevZ = 0;
  }
}

/**
 * Returns true once the tape strip has plummeted cleanly below the bottom of the viewport.
 */
export function hasClothFallenOffScreen(
  sim: ClothSimulation,
  viewportHeight: number,
): boolean {
  if (sim.state === 'settled') return true;
  if (sim.state !== 'falling') return false;
  const thresholdY = viewportHeight + OFF_SCREEN_MARGIN_PX;
  for (let i = 0; i < sim.nodes.length; i++) {
    if (sim.nodes[i].y <= thresholdY) {
      return false;
    }
  }
  return true;
}

function solveSegmentConstraint(
  a: ClothNode,
  b: ClothNode,
  targetDist: number,
  stiffness: number,
): void {
  const aFixed = a.pinned || a.adhered;
  const bFixed = b.pinned || b.adhered;
  if (aFixed && bFixed) return;

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-6) return;

  const diff = ((dist - targetDist) / dist) * stiffness;
  const corrX = dx * diff;
  const corrY = dy * diff;

  if (aFixed) {
    b.x -= corrX;
    b.y -= corrY;
  } else if (bFixed) {
    a.x += corrX;
    a.y += corrY;
  } else {
    a.x += corrX * 0.5;
    a.y += corrY * 0.5;
    b.x -= corrX * 0.5;
    b.y -= corrY * 0.5;
  }
}

function stepSingleSubstep(
  sim: ClothSimulation,
  dt: number,
  timeSec: number,
  beatPulse: number,
  pointer?: ClothPointerState,
): void {
  const dtSq = dt * dt;

  if (sim.state === 'entering' || sim.state === 'swaying') {
    const damping = 0.91;
    // Single subtle half-sine arch across the 165vw strip (~5-7px bow) with slow breathing & 120 BPM pulse
    const archAmplitude =
      5.2 +
      1.35 * Math.sin(timeSec * 2.2 + sim.phaseOffset) +
      1.45 * beatPulse;
    const zBreathAmp = 2.4 + 2.2 * beatPulse;

    for (let i = 0; i < sim.nodeCount; i++) {
      const node = sim.nodes[i];
      if (node.pinned) {
        node.x = node.anchorX;
        node.y = node.anchorY;
        node.z = 0;
        node.prevX = node.anchorX;
        node.prevY = node.anchorY;
        node.prevZ = 0;
        continue;
      }

      const arch = Math.sin(node.u * Math.PI);
      const targetX = node.anchorX + sim.normX * archAmplitude * arch;
      const targetY = node.anchorY + sim.normY * archAmplitude * arch;
      const targetZ = zBreathAmp * arch;

      let ax = (targetX - node.x) * SPRING_TENSION;
      let ay = (targetY - node.y) * SPRING_TENSION;
      const az = (targetZ - node.z) * SPRING_TENSION;

      // Subtle damped cursor flex when hovering near the strip
      if (pointer && pointer.active) {
        const pdx = node.x - pointer.x;
        const pdy = node.y - pointer.y;
        const pDist = Math.hypot(pdx, pdy);
        if (pDist < CURSOR_FLEX_RADIUS_PX) {
          const falloff = 1 - pDist / CURSOR_FLEX_RADIUS_PX;
          const wake = falloff * falloff;
          const speed = Math.min(900, Math.hypot(pointer.vx, pointer.vy));
          const pushSign =
            pdx * sim.normX + pdy * sim.normY >= 0 ? 1 : -1;
          ax += sim.normX * pushSign * 260 * wake + pointer.vx * 0.35 * wake;
          ay +=
            sim.normY * pushSign * 260 * wake +
            (pointer.vy * 0.35 + speed * 0.12) * wake;
        }
      }

      const vx = (node.x - node.prevX) * damping;
      const vy = (node.y - node.prevY) * damping;
      const vz = (node.z - node.prevZ) * damping;

      node.prevX = node.x;
      node.prevY = node.y;
      node.prevZ = node.z;

      node.x += vx + ax * dtSq;
      node.y += vy + ay * dtSq;
      node.z += vz + az * dtSq;
    }

    for (let iter = 0; iter < SOLVER_ITERATIONS; iter++) {
      for (let i = 0; i < sim.nodeCount - 1; i++) {
        solveSegmentConstraint(
          sim.nodes[i],
          sim.nodes[i + 1],
          sim.segmentLength,
          1.0,
        );
      }
      for (let i = 0; i < sim.nodeCount - 2; i++) {
        solveSegmentConstraint(
          sim.nodes[i],
          sim.nodes[i + 2],
          sim.segmentLength * 2,
          BEND_STIFFNESS_TAUT,
        );
      }
      // Keep pinned outer anchors exact
      sim.nodes[0].x = sim.nodes[0].anchorX;
      sim.nodes[0].y = sim.nodes[0].anchorY;
      sim.nodes[sim.nodeCount - 1].x = sim.nodes[sim.nodeCount - 1].anchorX;
      sim.nodes[sim.nodeCount - 1].y = sim.nodes[sim.nodeCount - 1].anchorY;
    }
    return;
  }

  if (sim.state === 'falling') {
    sim.dropElapsedSec += dt;
    const tAfterDelay = sim.dropElapsedSec - sim.dropDelaySec;
    const isPeeling = tAfterDelay > 0 && tAfterDelay < sim.peelDurationSec;
    const peelFinished = tAfterDelay >= sim.peelDurationSec;

    if (isPeeling) {
      const rawProgress = Math.min(
        1,
        Math.max(0, tAfterDelay / sim.peelDurationSec),
      );
      const frontU = 0.18 + 0.6 * Math.pow(rawProgress, 1.15);

      for (let i = 0; i < sim.nodeCount; i++) {
        const node = sim.nodes[i];
        if (!node.adhered) continue;

        const peelCoord = sim.dropOrder === 'left-first' ? node.u : 1 - node.u;
        if (peelCoord <= frontU) {
          node.adhered = false;
          node.pinned = false;
          // Apply gentle outward curl (z) + immediate downward droop + slight inward recoil toward attached side
          const recoilSign = sim.dropOrder === 'left-first' ? 1 : -1;
          node.prevX = node.x - sim.dirX * recoilSign * 95 * dt;
          node.prevY = node.y - 165 * dt;
          node.prevZ = node.z - 220 * dt;
        }
      }
    } else if (peelFinished && !sim.breakawaySnapped) {
      sim.breakawaySnapped = true;
      for (const node of sim.nodes) {
        if (node.adhered || node.pinned) {
          node.adhered = false;
          node.pinned = false;
          // Crisp downward breakaway snap
          node.prevY = node.y - 240 * dt;
          node.prevZ = node.z - 140 * dt;
        }
      }
    }

    const gravity = peelFinished ? BREAKAWAY_GRAVITY_PX_S2 : PEEL_GRAVITY_PX_S2;
    const bendStiffness = peelFinished ? 0.52 : BEND_STIFFNESS_PEEL;
    const airDamping = 0.992;

    for (let i = 0; i < sim.nodeCount; i++) {
      const node = sim.nodes[i];
      if (node.adhered || node.pinned) {
        node.x = node.anchorX;
        node.y = node.anchorY;
        node.z = 0;
        node.prevX = node.anchorX;
        node.prevY = node.anchorY;
        node.prevZ = 0;
        continue;
      }

      const vx = (node.x - node.prevX) * airDamping;
      const vy = (node.y - node.prevY) * airDamping;
      const vz = (node.z - node.prevZ) * 0.94;

      node.prevX = node.x;
      node.prevY = node.y;
      node.prevZ = node.z;

      node.x += vx;
      node.y += vy + gravity * dtSq;
      node.z += vz - node.z * 14 * dtSq;
    }

    for (let iter = 0; iter < SOLVER_ITERATIONS; iter++) {
      for (let i = 0; i < sim.nodeCount - 1; i++) {
        solveSegmentConstraint(
          sim.nodes[i],
          sim.nodes[i + 1],
          sim.segmentLength,
          1.0,
        );
      }
      for (let i = 0; i < sim.nodeCount - 2; i++) {
        solveSegmentConstraint(
          sim.nodes[i],
          sim.nodes[i + 2],
          sim.segmentLength * 2,
          bendStiffness,
        );
      }
    }

    if (peelFinished && hasClothFallenOffScreen(sim, sim.viewportHeight)) {
      sim.state = 'settled';
    }
  }
}

/**
 * Steps the Verlet tape simulation using fixed `1/120s` substeps so physics remain crisp and
 * deterministic across refresh rates and frame drops.
 */
export function stepClothSimulation(
  sim: ClothSimulation,
  dtSec: number,
  timeSec: number,
  beatState?: AssemblyBeatState,
  pointerState?: ClothPointerState,
): void {
  if (sim.state === 'settled') return;

  const clampedDt = Number.isFinite(dtSec)
    ? Math.min(MAX_FRAME_DT_SEC, Math.max(0, dtSec))
    : FIXED_SUBSTEP_SEC;
  const pulse = beatState?.pulse ?? 0;

  sim.accumulatorSec += clampedDt;
  let steps = 0;
  while (sim.accumulatorSec >= FIXED_SUBSTEP_SEC && steps < 20) {
    stepSingleSubstep(sim, FIXED_SUBSTEP_SEC, timeSec, pulse, pointerState);
    sim.accumulatorSec -= FIXED_SUBSTEP_SEC;
    steps++;
    if ((sim.state as ClothSimState) === 'settled') break;
  }
}

/**
 * Samples the continuous spline position, tangent, unit normal, and tilt angle at normalized coordinate `u in [0, 1]`.
 */
export function sampleClothPointAt(
  sim: ClothSimulation,
  u: number,
): ClothPointSample {
  const clampedU = Math.max(0, Math.min(1, u));
  const count = sim.nodes.length;
  const scaled = clampedU * (count - 1);
  const i0 = Math.min(count - 2, Math.floor(scaled));
  const i1 = i0 + 1;
  const frac = scaled - i0;

  const n0 = sim.nodes[i0];
  const n1 = sim.nodes[i1];

  const x = n0.x + (n1.x - n0.x) * frac;
  const y = n0.y + (n1.y - n0.y) * frac;
  const z = n0.z + (n1.z - n0.z) * frac;

  const prevNode = sim.nodes[Math.max(0, i0 - 1)];
  const nextNode = sim.nodes[Math.min(count - 1, i1 + 1)];
  const rawTx = nextNode.x - prevNode.x;
  const rawTy = nextNode.y - prevNode.y;
  const tLen = Math.hypot(rawTx, rawTy) || 1;
  const tx = rawTx / tLen;
  const ty = rawTy / tLen;
  const nx = -ty;
  const ny = tx;

  return {
    x,
    y,
    z,
    tx,
    ty,
    nx,
    ny,
    angleRad: Math.atan2(ty, tx),
  };
}

function getNodeNormal(nodes: ClothNode[], i: number): { nx: number; ny: number } {
  const prev = nodes[Math.max(0, i - 1)];
  const next = nodes[Math.min(nodes.length - 1, i + 1)];
  const dx = next.x - prev.x;
  const dy = next.y - prev.y;
  const len = Math.hypot(dx, dy) || 1;
  return {
    nx: -dy / len,
    ny: dx / len,
  };
}

/**
 * Builds a smooth continuous quadratic Bezier SVG path along the ribbon's centerline spine.
 */
export function buildClothSpinePath(sim: ClothSimulation): string {
  const nodes = sim.nodes;
  if (nodes.length < 2) return '';

  let d = `M ${nodes[0].x.toFixed(2)} ${nodes[0].y.toFixed(2)}`;
  for (let i = 1; i < nodes.length - 1; i++) {
    const midX = (nodes[i].x + nodes[i + 1].x) * 0.5;
    const midY = (nodes[i].y + nodes[i + 1].y) * 0.5;
    d += ` Q ${nodes[i].x.toFixed(2)} ${nodes[i].y.toFixed(2)} ${midX.toFixed(2)} ${midY.toFixed(2)}`;
  }
  const last = nodes[nodes.length - 1];
  d += ` L ${last.x.toFixed(2)} ${last.y.toFixed(2)}`;
  return d;
}

/**
 * Builds a single offset line SVG path parallel to the ribbon's centerline (used for pin-lines and hairlines).
 */
export function buildClothOffsetLinePath(
  sim: ClothSimulation,
  offsetNormalPx: number,
): string {
  const nodes = sim.nodes;
  if (nodes.length < 2) return '';

  const pts = nodes.map((node, idx) => {
    const { nx, ny } = getNodeNormal(nodes, idx);
    return {
      x: node.x + nx * offsetNormalPx,
      y: node.y + ny * offsetNormalPx,
    };
  });

  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) * 0.5;
    const midY = (pts[i].y + pts[i + 1].y) * 0.5;
    d += ` Q ${pts[i].x.toFixed(2)} ${pts[i].y.toFixed(2)} ${midX.toFixed(2)} ${midY.toFixed(2)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(2)} ${last.y.toFixed(2)}`;
  return d;
}

/**
 * Builds a closed SVG polygon path for an asymmetric or symmetric normal band `[topOffsetPx, bottomOffsetPx]`
 * along the curved Verlet ribbon (used for ribbon body, cast shadow, and top/bottom hazard chevron borders).
 */
export function buildClothEdgeStripPath(
  sim: ClothSimulation,
  topOffsetPx: number,
  bottomOffsetPx: number,
  translateX = 0,
  translateY = 0,
): string {
  const nodes = sim.nodes;
  if (nodes.length < 2) return '';

  const topPts: { x: number; y: number }[] = [];
  const botPts: { x: number; y: number }[] = [];

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const { nx, ny } = getNodeNormal(nodes, i);
    const curlLift = node.z * 0.08;
    topPts.push({
      x: node.x + nx * topOffsetPx + translateX,
      y: node.y + ny * topOffsetPx + translateY - curlLift,
    });
    botPts.push({
      x: node.x + nx * bottomOffsetPx + translateX,
      y: node.y + ny * bottomOffsetPx + translateY - curlLift,
    });
  }

  let d = `M ${topPts[0].x.toFixed(2)} ${topPts[0].y.toFixed(2)}`;
  for (let i = 1; i < topPts.length; i++) {
    d += ` L ${topPts[i].x.toFixed(2)} ${topPts[i].y.toFixed(2)}`;
  }
  for (let i = botPts.length - 1; i >= 0; i--) {
    d += ` L ${botPts[i].x.toFixed(2)} ${botPts[i].y.toFixed(2)}`;
  }
  d += ' Z';
  return d;
}

/**
 * Builds a closed SVG polygon path for a symmetric ribbon of `±halfWidthPx` around the Verlet spine.
 */
export function buildClothBandPolygonPath(
  sim: ClothSimulation,
  halfWidthPx: number,
  translateX = 0,
  translateY = 0,
): string {
  return buildClothEdgeStripPath(
    sim,
    -halfWidthPx,
    halfWidthPx,
    translateX,
    translateY,
  );
}
