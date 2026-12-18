import * as THREE from 'three';
import { ROOM_CONSTANTS } from '../config/hobbyStations';
import {
  DrawerSystemController,
  InspectableSubPropMeta,
  createInteractiveDrawerSystem,
} from './DrawerSystem';
import {
  buildBadmintonShuttlecockProp,
  buildBlogNotebookProp,
  buildRolledCanvasProp,
  buildStandaloneGpuOnTower,
} from './WorkspaceProps';
import {
  createContactShadowMesh,
  createRugTexture,
  createWoodTexture,
} from '../utils/materials';

import {
  NightModeLampController,
  buildNightModeLamp,
} from './NightModeLamp';

export type FurnitureBuildResult = {
  furnitureGroup: THREE.Group;
  drawerSystem: DrawerSystemController;
  inspectableProps: InspectableSubPropMeta[];
  nightModeLamp: NightModeLampController;
  leftCornerLampShadeMat: THREE.MeshStandardMaterial;
};

export function buildFurnitureGroup(maxAnisotropy = 4): THREE.Group {
  return buildFurnitureWithSystems(maxAnisotropy).furnitureGroup;
}

export function buildFurnitureWithSystems(
  maxAnisotropy = 4,
): FurnitureBuildResult {
  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = 'StudioFurniture';
  const inspectableProps: InspectableSubPropMeta[] = [];

  const { deskTopY } = ROOM_CONSTANTS;
  const tabletopThickness = 0.05;

  // Rich warm walnut-sienna wood material for the continuous L-shaped desk matching image_e4e30eb7.png
  const deskWoodTex = createWoodTexture({
    baseHex: '#7A462A',
    grainHex: '#42200E',
    plankLines: false,
    repeatX: 1,
    repeatY: 1,
    maxAnisotropy,
  });

  const deskWoodMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: deskWoodTex.map,
    bumpMap: deskWoodTex.bumpMap,
    bumpScale: 0.002,
    roughness: 0.70,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });

  const darkWalnutMat = new THREE.MeshStandardMaterial({
    color: 0x653820,
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1c2026,
    roughness: 0.36,
    metalness: 0.8,
  });

  const chromeSteelMat = new THREE.MeshStandardMaterial({
    color: 0xd4dae2,
    roughness: 0.22,
    metalness: 0.9,
  });

  // ============================================================================
  // 1. SINGLE CONTINUOUS L-SHAPED WOODEN DESK
  // ============================================================================
  const deskGroup = new THREE.Group();
  deskGroup.name = 'ContinuousLDesk';

  const mainRunW = 3.08;
  const mainRunD = 0.84;
  const mainRunMesh = new THREE.Mesh(
    new THREE.BoxGeometry(mainRunW, tabletopThickness, mainRunD),
    deskWoodMat,
  );
  mainRunMesh.name = 'DeskMainTopSlab';
  mainRunMesh.position.set(
    -1.60 + mainRunW / 2,
    deskTopY - tabletopThickness / 2,
    -1.40 + mainRunD / 2,
  );
  mainRunMesh.castShadow = true;
  mainRunMesh.receiveShadow = true;
  deskGroup.add(mainRunMesh);

  const leftWingW = 0.80;
  const leftWingD = 1.44;
  const leftWingMesh = new THREE.Mesh(
    new THREE.BoxGeometry(leftWingW, tabletopThickness, leftWingD),
    deskWoodMat,
  );
  leftWingMesh.name = 'DeskLeftWingSlab';
  leftWingMesh.position.set(
    -1.60 + leftWingW / 2,
    deskTopY - tabletopThickness / 2,
    -0.56 + leftWingD / 2,
  );
  leftWingMesh.castShadow = true;
  leftWingMesh.receiveShadow = true;
  deskGroup.add(leftWingMesh);

  // Flush walnut edge banding strictly aligned with the slab height (zero raised lip, zero corner overlap)
  const edgeBandThick = 0.006;
  const leftInnerTrim = new THREE.Mesh(
    new THREE.BoxGeometry(edgeBandThick, tabletopThickness, leftWingD),
    darkWalnutMat,
  );
  leftInnerTrim.name = 'DeskLeftInnerEdgeTrim';
  leftInnerTrim.position.set(
    -0.80 + edgeBandThick / 2,
    deskTopY - tabletopThickness / 2,
    -0.56 + leftWingD / 2,
  );
  deskGroup.add(leftInnerTrim);

  const backFrontRunLen = 1.48 - (-0.80 + edgeBandThick);
  const backFrontTrim = new THREE.Mesh(
    new THREE.BoxGeometry(backFrontRunLen, tabletopThickness, edgeBandThick),
    darkWalnutMat,
  );
  backFrontTrim.name = 'DeskBackFrontEdgeTrim';
  backFrontTrim.position.set(
    -0.80 + edgeBandThick + backFrontRunLen / 2,
    deskTopY - tabletopThickness / 2,
    -0.56 + edgeBandThick / 2,
  );
  deskGroup.add(backFrontTrim);

  // Recessed Matte-Black Steel Under-Desk Apron Frame tying the tabletop cleanly to the leg grid
  const apronH = 0.024;
  const apronThick = 0.024;
  const apronY = deskTopY - tabletopThickness - apronH / 2;

  const mainFrontApron = new THREE.Mesh(
    new THREE.BoxGeometry(2.27, apronH, apronThick),
    darkMetalMat,
  );
  mainFrontApron.name = 'DeskMainFrontApron';
  mainFrontApron.position.set((-0.85 + 1.42) / 2, apronY, -0.60);
  const mainBackApron = new THREE.Mesh(
    new THREE.BoxGeometry(2.96, apronH, apronThick),
    darkMetalMat,
  );
  mainBackApron.name = 'DeskMainBackApron';
  mainBackApron.position.set((-1.54 + 1.42) / 2, apronY, -1.34);
  const leftInnerApron = new THREE.Mesh(
    new THREE.BoxGeometry(apronThick, apronH, 1.42),
    darkMetalMat,
  );
  leftInnerApron.name = 'DeskLeftInnerApron';
  leftInnerApron.position.set(-0.85, apronY, (-0.60 + 0.82) / 2);
  const leftOuterApron = new THREE.Mesh(
    new THREE.BoxGeometry(apronThick, apronH, 2.16),
    darkMetalMat,
  );
  leftOuterApron.name = 'DeskLeftOuterApron';
  leftOuterApron.position.set(-1.54, apronY, (-1.34 + 0.82) / 2);
  deskGroup.add(mainFrontApron, mainBackApron, leftInnerApron, leftOuterApron);

  // Precision-Aligned Desk Steel Support Legs with leveling floor glides & end stretchers
  const legHeight = deskTopY - tabletopThickness - 0.008;
  const legGeo = new THREE.BoxGeometry(0.040, legHeight, 0.040);
  const footGlideGeo = new THREE.CylinderGeometry(0.022, 0.024, 0.008, 14);
  const footGlideMat = new THREE.MeshStandardMaterial({
    color: 0x111418,
    roughness: 0.78,
    metalness: 0.25,
  });

  const legPositions: [number, number][] = [
    [-1.54, 0.82],
    [-0.85, 0.82],
    [-0.85, -0.60],
    [-0.12, -1.34],
    [-0.12, -0.60],
    [0.64, -1.34],
    [0.64, -0.60],
    [1.42, -1.34],
    [1.42, -0.60],
  ];
  for (const [lx, lz] of legPositions) {
    const leg = new THREE.Mesh(legGeo, darkMetalMat);
    leg.name = 'DeskSupportLeg';
    leg.position.set(lx, 0.008 + legHeight / 2, lz);
    leg.castShadow = true;
    const glide = new THREE.Mesh(footGlideGeo, footGlideMat);
    glide.name = 'DeskFootGlide';
    glide.position.set(lx, 0.004, lz);
    deskGroup.add(leg, glide);
  }

  // Clean structural steel stretchers on the two exposed outer desk ends
  const leftEndStretcher = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.022, 0.022),
    darkMetalMat,
  );
  leftEndStretcher.name = 'DeskLeftEndStretcher';
  leftEndStretcher.position.set((-1.54 + -0.85) / 2, 0.11, 0.82);
  const rightEndStretcher = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.022, 0.70),
    darkMetalMat,
  );
  rightEndStretcher.name = 'DeskRightEndStretcher';
  rightEndStretcher.position.set(1.42, 0.11, (-1.34 + -0.60) / 2);
  deskGroup.add(leftEndStretcher, rightEndStretcher);

  // ============================================================================
  // 1B. DESK CREATIVE & BLOG PROPS:
  // - Rolled Linen Canvas behind the Painting Easel at the left corner of the tabletop
  // - Open Studio Blog & Design Notebook with Fountain Pen right next to the Monitor
  // ============================================================================
  const rolledCanvas = buildRolledCanvasProp();
  deskGroup.add(rolledCanvas.group);
  inspectableProps.push(rolledCanvas.inspectableProp);

  const blogNotebook = buildBlogNotebookProp();
  deskGroup.add(blogNotebook.group);
  inspectableProps.push(blogNotebook.inspectableProp);

  const badmintonCock = buildBadmintonShuttlecockProp();
  deskGroup.add(badmintonCock.group);
  inspectableProps.push(badmintonCock.inspectableProp);

  // ============================================================================
  // 1C. FUNCTIONAL 3-DRAWER CABINET WITH LAZY-LOADED CONTENTS
  // ============================================================================
  const drawerSystem = createInteractiveDrawerSystem();
  deskGroup.add(drawerSystem.cabinetGroup);

  ([1, 2, 3] as const).forEach((dId) => {
    const dUnit = drawerSystem.drawers[dId];
    inspectableProps.push({
      propId: `drawer-${dId}`,
      title: dUnit.name,
      category: dUnit.shortTitle,
      subtitle: 'Click handle or drawer front to slide open & inspect contents',
      object: dUnit.slidingGroup,
      drawerId: dId,
    });
  });

  // Grounded Architectural 2-Drawer Under-Desk Storage Unit (flush on floor Y = 0.0, crisp reveal seams)
  const archiveCarcassMat = new THREE.MeshStandardMaterial({
    color: 0xf4f2ee,
    roughness: 0.74,
    metalness: 0.02,
    envMapIntensity: 0.24,
  });
  const archiveTealFrontMat = new THREE.MeshStandardMaterial({
    color: 0x168d96,
    roughness: 0.70,
    metalness: 0.03,
    envMapIntensity: 0.26,
  });
  const archiveHandleMat = new THREE.MeshStandardMaterial({
    color: 0xc47234,
    roughness: 0.56,
    metalness: 0.06,
    envMapIntensity: 0.30,
  });
  const twoDrawerCabinet = new THREE.Group();
  twoDrawerCabinet.name = 'UnderDeskTwoDrawerCabinet';
  twoDrawerCabinet.position.set(0.34, 0, -0.94);

  const cabW = 0.38;
  const cabD = 0.42;
  const cabPanelT = 0.018;
  const plinthH = 0.022;
  const cabTopY = 0.496;

  // Recessed shadow toe-kick plinth resting directly on floor Y = 0.0
  const cabPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(cabW - 0.036, plinthH, cabD - 0.040),
    darkMetalMat,
  );
  cabPlinth.position.set(0, plinthH / 2, -0.008);
  cabPlinth.castShadow = true;
  cabPlinth.receiveShadow = true;

  // Bottom, Top, Left, Right, Back & Mid-Divider carcass panels (zero Z-fighting)
  const cabBottom = new THREE.Mesh(
    new THREE.BoxGeometry(cabW, cabPanelT, cabD),
    archiveCarcassMat,
  );
  cabBottom.position.set(0, plinthH + cabPanelT / 2, 0);
  cabBottom.castShadow = true;
  cabBottom.receiveShadow = true;

  const cabTop = new THREE.Mesh(
    new THREE.BoxGeometry(cabW, cabPanelT, cabD),
    archiveCarcassMat,
  );
  cabTop.position.set(0, cabTopY - cabPanelT / 2, 0);
  cabTop.castShadow = true;
  cabTop.receiveShadow = true;

  const innerH = cabTopY - plinthH - cabPanelT * 2;
  const innerCenterY = plinthH + cabPanelT + innerH / 2;
  const sideGeo = new THREE.BoxGeometry(cabPanelT, innerH, cabD);
  const cabLeft = new THREE.Mesh(sideGeo, archiveCarcassMat);
  cabLeft.position.set(-cabW / 2 + cabPanelT / 2, innerCenterY, 0);
  cabLeft.castShadow = true;
  cabLeft.receiveShadow = true;

  const cabRight = new THREE.Mesh(sideGeo, archiveCarcassMat);
  cabRight.position.set(cabW / 2 - cabPanelT / 2, innerCenterY, 0);
  cabRight.castShadow = true;
  cabRight.receiveShadow = true;

  const cabBack = new THREE.Mesh(
    new THREE.BoxGeometry(cabW - cabPanelT * 2, innerH, cabPanelT),
    archiveCarcassMat,
  );
  cabBack.position.set(0, innerCenterY, -cabD / 2 + cabPanelT / 2);

  const cabMidRail = new THREE.Mesh(
    new THREE.BoxGeometry(cabW - cabPanelT * 2, 0.012, cabD - cabPanelT),
    archiveCarcassMat,
  );
  cabMidRail.position.set(0, innerCenterY, 0.004);

  twoDrawerCabinet.add(
    cabPlinth,
    cabBottom,
    cabTop,
    cabLeft,
    cabRight,
    cabBack,
    cabMidRail,
  );

  // Two precision-inset peacock-teal drawer fronts with sculpted warm walnut bar pulls
  const drawerFrontW = cabW - cabPanelT * 2 - 0.008;
  const drawerFrontH = (innerH - 0.012) / 2 - 0.006;
  const drawerYs = [
    plinthH + cabPanelT + (innerH - 0.012) * 0.25,
    innerCenterY + 0.006 + (innerH - 0.012) * 0.25,
  ];
  for (const dy of drawerYs) {
    const front = new THREE.Mesh(
      new THREE.BoxGeometry(drawerFrontW, drawerFrontH, 0.018),
      archiveTealFrontMat,
    );
    front.position.set(0, dy, cabD / 2 - 0.010);
    front.castShadow = true;
    front.receiveShadow = true;

    const handleBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.102, 0.015, 0.012),
      archiveHandleMat,
    );
    handleBar.position.set(0, dy + 0.008, cabD / 2 + 0.009);
    handleBar.castShadow = true;

    for (const sx of [-0.036, 0.036]) {
      const standoff = new THREE.Mesh(
        new THREE.BoxGeometry(0.010, 0.010, 0.008),
        darkMetalMat,
      );
      standoff.position.set(sx, dy + 0.008, cabD / 2 + 0.001);
      twoDrawerCabinet.add(standoff);
    }

    twoDrawerCabinet.add(front, handleBar);
  }
  deskGroup.add(twoDrawerCabinet);

  // ============================================================================
  // 2. PART 9 — PC TOWER ROTATED UNDER THE TABLE (ONE SIDE OPEN, NO TEXT PLATES)
  // Located under the right section of the desk (X = 0.88, Z = -0.98) beside the floor NAS
  // ============================================================================
  const pcMaintenanceGroup = new THREE.Group();
  pcMaintenanceGroup.name = 'PcMaintenanceScene';
  pcMaintenanceGroup.position.set(0.88, 0, -0.98);
  pcMaintenanceGroup.rotation.y = Math.PI * 0.16;

  const pcCaseW = 0.25;
  const pcCaseH = 0.48;
  const pcCaseD = 0.46;

  const pcChassisMat = new THREE.MeshStandardMaterial({
    color: 0x161a22,
    roughness: 0.56,
    metalness: 0.42,
    envMapIntensity: 0.38,
  });

  const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x3ce8db });

  // Group PC Tower chassis meshes separately from top GPU / screwdriver / floor tool mat
  // so clicking the tower body inspects the PC rig while sub-props remain independently clickable
  const pcTowerBodyGroup = new THREE.Group();
  pcTowerBodyGroup.name = 'PcTowerChassisBody';
  pcMaintenanceGroup.add(pcTowerBodyGroup);

  // Main PC Tower Body (Right side +X remains a clean, solid closed chassis panel)
  const pcTower = new THREE.Mesh(
    new THREE.BoxGeometry(pcCaseW, pcCaseH, pcCaseD),
    pcChassisMat,
  );
  pcTower.position.set(0, pcCaseH / 2, 0);
  pcTower.castShadow = true;
  pcTower.receiveShadow = true;
  pcTowerBodyGroup.add(pcTower);

  // Single open/undone Left-side (-X) bay facing out under the desk, revealing glowing cyan GPU & CPU cooler inside
  const sideInteriorBack = new THREE.Mesh(
    new THREE.PlaneGeometry(pcCaseD - 0.05, pcCaseH - 0.07),
    new THREE.MeshStandardMaterial({
      color: 0x0b1017,
      emissive: 0x103842,
      emissiveIntensity: 0.65,
      roughness: 0.5,
    }),
  );
  sideInteriorBack.rotation.y = -Math.PI / 2;
  sideInteriorBack.position.set(-pcCaseW / 2 - 0.001, pcCaseH / 2, 0);
  pcTowerBodyGroup.add(sideInteriorBack);

  // Internal CPU AIO Cooler Ring on the open left side
  const aioRing = new THREE.Mesh(
    new THREE.RingGeometry(0.026, 0.036, 24),
    cyanGlowMat,
  );
  aioRing.rotation.y = -Math.PI / 2;
  aioRing.position.set(-pcCaseW / 2 - 0.003, pcCaseH * 0.66, -0.04);
  pcTowerBodyGroup.add(aioRing);

  // Internal illuminated GPU shroud bar on the open left side
  const internalGpuBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.038, 0.24),
    new THREE.MeshStandardMaterial({
      color: 0x1f2833,
      roughness: 0.3,
      metalness: 0.7,
    }),
  );
  internalGpuBar.position.set(-pcCaseW / 2 - 0.004, pcCaseH * 0.44, -0.02);
  const internalGpuLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.009, 0.19),
    cyanGlowMat,
  );
  internalGpuLed.position.set(-pcCaseW / 2 - 0.006, pcCaseH * 0.46, -0.02);
  pcTowerBodyGroup.add(internalGpuBar, internalGpuLed);

  // Bottom cyan underglow strip on the open left edge of PC case
  const bottomCyanStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.006, 0.006, pcCaseD - 0.04),
    cyanGlowMat,
  );
  bottomCyanStrip.position.set(-pcCaseW / 2 - 0.002, 0.018, 0);
  pcTowerBodyGroup.add(bottomCyanStrip);

  // Clean solid brushed-metal Front Bezel (+Z) with a subtle power status dot (only the -X side is open)
  const frontBezelPanel = new THREE.Mesh(
    new THREE.BoxGeometry(pcCaseW - 0.012, pcCaseH - 0.016, 0.008),
    new THREE.MeshStandardMaterial({
      color: 0x1d222b,
      roughness: 0.56,
      metalness: 0.42,
      envMapIntensity: 0.38,
    }),
  );
  frontBezelPanel.position.set(0, pcCaseH / 2, pcCaseD / 2 + 0.003);
  pcTowerBodyGroup.add(frontBezelPanel);

  const powerLedDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.003, 12).rotateX(Math.PI / 2),
    cyanGlowMat,
  );
  powerLedDot.position.set(0, pcCaseH - 0.032, pcCaseD / 2 + 0.008);
  pcTowerBodyGroup.add(powerLedDot);

  pcTowerBodyGroup.traverse((child) => {
    child.userData.inspectPropId = 'pc-tower';
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });
  inspectableProps.push({
    propId: 'pc-tower',
    title: 'Custom Studio PC Tower',
    category: 'WORKSTATION HARDWARE · CUSTOM RIG',
    subtitle: 'Self-Built Rig Running Unity, Unreal, Blender, Maya, ZBrush & Adobe CC',
    object: pcTowerBodyGroup,
  });

  // 1. STANDALONE GRAPHICS CARD (GPU) RESTING HORIZONTALLY ON TOP OF THE PC TOWER
  const standaloneGpu = buildStandaloneGpuOnTower(pcCaseH);
  pcMaintenanceGroup.add(standaloneGpu.group);
  inspectableProps.push(standaloneGpu.inspectableProp);

  // 2. Primary Magnetic Screwdriver resting cleanly beside the GPU on top of the PC Case
  const topScrewdriver = new THREE.Group();
  topScrewdriver.name = 'PcCaseTopScrewdriver';
  topScrewdriver.position.set(-0.068, pcCaseH + 0.012, 0.055);
  topScrewdriver.rotation.y = 0.24;

  const sdHandleMat = new THREE.MeshStandardMaterial({
    color: 0xc57d59,
    roughness: 0.42,
    metalness: 0.1,
  });
  const sdGripMat = new THREE.MeshStandardMaterial({
    color: 0x1e232a,
    roughness: 0.75,
  });

  const sdHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.011, 0.085, 12),
    sdHandleMat,
  );
  sdHandle.rotation.x = Math.PI / 2;
  const sdGripRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0125, 0.0125, 0.028, 12),
    sdGripMat,
  );
  sdGripRing.rotation.x = Math.PI / 2;
  sdGripRing.position.z = 0.015;

  const sdShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0028, 0.0028, 0.09, 10),
    chromeSteelMat,
  );
  sdShaft.rotation.x = Math.PI / 2;
  sdShaft.position.z = 0.085;

  topScrewdriver.add(sdHandle, sdGripRing, sdShaft);
  topScrewdriver.traverse((child) => {
    child.userData.inspectPropId = 'pc-screwdriver';
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });
  pcMaintenanceGroup.add(topScrewdriver);

  inspectableProps.push({
    propId: 'pc-screwdriver',
    title: 'Screwdriver',
    category: 'WORKSTATION HARDWARE · PC TOWER',
    subtitle: 'Hands-On PC Maintenance & Hardware Troubleshooting ("I Fix My Own PC")',
    object: topScrewdriver,
  });

  // 3. Precision Tool Mat tucked neatly beside the open side of the PC case
  const toolMatGroup = new THREE.Group();
  toolMatGroup.name = 'PcPrecisionToolMat';
  toolMatGroup.position.set(-0.22, 0.003, 0.04);
  toolMatGroup.rotation.y = 0.12;

  const toolMat = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.005, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x232933, roughness: 0.85 }),
  );
  toolMatGroup.add(toolMat);

  const screwTray = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.008, 0.048),
    new THREE.MeshStandardMaterial({
      color: 0x38414f,
      roughness: 0.4,
      metalness: 0.5,
    }),
  );
  screwTray.position.set(-0.05, 0.006, -0.032);
  toolMatGroup.add(screwTray);

  const precisionColors = [0xe7b77e, 0x3ce8db, 0xc57d59];
  for (let p = 0; p < 3; p++) {
    const pDriver = new THREE.Group();
    pDriver.position.set(0.018 + p * 0.022, 0.007, 0.01);
    const pHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.0045, 0.05, 10),
      new THREE.MeshStandardMaterial({
        color: precisionColors[p],
        roughness: 0.4,
      }),
    );
    pHandle.rotation.x = Math.PI / 2;
    const pShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0016, 0.0016, 0.046, 8),
      chromeSteelMat,
    );
    pShaft.rotation.x = Math.PI / 2;
    pShaft.position.z = 0.046;
    pDriver.add(pHandle, pShaft);
    toolMatGroup.add(pDriver);
  }

  toolMatGroup.traverse((child) => {
    child.userData.inspectPropId = 'pc-tool-mat';
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });
  pcMaintenanceGroup.add(toolMatGroup);

  inspectableProps.push({
    propId: 'pc-tool-mat',
    title: 'Tool Mat',
    category: 'WORKSTATION HARDWARE · PC TOWER',
    subtitle: 'Repair Kit for Workstation Upkeep & Custom Electronics Prototypes',
    object: toolMatGroup,
  });

  deskGroup.add(pcMaintenanceGroup);
  furnitureGroup.add(deskGroup);

  // ============================================================================
  // 3. ORGANIC MID-CENTURY WAVY TUFTED AREA RUG (Aligned cleanly to L-desk floor bay)
  // ============================================================================
  const rugTex = createRugTexture(maxAnisotropy);
  const rugMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: rugTex,
    roughness: 0.92,
    metalness: 0.0,
  });
  const rugMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.014, 1.28),
    rugMat,
  );
  rugMesh.name = 'StudioAreaRug';
  rugMesh.position.set(0.04, 0.007, 0.20);
  rugMesh.rotation.y = 0;
  rugMesh.receiveShadow = true;
  furnitureGroup.add(rugMesh);

  // ============================================================================
  // 4. ERGONOMIC STUDIO TASK CHAIR (Positioned cleanly in the open front-right
  //    rug pocket so ZERO overview sightlines to any station or cabinet are blocked)
  // ============================================================================
  const chairGroup = new THREE.Group();
  chairGroup.name = 'ErgonomicChair';
  chairGroup.position.set(0.36, 0.014, 0.28);
  chairGroup.rotation.y = Math.PI * 0.78;

  chairGroup.add(createContactShadowMesh(0.74, 0.74, 0.46));

  const chairFabricMat = new THREE.MeshStandardMaterial({
    color: 0x2c3037,
    roughness: 0.74,
    metalness: 0.06,
  });

  const chairMeshMat = new THREE.MeshStandardMaterial({
    color: 0x1e2228,
    roughness: 0.66,
    metalness: 0.10,
  });

  const chairFrameMat = new THREE.MeshStandardMaterial({
    color: 0x3b414b,
    roughness: 0.44,
    metalness: 0.34,
  });

  const chairAccentChromeMat = new THREE.MeshStandardMaterial({
    color: 0xc8cfd8,
    roughness: 0.24,
    metalness: 0.88,
  });

  // Central hub collar + 5-star tapered cast-aluminum base with hooded twin-wheel casters
  const baseHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.048, 0.048, 18),
    darkMetalMat,
  );
  baseHub.position.y = 0.072;
  chairGroup.add(baseHub);

  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5;
    const legArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.022, 0.030),
      chairFrameMat,
    );
    legArm.position.set(Math.cos(angle) * 0.135, 0.064, Math.sin(angle) * 0.135);
    legArm.rotation.y = -angle;
    legArm.rotation.z = -0.08;
    legArm.castShadow = true;
    chairGroup.add(legArm);

    const casterStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.026, 10),
      chairAccentChromeMat,
    );
    casterStem.position.set(Math.cos(angle) * 0.248, 0.042, Math.sin(angle) * 0.248);
    chairGroup.add(casterStem);

    const casterHood = new THREE.Mesh(
      new THREE.BoxGeometry(0.034, 0.024, 0.036),
      darkMetalMat,
    );
    casterHood.position.set(Math.cos(angle) * 0.248, 0.030, Math.sin(angle) * 0.248);
    casterHood.rotation.y = -angle;
    chairGroup.add(casterHood);

    for (const sideOff of [-0.011, 0.011]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.008, 14),
        darkMetalMat,
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.rotation.y = -angle;
      wheel.position.set(
        Math.cos(angle) * 0.248 - Math.sin(angle) * sideOff,
        0.022,
        Math.sin(angle) * 0.248 + Math.cos(angle) * sideOff,
      );
      chairGroup.add(wheel);
    }
  }

  // Telescoping gas-lift cylinder with chrome upper piston & under-seat tilt mechanism
  const gasLiftLower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.029, 0.21, 16),
    darkMetalMat,
  );
  gasLiftLower.position.y = 0.185;
  const gasLiftUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.017, 0.017, 0.14, 14),
    chairAccentChromeMat,
  );
  gasLiftUpper.position.y = 0.32;
  const tiltBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.044, 0.20),
    darkMetalMat,
  );
  tiltBox.position.set(0, 0.382, -0.01);
  chairGroup.add(gasLiftLower, gasLiftUpper, tiltBox);

  // Sculpted beveled seat shell + waterfall-front seat cushion
  const seatShell = new THREE.Mesh(
    new THREE.BoxGeometry(0.455, 0.022, 0.435),
    chairFrameMat,
  );
  seatShell.position.set(0, 0.408, 0.015);
  seatShell.castShadow = true;

  const seatCushionShape = new THREE.Shape();
  const sw = 0.225;
  const sd = 0.215;
  const sr = 0.042;
  seatCushionShape.moveTo(-sw + sr, -sd);
  seatCushionShape.lineTo(sw - sr, -sd);
  seatCushionShape.quadraticCurveTo(sw, -sd, sw, -sd + sr);
  seatCushionShape.lineTo(sw, sd - sr);
  seatCushionShape.quadraticCurveTo(sw, sd, sw - sr, sd);
  seatCushionShape.lineTo(-sw + sr, sd);
  seatCushionShape.quadraticCurveTo(-sw, sd, -sw, sd - sr);
  seatCushionShape.lineTo(-sw, -sd + sr);
  seatCushionShape.quadraticCurveTo(-sw, -sd, -sw + sr, -sd);

  const seatCushionGeo = new THREE.ExtrudeGeometry(seatCushionShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 12,
  });
  seatCushionGeo.rotateX(Math.PI / 2);
  const seatCushion = new THREE.Mesh(seatCushionGeo, chairFabricMat);
  seatCushion.position.set(0, 0.456, 0.018);
  seatCushion.castShadow = true;
  seatCushion.receiveShadow = true;
  chairGroup.add(seatShell, seatCushion);

  // Curved Y-spine bracket connecting tilt mechanism to the breathable mesh backrest
  const spineLower = new THREE.Mesh(
    new THREE.BoxGeometry(0.064, 0.032, 0.16),
    chairFrameMat,
  );
  spineLower.position.set(0, 0.392, -0.155);
  const spinePost = new THREE.Mesh(
    new THREE.BoxGeometry(0.050, 0.38, 0.028),
    chairFrameMat,
  );
  spinePost.position.set(0, 0.585, -0.224);
  spinePost.rotation.x = -0.07;
  chairGroup.add(spineLower, spinePost);

  // Crisp single-frame breathable mesh backrest with integrated contoured lumbar support & headrest
  const backrestGroup = new THREE.Group();
  backrestGroup.position.set(0, 0.745, -0.205);
  backrestGroup.rotation.x = -0.07;

  const backMeshPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.396, 0.464, 0.014),
    chairMeshMat,
  );
  backMeshPanel.castShadow = true;
  backrestGroup.add(backMeshPanel);

  // Flush butt-jointed perimeter frame (zero corner overlap)
  const backFrameT = 0.026;
  const backFrameD = 0.028;
  const topBackRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.448, backFrameT, backFrameD),
    chairFrameMat,
  );
  topBackRail.position.y = 0.245;
  const botBackRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.448, backFrameT, backFrameD),
    chairFrameMat,
  );
  botBackRail.position.y = -0.245;
  const leftBackRail = new THREE.Mesh(
    new THREE.BoxGeometry(backFrameT, 0.464, backFrameD),
    chairFrameMat,
  );
  leftBackRail.position.x = -0.211;
  const rightBackRail = new THREE.Mesh(
    new THREE.BoxGeometry(backFrameT, 0.464, backFrameD),
    chairFrameMat,
  );
  rightBackRail.position.x = 0.211;
  const lumbarBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.396, 0.044, 0.026),
    chairFrameMat,
  );
  lumbarBar.position.set(0, -0.105, -0.008);

  // Slim architectural headrest cushion mounted cleanly above top rail
  const headStem = new THREE.Mesh(
    new THREE.BoxGeometry(0.048, 0.052, 0.016),
    chairFrameMat,
  );
  headStem.position.set(0, 0.284, -0.006);
  const headrestPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.074, 0.036),
    chairFabricMat,
  );
  headrestPad.position.set(0, 0.334, 0.004);
  headrestPad.castShadow = true;

  backrestGroup.add(
    topBackRail,
    botBackRail,
    leftBackRail,
    rightBackRail,
    lumbarBar,
    headStem,
    headrestPad,
  );
  chairGroup.add(backrestGroup);

  // Sculpted cantilevered T-armrests with flush soft-touch urethane pads
  for (const side of [-1, 1]) {
    const armOutrigger = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.020, 0.028),
      chairFrameMat,
    );
    armOutrigger.position.set(side * 0.232, 0.408, -0.01);
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.024, 0.195, 0.028),
      chairFrameMat,
    );
    post.position.set(side * 0.256, 0.506, -0.01);
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(0.074, 0.022, 0.225),
      chairFabricMat,
    );
    pad.position.set(side * 0.256, 0.614, 0.012);
    pad.castShadow = true;
    chairGroup.add(armOutrigger, post, pad);
  }

  chairGroup.traverse((child) => {
    child.userData.inspectPropId = 'ergonomic-chair';
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });
  furnitureGroup.add(chairGroup);
  inspectableProps.push({
    propId: 'ergonomic-chair',
    title: 'Ergonomic Studio Chair',
    category: 'WORKSPACE · STUDIO SEATING',
    subtitle: 'Multidisciplinary Pivot Across Painting, Concept Art, Game Dev & Audio',
    object: chairGroup,
  });

  // ============================================================================
  // 5. WARM GLOWING AMBER GLASS CYLINDER LAMP IN L-DESK CORNER
  // ============================================================================
  const createWarmAmberCornerLamp = (x: number, y: number, z: number) => {
    const lamp = new THREE.Group();
    lamp.name = 'WarmAmberGlassLamp';
    lamp.position.set(x, y, z);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.06, 0.022, 20),
      darkWalnutMat,
    );
    base.position.y = 0.011;

    // Inner bright warm filament core
    const innerBulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.028, 0.11, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe6a3 }),
    );
    innerBulb.position.y = 0.075;

    // Outer warm amber glass cylinder shade
    const glassShadeMat = new THREE.MeshStandardMaterial({
      color: 0xffb84d,
      emissive: 0xff9d2e,
      emissiveIntensity: 1.85,
      roughness: 0.18,
      metalness: 0.05,
      transparent: true,
      opacity: 0.92,
    });
    const glassShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.054, 0.056, 0.15, 22),
      glassShadeMat,
    );
    glassShade.position.y = 0.088;

    lamp.add(
      createContactShadowMesh(0.18, 0.18, 0.42),
      base,
      innerBulb,
      glassShade,
    );
    return { lamp, glassShadeMat };
  };

  // Single warm amber studio lamp tucked cleanly in the back-left L-desk corner bridging Painting & Monitor
  const leftCornerAmberLamp = createWarmAmberCornerLamp(-1.44, deskTopY, -1.24);
  furnitureGroup.add(leftCornerAmberLamp.lamp);
  const leftCornerLampShadeMat = leftCornerAmberLamp.glassShadeMat;

  // Botanical Pull-Chain Night-Mode Lamp tucked cleanly on the right side behind the MIDI Piano Keyboard
  const nightModeLamp = buildNightModeLamp(1.26, deskTopY, -1.18);
  furnitureGroup.add(nightModeLamp.group);
  inspectableProps.push(nightModeLamp.inspectableProp);

  // Corner Sketchbook Stack & Studio Headphone Stand utilizing left & right desk zones
  const cornerSketchGroup = new THREE.Group();
  cornerSketchGroup.name = 'CornerSketchbookStack';
  cornerSketchGroup.position.set(-1.44, deskTopY, -0.96);
  cornerSketchGroup.rotation.y = 0.28;
  const bookCoverMat1 = new THREE.MeshStandardMaterial({
    color: 0x626b52,
    roughness: 0.62,
  });
  const bookCoverMat2 = new THREE.MeshStandardMaterial({
    color: 0x8b674a,
    roughness: 0.58,
  });
  const sketch1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.024, 0.28),
    bookCoverMat1,
  );
  sketch1.position.y = 0.012;
  sketch1.castShadow = true;
  const sketch2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.02, 0.24),
    bookCoverMat2,
  );
  sketch2.position.set(0.01, 0.034, -0.01);
  sketch2.rotation.y = -0.14;
  sketch2.castShadow = true;
  cornerSketchGroup.add(sketch1, sketch2);
  cornerSketchGroup.traverse((child) => {
    child.userData.inspectPropId = 'corner-sketchbooks';
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });
  furnitureGroup.add(cornerSketchGroup);
  inspectableProps.push({
    propId: 'corner-sketchbooks',
    title: 'Studio Sketchbooks',
    category: 'VISUAL DEVELOPMENT · SKETCHBOOKS',
    subtitle: 'Gesture Drawings, Character Silhouettes, Thumbnails & Early UI Ideas',
    object: cornerSketchGroup,
  });

  // Walnut Studio Headphone Stand centered cleanly behind the MIDI Piano Keyboard
  const hpStandGroup = new THREE.Group();
  hpStandGroup.name = 'StudioHeadphoneStand';
  hpStandGroup.position.set(0.88, deskTopY, -1.16);
  hpStandGroup.rotation.y = 0;
  const hpBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.06, 0.014, 18),
    darkWalnutMat,
  );
  hpBase.position.y = 0.007;
  const hpStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.01, 0.22, 12),
    darkMetalMat,
  );
  hpStem.position.y = 0.12;
  const hpBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.009, 10, 20, Math.PI),
    darkMetalMat,
  );
  hpBand.position.y = 0.165;
  const earCupMat = new THREE.MeshStandardMaterial({
    color: 0x292b28,
    roughness: 0.45,
    metalness: 0.2,
  });
  for (const side of [-1, 1]) {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.026, 16).rotateZ(Math.PI / 2),
      earCupMat,
    );
    cup.position.set(side * 0.062, 0.145, 0);
    cup.castShadow = true;
    hpStandGroup.add(cup);
  }
  hpStandGroup.add(hpBase, hpStem, hpBand);
  hpStandGroup.traverse((child) => {
    child.userData.inspectPropId = 'studio-headphones';
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });
  furnitureGroup.add(hpStandGroup);
  inspectableProps.push({
    propId: 'studio-headphones',
    title: 'Studio Headphones',
    category: 'AUDIO MONITORING · DESK GEAR',
    subtitle: 'Monitoring Game SFX, MIDI Sketches & Showreel Edits in Focus',
    object: hpStandGroup,
  });

  // ============================================================================
  // 6. LUSH LAYERED STUDIO PLANTS (Matching Reference Foliage Placement)
  // ============================================================================
  const createLeafBladeGeo = () => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.028, 0.018, 0.056, -0.006, 0.048, -0.052);
    shape.bezierCurveTo(0.038, -0.088, 0.016, -0.115, 0, -0.132);
    shape.bezierCurveTo(-0.016, -0.115, -0.038, -0.088, -0.048, -0.052);
    shape.bezierCurveTo(-0.056, -0.006, -0.028, 0.018, 0, 0);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.0022,
      bevelEnabled: false,
      curveSegments: 10,
    });
    // Sculpt natural 3D arch & slight cup into the leaf blade before rotating
    const pos = geo.attributes.position;
    for (let idx = 0; idx < pos.count; idx++) {
      const vx = pos.getX(idx);
      const vy = pos.getY(idx);
      const vz = pos.getZ(idx);
      const normLen = Math.min(1, Math.abs(vy) / 0.132);
      const archDrop = Math.sin(normLen * Math.PI) * 0.012 - normLen * normLen * 0.016;
      const sideCup = (vx * vx) * 1.8;
      pos.setZ(idx, vz + archDrop + sideCup);
    }
    geo.computeVertexNormals();
    geo.rotateX(Math.PI / 2);
    return geo;
  };

  const leafBladeGeo = createLeafBladeGeo();
  const leafPalette = [0x6ea838, 0x84bd42, 0x98cc52, 0x568d2a];
  const leafMats = leafPalette.map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.66,
        metalness: 0.0,
        envMapIntensity: 0.24,
      }),
  );

  const createLushStudioPlant = (
    x: number,
    y: number,
    z: number,
    scale = 1,
    stemCount = 11,
    withTrailingVine = false,
  ) => {
    const plant = new THREE.Group();
    plant.name = 'LushStudioPlant';
    plant.position.set(x, y, z);
    plant.scale.setScalar(scale);

    const potMat = new THREE.MeshStandardMaterial({
      color: 0xf4f1ea,
      roughness: 0.72,
      metalness: 0.02,
      envMapIntensity: 0.24,
    });
    // Separate pot top cap (y = 0.123) from soil cylinder (y = 0.125..0.133) and bottom cap (y = 0.003) to prevent Z-fighting
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.071, 0.056, 0.12, 20),
      potMat,
    );
    pot.position.y = 0.063;
    pot.castShadow = true;
    pot.receiveShadow = true;

    const potRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.070, 0.0055, 10, 22),
      potMat,
    );
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.126;

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.064, 0.008, 16),
      darkWalnutMat,
    );
    soil.position.y = 0.129;

    plant.add(
      createContactShadowMesh(0.22, 0.22, 0.42),
      pot,
      potRim,
      soil,
    );

    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x456b2e,
      roughness: 0.58,
    });

    for (let i = 0; i < stemCount; i++) {
      const ring = i < 4 ? 0 : 1;
      const azimuth =
        (i * Math.PI * 2) / stemCount + (i % 2) * 0.22 + ring * 0.3;
      const reach = ring === 0 ? 0.032 : 0.058 + (i % 3) * 0.018;
      const height = ring === 0 ? 0.23 + (i % 2) * 0.03 : 0.17 + (i % 3) * 0.032;

      const tipX = Math.cos(azimuth) * reach;
      const tipZ = Math.sin(azimuth) * reach;

      const stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.13, 0),
        new THREE.Vector3(tipX * 0.55, (0.13 + height) * 0.55, tipZ * 0.55),
        new THREE.Vector3(tipX, height, tipZ),
      ]);
      const stemMesh = new THREE.Mesh(
        new THREE.TubeGeometry(stemCurve, 8, 0.0032, 6, false),
        stemMat,
      );
      stemMesh.castShadow = true;
      plant.add(stemMesh);

      const leaf = new THREE.Mesh(leafBladeGeo, leafMats[i % leafMats.length]);
      leaf.position.set(tipX, height, tipZ);
      leaf.rotation.y = -azimuth - Math.PI / 2;
      leaf.rotation.x = ring === 0 ? 0.16 : 0.34 + (i % 3) * 0.12;
      leaf.rotation.z = ((i % 2) - 0.5) * 0.14;
      leaf.scale.setScalar(0.76 + (i % 3) * 0.12);
      leaf.castShadow = true;
      plant.add(leaf);
    }

    if (withTrailingVine) {
      // Sinuous cascading vine routed cleanly over the front-left edge of the desk (Z = 0.88 -> local z >= 0.145)
      const vineCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.018, 0.132, 0.056),
        new THREE.Vector3(-0.034, 0.058, 0.152),
        new THREE.Vector3(-0.016, -0.09, 0.168),
        new THREE.Vector3(-0.044, -0.25, 0.158),
        new THREE.Vector3(-0.022, -0.42, 0.164),
      ]);
      const vineTube = new THREE.Mesh(
        new THREE.TubeGeometry(vineCurve, 16, 0.0028, 6, false),
        stemMat,
      );
      vineTube.castShadow = true;
      plant.add(vineTube);

      for (let v = 0; v < 10; v++) {
        const t = (v + 0.4) / 10;
        const pt = vineCurve.getPoint(t);
        const spiralAng = v * 2.15 + 0.5;
        const vLeaf = new THREE.Mesh(
          leafBladeGeo,
          leafMats[(v + 1) % leafMats.length],
        );
        vLeaf.position.set(
          pt.x + Math.cos(spiralAng) * 0.016,
          pt.y,
          Math.max(pt.z + Math.sin(spiralAng) * 0.01 + 0.012, 0.156),
        );
        vLeaf.rotation.set(
          0.36 + Math.sin(v * 1.4) * 0.18,
          Math.cos(spiralAng) * 0.65,
          Math.sin(spiralAng) * 0.28,
        );
        vLeaf.scale.setScalar(0.66 - t * 0.20);
        vLeaf.castShadow = true;
        plant.add(vLeaf);
      }
    }

    return plant;
  };

  // 1. Front-left desk plant positioned near the front-left edge so its vine drapes cleanly outside the desk
  furnitureGroup.add(
    createLushStudioPlant(-1.44, deskTopY, 0.78, 0.80, 12, true),
  );
  // 2. Plant tucked in the back-left corner beside the warm amber lamp & studio monitor
  furnitureGroup.add(
    createLushStudioPlant(-1.14, deskTopY, -1.04, 0.62, 11, false),
  );
  // 3. Floor plant framing the front-right outer edge cleanly beside the under-desk PC Tower & NAS
  furnitureGroup.add(
    createLushStudioPlant(1.08, 0.0, -0.34, 0.86, 13, false),
  );

  return {
    furnitureGroup,
    drawerSystem,
    inspectableProps,
    nightModeLamp,
    leftCornerLampShadeMat,
  };
}
