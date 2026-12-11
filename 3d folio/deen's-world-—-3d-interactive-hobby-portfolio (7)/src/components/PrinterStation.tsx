import * as THREE from 'three';
import { designTokensHex } from '../theme/designTokens';
import { createContactShadowMesh } from '../utils/materials';

/**
 * PART 11 — 3D PRINTING STATION
 * - Compact CoreXY 3D printer with half-printed bunny on the heated PEI build plate
 * - Side-mounted active filament spool feeding the hotend
 * - Dedicated dual-spool storage rack holding two extra filament spools (Turquoise & Slate)
 * - One tilted filament spool resting structurally on the top frame bar
 */
export function buildPrinterStation(): {
  group: THREE.Group;
  updateStationAnimation: (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
} {
  const group = new THREE.Group();
  group.name = 'PrinterStation';

  group.add(createContactShadowMesh(0.48, 0.38, 0.5));

  const frameAnodizedMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.bgSecondary,
    roughness: 0.52,
    metalness: 0.58,
    envMapIntensity: 0.38,
  });

  const steelRodMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.metalAccent,
    roughness: 0.22,
    metalness: 0.90,
  });

  const accentOrangeMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.accentPrimary,
    roughness: 0.62,
    metalness: 0.06,
    envMapIntensity: 0.26,
  });

  const buildPlateMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.bgElevated,
    roughness: 0.54,
    metalness: 0.36,
    envMapIntensity: 0.32,
  });

  const printedPlaMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.textPrimary,
    emissive: designTokensHex.accentPrimary,
    emissiveIntensity: 0.08,
    roughness: 0.66,
    metalness: 0.02,
    envMapIntensity: 0.22,
  });

  // Helper to build a realistic wound filament spool with ridged filament layers
  const createFilamentSpool = (filamentHex: number, radius = 0.064) => {
    const spool = new THREE.Group();
    const flangeGeo = new THREE.CylinderGeometry(radius, radius, 0.0045, 24);
    flangeGeo.rotateZ(Math.PI / 2);

    const flangeMat = new THREE.MeshStandardMaterial({
      color: 0x22262e,
      roughness: 0.62,
      metalness: 0.15,
      envMapIntensity: 0.26,
    });
    const flangeLeft = new THREE.Mesh(flangeGeo, flangeMat);
    flangeLeft.position.x = -0.015;
    const flangeRight = flangeLeft.clone();
    flangeRight.position.x = 0.015;

    // Realistic layered filament winding (3 concentric rings for visual strand depth)
    const windMat = new THREE.MeshStandardMaterial({
      color: filamentHex,
      roughness: 0.62,
      metalness: 0.04,
      envMapIntensity: 0.26,
    });
    const windCore = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.86, radius * 0.86, 0.025, 24),
      windMat,
    );
    windCore.rotation.z = Math.PI / 2;
    windCore.castShadow = true;

    // Inner hub hole
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.32, radius * 0.32, 0.032, 16),
      steelRodMat,
    );
    hub.rotation.z = Math.PI / 2;

    spool.add(flangeLeft, flangeRight, windCore, hub);
    return spool;
  };

  // ============================================================================
  // 1. RECTANGULAR BASE CHASSIS (Grounded horizontally on the shelf)
  // ============================================================================
  const baseW = 0.32;
  const baseH = 0.044;
  const baseD = 0.28;

  const baseBox = new THREE.Mesh(
    new THREE.BoxGeometry(baseW, baseH, baseD),
    frameAnodizedMat,
  );
  baseBox.position.set(-0.03, baseH / 2, 0);
  baseBox.castShadow = true;
  baseBox.receiveShadow = true;
  group.add(baseBox);

  const lcdScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.066, 0.024),
    new THREE.MeshStandardMaterial({
      color: 0x68bfc2,
      emissive: 0x68bfc2,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    }),
  );
  lcdScreen.position.set(0.035, baseH / 2, baseD / 2 + 0.001);
  const rotaryKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.009, 0.008, 12),
    accentOrangeMat,
  );
  rotaryKnob.rotation.x = Math.PI / 2;
  rotaryKnob.position.set(0.09, baseH / 2, baseD / 2 + 0.004);
  group.add(lcdScreen, rotaryKnob);

  // ============================================================================
  // 2. UPRIGHT VERTICAL FRAME (4 corner pillars + top enclosure bars)
  // ============================================================================
  const frameHeight = 0.32;
  const pillarSize = 0.018;
  const pillarGeo = new THREE.BoxGeometry(pillarSize, frameHeight, pillarSize);

  const cornerOffsets: [number, number][] = [
    [-0.03 - baseW / 2 + pillarSize / 2, -baseD / 2 + pillarSize / 2],
    [-0.03 + baseW / 2 - pillarSize / 2, -baseD / 2 + pillarSize / 2],
    [-0.03 - baseW / 2 + pillarSize / 2, baseD / 2 - pillarSize / 2],
    [-0.03 + baseW / 2 - pillarSize / 2, baseD / 2 - pillarSize / 2],
  ];

  for (const [cx, cz] of cornerOffsets) {
    const pillar = new THREE.Mesh(pillarGeo, frameAnodizedMat);
    pillar.position.set(cx, baseH + frameHeight / 2, cz);
    pillar.castShadow = true;
    group.add(pillar);
  }

  const topY = baseH + frameHeight - pillarSize / 2;
  const topFrontBar = new THREE.Mesh(
    new THREE.BoxGeometry(baseW, pillarSize, pillarSize),
    frameAnodizedMat,
  );
  topFrontBar.position.set(-0.03, topY, baseD / 2 - pillarSize / 2);
  const topBackBar = topFrontBar.clone();
  topBackBar.position.z = -baseD / 2 + pillarSize / 2;

  const topLeftBar = new THREE.Mesh(
    new THREE.BoxGeometry(pillarSize, pillarSize, baseD - pillarSize * 2),
    frameAnodizedMat,
  );
  topLeftBar.position.set(-0.03 - baseW / 2 + pillarSize / 2, topY, 0);
  const topRightBar = topLeftBar.clone();
  topRightBar.position.x = -0.03 + baseW / 2 - pillarSize / 2;
  group.add(topFrontBar, topBackBar, topLeftBar, topRightBar);

  for (const side of [-1, 1]) {
    const zRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, frameHeight - 0.02, 10),
      steelRodMat,
    );
    zRod.position.set(
      -0.03 + side * (baseW / 2 - 0.032),
      baseH + frameHeight / 2,
      0,
    );
    group.add(zRod);
  }

  const chamberLed = new THREE.Mesh(
    new THREE.PlaneGeometry(baseW - 0.08, 0.022),
    new THREE.MeshBasicMaterial({ color: 0xffd699 }),
  );
  chamberLed.rotation.x = Math.PI / 2;
  chamberLed.position.set(-0.03, topY - pillarSize / 2 - 0.001, 0);
  group.add(chamberLed);

  // ============================================================================
  // 3. HORIZONTAL HEATED BUILD PLATE & HALF-PRINTED MODEL
  // ============================================================================
  const plateY = baseH + 0.016;
  const buildPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.008, 0.2),
    buildPlateMat,
  );
  buildPlate.position.set(-0.03, plateY, 0);
  buildPlate.receiveShadow = true;
  group.add(buildPlate);

  const peiSheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.003, 0.18),
    new THREE.MeshStandardMaterial({
      color: 0xc98a4b,
      roughness: 0.4,
      metalness: 0.3,
    }),
  );
  peiSheet.position.set(-0.03, plateY + 0.0055, 0);
  group.add(peiSheet);

  const printBaseY = plateY + 0.007;
  const printedModelGroup = new THREE.Group();
  printedModelGroup.position.set(-0.03, printBaseY, 0);

  const printBrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.046, 0.003, 18),
    printedPlaMat,
  );
  printBrim.position.y = 0.0015;

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.026, 0.028, 8, 12),
    printedPlaMat,
  );
  torso.position.set(0, 0.034, 0);
  torso.castShadow = true;

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.023, 12, 10),
    printedPlaMat,
  );
  head.position.set(0, 0.072, 0.004);
  head.castShadow = true;

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.006, 0.024, 6, 8),
      printedPlaMat,
    );
    ear.position.set(side * 0.011, 0.098, 0.002);
    ear.rotation.z = -side * 0.14;
    printedModelGroup.add(ear);
  }

  printedModelGroup.add(printBrim, torso, head);
  group.add(printedModelGroup);

  // ============================================================================
  // 4. HORIZONTAL GANTRY & PRINT HEAD
  // ============================================================================
  const gantryY = printBaseY + 0.148;
  for (const zOff of [-0.014, 0.014]) {
    const xRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0035, 0.0035, baseW - 0.036, 10),
      steelRodMat,
    );
    xRod.rotation.z = Math.PI / 2;
    xRod.position.set(-0.03, gantryY, zOff);
    group.add(xRod);
  }

  const printHead = new THREE.Group();
  printHead.position.set(-0.03, gantryY, 0.004);

  const extruderBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.048, 0.052, 0.044),
    frameAnodizedMat,
  );
  extruderBlock.castShadow = true;

  const fanShroud = new THREE.Mesh(
    new THREE.BoxGeometry(0.042, 0.034, 0.012),
    accentOrangeMat,
  );
  fanShroud.position.set(0, -0.004, 0.024);

  const nozzle = new THREE.Mesh(
    new THREE.ConeGeometry(0.006, 0.016, 10),
    new THREE.MeshStandardMaterial({
      color: 0xe5b85b,
      roughness: 0.25,
      metalness: 0.9,
    }),
  );
  nozzle.rotation.x = Math.PI;
  nozzle.position.set(0, -0.032, 0);

  printHead.add(extruderBlock, fanShroud, nozzle);
  group.add(printHead);

  // ============================================================================
  // 5. FOUR FILAMENT SPOOLS WITH REALISTIC SUPPORT RACK & TOP REST
  // - Spool 1 (Warm Ivory): Mounted on side spool holder arm attached to right frame pillar
  // - Spool 2 (Turquoise) & Spool 3 (Terracotta): Supported in a side Spool Rack
  // - Spool 4 (Warm Highlight Amber): Resting flat on the top-left corner of the printer frame
  // ============================================================================
  const spoolMountBracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.022, 0.024),
    frameAnodizedMat,
  );
  spoolMountBracket.position.set(
    -0.03 + baseW / 2 - pillarSize / 2,
    baseH + frameHeight * 0.56,
    -0.131,
  );
  const spoolAxlePin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0055, 0.0055, 0.048, 12).rotateZ(Math.PI / 2),
    steelRodMat,
  );
  spoolAxlePin.position.set(
    -0.03 + baseW / 2 + 0.016,
    baseH + frameHeight * 0.56,
    -0.131,
  );
  group.add(spoolMountBracket, spoolAxlePin);

  const activeSpool = createFilamentSpool(designTokensHex.textPrimary, 0.056);
  activeSpool.position.set(
    -0.03 + baseW / 2 + 0.022,
    baseH + frameHeight * 0.56,
    -0.131,
  );
  group.add(activeSpool);

  // Dedicated Desktop Spool Storage Rack on the right side (Y = 0 grounded on shelf)
  const spoolRack = new THREE.Group();
  spoolRack.name = 'FilamentSpoolRack';
  spoolRack.position.set(0.21, 0, 0.01);

  const rackBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.012, 0.16),
    new THREE.MeshStandardMaterial({ color: designTokensHex.warmWood, roughness: 0.52 }),
  );
  rackBase.position.y = 0.006;
  spoolRack.add(rackBase);

  // Two parallel support rails keeping spools grounded and elevated cleanly
  for (const zRail of [-0.038, 0.038]) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.005, 0.1, 10),
      steelRodMat,
    );
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, 0.018, zRail);
    spoolRack.add(rail);
  }

  // Spool 2: Turquoise PLA (#2EC4B6) sitting in rack
  const turquoiseSpool = createFilamentSpool(designTokensHex.accentPrimary, 0.056);
  turquoiseSpool.position.set(-0.02, 0.068, 0);
  spoolRack.add(turquoiseSpool);

  // Spool 3: Terracotta PLA (#D96B43) sitting beside Turquoise spool in rack
  const deepTealSpool = createFilamentSpool(designTokensHex.accentSecondary, 0.056);
  deepTealSpool.position.set(0.022, 0.068, 0);
  spoolRack.add(deepTealSpool);

  group.add(spoolRack);

  // Spool 4: Warm Sand/Gold PLA resting flat across the top-left corner where topBackBar and topLeftBar meet
  const topRestingSpool = createFilamentSpool(designTokensHex.warmLight, 0.054);
  topRestingSpool.rotation.z = Math.PI / 2; // Flat on its flange
  topRestingSpool.position.set(-0.145, topY + pillarSize / 2 + 0.017, -0.095);
  group.add(topRestingSpool);

  const printHeadBaseX = printHead.position.x;
  const printHeadBaseZ = printHead.position.z;
  let currentBlend = 0;

  const updateStationAnimation = (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => {
    const lambda = activeTarget > currentBlend ? 10 : 7;
    currentBlend = THREE.MathUtils.damp(
      currentBlend,
      activeTarget,
      lambda,
      Math.min(dt, 0.1),
    );
    if (currentBlend < 0.001 && activeTarget === 0) {
      currentBlend = 0;
      printHead.position.x = printHeadBaseX;
      printHead.position.z = printHeadBaseZ;
      return;
    }

    // Smooth CoreXY toolhead motion & active filament spool feed rotation
    printHead.position.x =
      printHeadBaseX + Math.sin(elapsedSec * 4.2) * 0.068 * currentBlend;
    printHead.position.z =
      printHeadBaseZ + Math.cos(elapsedSec * 8.4) * 0.016 * currentBlend;
    activeSpool.rotation.x += dt * 1.4 * currentBlend;
  };

  return { group, updateStationAnimation };
}
