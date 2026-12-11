import * as THREE from 'three';
import { InspectableSubPropMeta } from './DrawerSystem';
import { createContactShadowMesh } from '../utils/materials';

export const NIGHT_MODE_LAMP_PROP_ID = 'night-mode-lamp';

export type NightModeLampController = {
  group: THREE.Group;
  /** Local coordinates of the bulb center inside `group` for aligning the practical PointLight. */
  lightAnchorLocal: THREE.Vector3;
  inspectableProp: InspectableSubPropMeta;
  /** Triggers the physical brass pull-chain tug animation and procedural switch click audio. */
  triggerPull: (toNightMode: boolean) => void;
  /** Updates subtle hover gleam & gentle chain invitation sway. */
  setHovered: (hovered: boolean) => void;
  /** Per-frame update for spring-damped pull-chain physics and Day/Night emissive glow. */
  update: (dt: number, nightBlend: number, elapsedSec: number) => void;
};

let sharedAudioCtx: AudioContext | null = null;

/**
 * Synthesizes a subtle, crisp mechanical brass pull-chain switch click using Web Audio API.
 * 100% procedural (zero external audio files) and safely no-ops in headless/muted contexts.
 */
function playPullChainClickSound(toNightMode: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }

    const now = sharedAudioCtx.currentTime;

    // 1. Short brass spring snap transient
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = 'triangle';
    const startFreq = toNightMode ? 1550 : 1220;
    const endFreq = toNightMode ? 620 : 480;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.036);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.06);

    // 2. Tiny metallic chain bead chime follow-through
    const chime = sharedAudioCtx.createOscillator();
    const chimeGain = sharedAudioCtx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(toNightMode ? 3100 : 2580, now + 0.032);
    chimeGain.gain.setValueAtTime(0.0001, now + 0.032);
    chimeGain.gain.linearRampToValueAtTime(0.028, now + 0.037);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

    chime.connect(chimeGain);
    chimeGain.connect(sharedAudioCtx.destination);
    chime.start(now + 0.032);
    chime.stop(now + 0.105);
  } catch {
    // Gracefully ignore audio errors in restricted or headless environments
  }
}

function createBotanicalLeafGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.024, 0.015, 0.048, -0.006, 0.042, -0.046);
  shape.bezierCurveTo(0.033, -0.078, 0.014, -0.102, 0, -0.118);
  shape.bezierCurveTo(-0.014, -0.102, -0.033, -0.078, -0.042, -0.046);
  shape.bezierCurveTo(-0.048, -0.006, -0.024, 0.015, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.002,
    bevelEnabled: false,
    curveSegments: 10,
  });

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const normLen = Math.min(1, Math.abs(vy) / 0.118);
    const archDrop =
      Math.sin(normLen * Math.PI) * 0.011 - normLen * normLen * 0.015;
    const cup = vx * vx * 1.9;
    pos.setZ(i, vz + archDrop + cup);
  }
  geo.computeVertexNormals();
  geo.rotateX(Math.PI / 2);
  return geo;
}

/**
 * Builds the right-side Botanical Pull-Chain Night-Mode Lamp positioned behind the piano keyboard.
 * Combines a sculpted ceramic planter bowl, lush radiating studio greenery + climbing pothos vines,
 * a brushed antique brass stem, a fluted warm linen-amber lamp shade, and an interactive hanging
 * brass pull-chain switch that toggles global Day Mode / cozy Night Mode.
 */
export function buildNightModeLamp(
  x: number,
  y: number,
  z: number,
): NightModeLampController {
  const group = new THREE.Group();
  group.name = 'BotanicalNightModeLamp';
  group.position.set(x, y, z);

  // Soft contact shadow grounding the ceramic planter bowl flush onto the desk slab
  group.add(createContactShadowMesh(0.28, 0.28, 0.44));

  // ============================================================================
  // 1. SCULPTED CERAMIC PLANTER BASE & DARK SOIL BED
  // ============================================================================
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0xf1ece2,
    roughness: 0.72,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });

  const terracottaBandMat = new THREE.MeshStandardMaterial({
    color: 0x9b6646,
    roughness: 0.68,
    metalness: 0.04,
    envMapIntensity: 0.26,
  });

  const soilMat = new THREE.MeshStandardMaterial({
    color: 0x3b2618,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a85c,
    roughness: 0.24,
    metalness: 0.86,
    envMapIntensity: 0.85,
  });

  const darkBrassMat = new THREE.MeshStandardMaterial({
    color: 0x8f6c32,
    roughness: 0.34,
    metalness: 0.82,
    envMapIntensity: 0.72,
  });

  // Sculpted LatheGeometry planter bowl (bottom-center grounded at y = 0.002)
  const planterProfile = [
    new THREE.Vector2(0.0, 0.002),
    new THREE.Vector2(0.072, 0.002),
    new THREE.Vector2(0.088, 0.012),
    new THREE.Vector2(0.104, 0.036),
    new THREE.Vector2(0.108, 0.060),
    new THREE.Vector2(0.104, 0.068),
    new THREE.Vector2(0.095, 0.068),
    new THREE.Vector2(0.092, 0.056),
  ];
  const planterGeo = new THREE.LatheGeometry(planterProfile, 28);
  const planterMesh = new THREE.Mesh(planterGeo, ceramicMat);
  planterMesh.castShadow = true;
  planterMesh.receiveShadow = true;
  group.add(planterMesh);

  // Subtle terracotta-walnut decorative collar ring around the planter belly
  const planterBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.104, 0.0045, 10, 28),
    terracottaBandMat,
  );
  planterBand.rotation.x = Math.PI / 2;
  planterBand.position.y = 0.038;
  group.add(planterBand);

  // Soil mound nestled inside the planter bowl
  const soilMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.092, 0.088, 0.014, 22),
    soilMat,
  );
  soilMesh.position.y = 0.055;
  soilMesh.receiveShadow = true;
  group.add(soilMesh);

  // ============================================================================
  // 2. BRUSHED ANTIQUE BRASS LAMP STEM, COLLAR & SOCKET
  // ============================================================================
  const stemFootCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.028, 0.018, 18),
    darkBrassMat,
  );
  stemFootCollar.position.y = 0.068;
  stemFootCollar.castShadow = true;
  group.add(stemFootCollar);

  const stemRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0095, 0.0125, 0.215, 16),
    brassMat,
  );
  stemRod.position.y = 0.176;
  stemRod.castShadow = true;
  group.add(stemRod);

  // Knurled socket collar & brass neck beneath the shade
  const socketNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.019, 0.014, 0.032, 18),
    darkBrassMat,
  );
  socketNeck.position.y = 0.285;
  group.add(socketNeck);

  // ============================================================================
  // 3. WARM LINEN-AMBER ARCHITECTURAL BELL SHADE & LUMINOUS INNER BULB
  // ============================================================================
  const shadeOuterMat = new THREE.MeshStandardMaterial({
    color: 0xf4e3c6,
    emissive: new THREE.Color(0xffa63a),
    emissiveIntensity: 0.22,
    roughness: 0.58,
    metalness: 0.04,
    side: THREE.DoubleSide,
    envMapIntensity: 0.3,
  });

  const shadeInnerMat = new THREE.MeshStandardMaterial({
    color: 0xffe8bf,
    emissive: new THREE.Color(0xffb852),
    emissiveIntensity: 0.45,
    roughness: 0.42,
    metalness: 0.02,
    side: THREE.BackSide,
  });

  // Flared mid-century bell profile
  const shadeProfile = [
    new THREE.Vector2(0.114, 0.268),
    new THREE.Vector2(0.106, 0.298),
    new THREE.Vector2(0.092, 0.338),
    new THREE.Vector2(0.072, 0.376),
    new THREE.Vector2(0.056, 0.398),
  ];
  const shadeOuterGeo = new THREE.LatheGeometry(shadeProfile, 28);
  const shadeOuter = new THREE.Mesh(shadeOuterGeo, shadeOuterMat);
  shadeOuter.castShadow = true;
  shadeOuter.receiveShadow = true;
  group.add(shadeOuter);

  const shadeInnerGeo = new THREE.LatheGeometry(
    shadeProfile.map((pt) => new THREE.Vector2(pt.x - 0.003, pt.y)),
    24,
  );
  const shadeInner = new THREE.Mesh(shadeInnerGeo, shadeInnerMat);
  group.add(shadeInner);

  // Brass bottom & top shade trim rings + top finial cap
  const shadeBottomRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.114, 0.0032, 10, 28),
    brassMat,
  );
  shadeBottomRim.rotation.x = Math.PI / 2;
  shadeBottomRim.position.y = 0.268;
  group.add(shadeBottomRim);

  const shadeTopRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.056, 0.0032, 10, 24),
    brassMat,
  );
  shadeTopRim.rotation.x = Math.PI / 2;
  shadeTopRim.position.y = 0.398;
  group.add(shadeTopRim);

  const topCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.054, 0.014, 22),
    darkBrassMat,
  );
  topCap.position.y = 0.402;
  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.011, 14, 12),
    brassMat,
  );
  finial.position.y = 0.415;
  group.add(topCap, finial);

  // Inner frosted glass bulb core (radiates warmly in Night Mode)
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff5dc,
    emissive: new THREE.Color(0xffcc66),
    emissiveIntensity: 0.75,
    roughness: 0.22,
    metalness: 0.0,
  });
  const bulbMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 16, 14),
    bulbMat,
  );
  bulbMesh.scale.set(1, 1.25, 1);
  bulbMesh.position.y = 0.312;
  group.add(bulbMesh);

  // ============================================================================
  // 4. LUSH SURROUNDING GREENERY (RADIATING LEAVES + CLIMBING & DRAPING VINES)
  // ============================================================================
  const leafGeo = createBotanicalLeafGeo();
  const leafColors = [0x548b2a, 0x6ba638, 0x82bb44, 0x96ca52];
  const leafMats = leafColors.map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: new THREE.Color(0x7c8a1e),
        emissiveIntensity: 0,
        roughness: 0.64,
        metalness: 0.0,
        envMapIntensity: 0.24,
      }),
  );

  const stemGreenMat = new THREE.MeshStandardMaterial({
    color: 0x42692b,
    roughness: 0.60,
    metalness: 0.0,
  });

  // Ring of 14 sculpted botanical leaves surrounding the brass stem inside the planter
  const leafCount = 14;
  for (let i = 0; i < leafCount; i++) {
    const isInnerRing = i < 5;
    const azimuth =
      (i * Math.PI * 2) / (isInnerRing ? 5 : 9) + (isInnerRing ? 0.25 : 0.08);
    // Keep a tiny visual window on the front-right (+X/+Z) so the brass pull-chain hangs unobstructed
    const reach = isInnerRing ? 0.044 : 0.078 + (i % 3) * 0.014;
    const height = isInnerRing
      ? 0.145 + (i % 2) * 0.022
      : 0.095 + (i % 3) * 0.018;

    const tipX = Math.cos(azimuth) * reach;
    const tipZ = Math.sin(azimuth) * reach;
    const baseR = isInnerRing ? 0.026 : 0.048;

    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(azimuth) * baseR, 0.058, Math.sin(azimuth) * baseR),
      new THREE.Vector3(tipX * 0.62, (0.058 + height) * 0.56, tipZ * 0.62),
      new THREE.Vector3(tipX, height, tipZ),
    ]);
    const stemMesh = new THREE.Mesh(
      new THREE.TubeGeometry(stemCurve, 8, 0.0028, 6, false),
      stemGreenMat,
    );
    stemMesh.castShadow = true;
    group.add(stemMesh);

    const leaf = new THREE.Mesh(leafGeo, leafMats[i % leafMats.length]);
    leaf.position.set(tipX, height, tipZ);
    leaf.rotation.y = -azimuth - Math.PI / 2;
    leaf.rotation.x = isInnerRing ? 0.24 : 0.42 + (i % 3) * 0.1;
    leaf.rotation.z = ((i % 2) - 0.5) * 0.16;
    leaf.scale.setScalar(isInnerRing ? 0.64 : 0.72 + (i % 3) * 0.08);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    group.add(leaf);
  }

  // Slender climbing vine curling gracefully partway up the lower brass stem
  const climbPts: THREE.Vector3[] = [];
  for (let s = 0; s <= 12; s++) {
    const t = s / 12;
    const ang = -0.8 + t * Math.PI * 2.15;
    const r = 0.028 * (1 - t * 0.42);
    climbPts.push(
      new THREE.Vector3(
        Math.cos(ang) * r,
        0.062 + t * 0.155,
        Math.sin(ang) * r,
      ),
    );
  }
  const climbCurve = new THREE.CatmullRomCurve3(climbPts);
  const climbTube = new THREE.Mesh(
    new THREE.TubeGeometry(climbCurve, 18, 0.0024, 6, false),
    stemGreenMat,
  );
  group.add(climbTube);

  for (let v = 1; v <= 6; v++) {
    const t = v / 6.6;
    const pt = climbCurve.getPoint(t);
    const outAng = Math.atan2(pt.z, pt.x);
    const vLeaf = new THREE.Mesh(leafGeo, leafMats[(v + 1) % leafMats.length]);
    vLeaf.position.copy(pt);
    vLeaf.rotation.y = -outAng - Math.PI / 2;
    vLeaf.rotation.x = 0.34;
    vLeaf.scale.setScalar(0.46 - t * 0.1);
    vLeaf.castShadow = true;
    group.add(vLeaf);
  }

  // Two soft draping sprigs spilling naturally over the front-left & back-left planter rim
  const drapeAngles = [Math.PI * 0.72, Math.PI * 1.15];
  for (let dIdx = 0; dIdx < drapeAngles.length; dIdx++) {
    const ang = drapeAngles[dIdx];
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const drapeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cosA * 0.065, 0.062, sinA * 0.065),
      new THREE.Vector3(cosA * 0.112, 0.074, sinA * 0.112),
      new THREE.Vector3(cosA * 0.132, 0.044, sinA * 0.132),
      new THREE.Vector3(cosA * 0.142, 0.018, sinA * 0.142),
    ]);
    const drapeTube = new THREE.Mesh(
      new THREE.TubeGeometry(drapeCurve, 12, 0.0024, 6, false),
      stemGreenMat,
    );
    group.add(drapeTube);

    for (let k = 1; k <= 3; k++) {
      const pt = drapeCurve.getPoint(k / 3.2);
      const dLeaf = new THREE.Mesh(
        leafGeo,
        leafMats[(k + dIdx) % leafMats.length],
      );
      dLeaf.position.copy(pt);
      dLeaf.rotation.y = -ang - Math.PI / 2 + (k % 2 === 0 ? 0.35 : -0.35);
      dLeaf.rotation.x = 0.56;
      dLeaf.scale.setScalar(0.54 - k * 0.06);
      dLeaf.castShadow = true;
      group.add(dLeaf);
    }
  }

  // ============================================================================
  // 5. INTERACTIVE BRASS PULL-CHAIN SWITCH (SPRING-ANIMATED EASTER EGG TRIGGER)
  // ============================================================================
  const pullChainPivot = new THREE.Group();
  pullChainPivot.name = 'NightModePullChainPivot';
  // Anchored cleanly beneath the front-right shade rim so it is unmistakably readable in overview
  pullChainPivot.position.set(0.058, 0.274, 0.056);

  const pullChainCordGroup = new THREE.Group();
  pullChainCordGroup.name = 'NightModePullChainCord';

  const pullFobMat = new THREE.MeshStandardMaterial({
    color: 0xe6bc6c,
    emissive: new THREE.Color(0xffb84d),
    emissiveIntensity: 0.12,
    roughness: 0.2,
    metalness: 0.9,
    envMapIntensity: 0.95,
  });

  // Slender vertical brass chain wire
  const chainLen = 0.108;
  const chainWire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0014, 0.0014, chainLen, 8),
    brassMat,
  );
  chainWire.position.y = -chainLen / 2;
  pullChainCordGroup.add(chainWire);

  // Classic beaded brass ball-chain links
  const beadGeo = new THREE.SphereGeometry(0.0032, 8, 8);
  const beadCount = 8;
  for (let b = 0; b < beadCount; b++) {
    const bead = new THREE.Mesh(beadGeo, brassMat);
    bead.position.y = -0.01 - (b * (chainLen - 0.018)) / (beadCount - 1);
    pullChainCordGroup.add(bead);
  }

  // Sculpted brass teardrop pull-fob weight at the end of the chain
  const fobProfile = [
    new THREE.Vector2(0.0, -0.028),
    new THREE.Vector2(0.0075, -0.024),
    new THREE.Vector2(0.0115, -0.015),
    new THREE.Vector2(0.0085, -0.005),
    new THREE.Vector2(0.004, 0.0),
  ];
  const fobMesh = new THREE.Mesh(
    new THREE.LatheGeometry(fobProfile, 16),
    pullFobMat,
  );
  fobMesh.position.y = -chainLen;
  fobMesh.castShadow = true;
  pullChainCordGroup.add(fobMesh);

  pullChainPivot.add(pullChainCordGroup);
  group.add(pullChainPivot);

  // Tag every mesh for raycasting & night-mode toggle routing
  group.traverse((child) => {
    child.userData.inspectPropId = NIGHT_MODE_LAMP_PROP_ID;
    child.userData.isNightModeSwitch = true;
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });

  // Spring kinematics state for the pull-chain switch
  let pullOffset = 0; // downward vertical displacement (meters)
  let pullVelocity = 0;
  let swayAngle = 0;
  let swayVelocity = 0;
  let isHovered = false;
  let hoverBlend = 0;

  const inspectableProp: InspectableSubPropMeta = {
    propId: NIGHT_MODE_LAMP_PROP_ID,
    title: 'Night Lamp Switch',
    category: 'STUDIO EASTER EGG · PULL CHAIN',
    subtitle: 'Pull the brass switch to toggle cozy Night Mode lighting',
    object: group,
  };

  return {
    group,
    lightAnchorLocal: new THREE.Vector3(0, 0.305, 0),
    inspectableProp,
    triggerPull(toNightMode: boolean) {
      // Crisp downward tug impulse + gentle sideways chain swing
      pullOffset = Math.max(pullOffset, 0.012);
      pullVelocity = 0.58;
      swayVelocity += toNightMode ? 2.4 : -2.4;
      playPullChainClickSound(toNightMode);
    },
    setHovered(hovered: boolean) {
      if (hovered && !isHovered) {
        // Subtle inviting nudge on the brass chain when pointer first hovers
        swayVelocity += 0.65;
      }
      isHovered = hovered;
    },
    update(dt: number, nightBlend: number, elapsedSec: number) {
      const clampedDt = Math.min(dt, 0.05);

      // 1. Damped second-order spring for vertical pull-chain stretch & snap-back
      const pullStiffness = 190;
      const pullDamping = 14;
      const pullAccel = -pullStiffness * pullOffset - pullDamping * pullVelocity;
      pullVelocity += pullAccel * clampedDt;
      pullOffset = THREE.MathUtils.clamp(
        pullOffset + pullVelocity * clampedDt,
        -0.005,
        0.044,
      );
      if (Math.abs(pullOffset) < 0.0002 && Math.abs(pullVelocity) < 0.001) {
        pullOffset = 0;
        pullVelocity = 0;
      }

      // 2. Damped pendulum sway on the hanging pull chain
      const swayStiffness = 38;
      const swayDamping = 4.6;
      const swayAccel = -swayStiffness * swayAngle - swayDamping * swayVelocity;
      swayVelocity += swayAccel * clampedDt;
      swayAngle = THREE.MathUtils.clamp(
        swayAngle + swayVelocity * clampedDt,
        -0.34,
        0.34,
      );

      hoverBlend = THREE.MathUtils.damp(
        hoverBlend,
        isHovered ? 1 : 0,
        10,
        clampedDt,
      );

      const idleBreath = Math.sin(elapsedSec * 1.9) * 0.012 * (0.25 + hoverBlend * 0.75);
      pullChainCordGroup.position.y = -pullOffset;
      pullChainPivot.rotation.z = swayAngle + idleBreath;
      pullChainPivot.rotation.x = Math.abs(swayAngle) * 0.25;

      // 3. Smooth Day -> Night emissive glow on lamp shade, bulb core, foliage bounce & brass pull-fob
      const warmPulse = 1 + Math.sin(elapsedSec * 2.4) * 0.025 * nightBlend;
      shadeOuterMat.emissiveIntensity = THREE.MathUtils.lerp(
        0.16,
        2.15 * warmPulse,
        nightBlend,
      );
      shadeInnerMat.emissiveIntensity = THREE.MathUtils.lerp(
        0.38,
        2.65 * warmPulse,
        nightBlend,
      );
      bulbMat.emissiveIntensity = THREE.MathUtils.lerp(
        0.65,
        3.4 * warmPulse,
        nightBlend,
      );

      // Warm golden-green backlit leaf bounce underneath the shade in Night Mode (0 in Day Mode)
      for (const lMat of leafMats) {
        lMat.emissiveIntensity = nightBlend * 0.44 * warmPulse;
      }
      ceramicMat.emissive.setHex(0x6e481a);
      ceramicMat.emissiveIntensity = nightBlend * 0.16;

      // Subtle warm highlight gleam on the brass pull fob when hovered or in night mode
      pullFobMat.emissiveIntensity =
        0.12 + nightBlend * 0.62 + hoverBlend * 0.85;
    },
  };
}
