import * as THREE from 'three';
import {
  createContactShadowMesh,
  createMountainPaintingTexture,
} from '../utils/materials';

export function buildPaintingStation(maxAnisotropy = 4): {
  group: THREE.Group;
  updateStationAnimation: (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
} {
  const group = new THREE.Group();
  group.name = 'PaintingStation';

  group.add(createContactShadowMesh(0.58, 0.56, 0.45));

  const beechWoodMat = new THREE.MeshStandardMaterial({
    color: 0xc89a68,
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.26,
  });

  const brassHardwareMat = new THREE.MeshStandardMaterial({
    color: 0xd8a858,
    roughness: 0.26,
    metalness: 0.86,
  });

  // ============================================================================
  // 1. WOODEN TABLETOP EASEL & TILTED LANDSCAPE CANVAS (Facing studio camera)
  // ============================================================================
  const easelAssembly = new THREE.Group();
  easelAssembly.position.set(0, 0, -0.04);

  const leftBaseRail = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.018, 0.27),
    beechWoodMat,
  );
  leftBaseRail.position.set(-0.115, 0.009, 0);
  const rightBaseRail = leftBaseRail.clone();
  rightBaseRail.position.x = 0.115;
  const frontCrossBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.254, 0.018, 0.024),
    beechWoodMat,
  );
  frontCrossBar.position.set(0, 0.009, 0.105);
  easelAssembly.add(leftBaseRail, rightBaseRail, frontCrossBar);

  const mastGroup = new THREE.Group();
  mastGroup.position.set(0, 0.018, 0.055);
  mastGroup.rotation.x = -0.2;

  const centerSpine = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 0.45, 0.02),
    beechWoodMat,
  );
  centerSpine.position.set(0, 0.225, 0);
  mastGroup.add(centerSpine);

  const canvasTray = new THREE.Mesh(
    new THREE.BoxGeometry(0.37, 0.022, 0.055),
    beechWoodMat,
  );
  canvasTray.position.set(0, 0.065, 0.025);
  canvasTray.castShadow = true;
  mastGroup.add(canvasTray);

  const topClamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.024, 0.048),
    beechWoodMat,
  );
  topClamp.position.set(0, 0.388, 0.02);
  const thumbScrew = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.01, 0.024, 10),
    brassHardwareMat,
  );
  thumbScrew.position.set(0, 0.408, 0.025);
  mastGroup.add(topClamp, thumbScrew);

  const canvasTex = createMountainPaintingTexture(maxAnisotropy);
  const canvasLinenMat = new THREE.MeshStandardMaterial({
    color: 0xf6f0e4,
    roughness: 0.72,
    metalness: 0.0,
  });
  const canvasArtMat = new THREE.MeshStandardMaterial({
    color: 0xdcdcdc,
    map: canvasTex,
    emissive: 0xffffff,
    emissiveMap: canvasTex,
    emissiveIntensity: 0.08,
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.12,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const canvasBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.30, 0.024),
    canvasLinenMat,
  );
  canvasBlock.position.set(0, 0.225, 0.025);
  canvasBlock.castShadow = true;
  canvasBlock.receiveShadow = false;
  mastGroup.add(canvasBlock);

  const canvasFrontArt = new THREE.Mesh(
    new THREE.PlaneGeometry(0.324, 0.284),
    canvasArtMat,
  );
  canvasFrontArt.position.set(0, 0.225, 0.040);
  canvasFrontArt.receiveShadow = false;
  mastGroup.add(canvasFrontArt);

  // Resting paintbrush on easel ledge
  const restingBrush = new THREE.Group();
  restingBrush.position.set(0.04, 0.082, 0.046);
  restingBrush.rotation.z = Math.PI / 2 - 0.05;
  const handleMat = new THREE.MeshStandardMaterial({
    color: 0x945034,
    roughness: 0.38,
  });
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.006, 0.16, 8),
    handleMat,
  );
  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0045, 0.0045, 0.018, 8),
    brassHardwareMat,
  );
  ferrule.position.y = 0.088;
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.005, 0.022, 8),
    new THREE.MeshStandardMaterial({ color: 0xe89b5a, roughness: 0.6 }),
  );
  tip.position.y = 0.106;
  restingBrush.add(handle, ferrule, tip);
  mastGroup.add(restingBrush);

  easelAssembly.add(mastGroup);

  const backStrut = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.35, 0.018),
    beechWoodMat,
  );
  backStrut.position.set(0, 0.165, -0.055);
  backStrut.rotation.x = 0.36;
  easelAssembly.add(backStrut);

  easelAssembly.traverse((child) => {
    child.userData.inspectPropId = 'painting-easel';
  });
  group.add(easelAssembly);

  // ============================================================================
  // 2. WOODEN OVAL PALETTE WITH COLOUR SPOTS (Packed closely in front of easel)
  // ============================================================================
  const paletteGroup = new THREE.Group();
  paletteGroup.position.set(0.08, 0.008, 0.18);
  paletteGroup.rotation.y = 0.42;

  const paletteBoard = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.01, 24),
    new THREE.MeshStandardMaterial({
      color: 0xeee2cc,
      roughness: 0.72,
      metalness: 0.0,
      envMapIntensity: 0.22,
    }),
  );
  paletteBoard.scale.set(1.22, 1, 0.92);
  paletteBoard.receiveShadow = true;
  paletteGroup.add(paletteBoard);

  const thumbHole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.012, 12),
    new THREE.MeshStandardMaterial({ color: 0x3b2212, roughness: 0.8 }),
  );
  thumbHole.position.set(0.082, 0.001, 0.028);
  paletteGroup.add(thumbHole);

  const paintSpotColors = [
    0xd96b38,
    0xf4b860,
    0xf4d03f,
    0x5d8a46,
    0x3b7dd8,
    0x45d6c6,
    0xf6f0e4,
  ];

  paintSpotColors.forEach((hex, idx) => {
    const angle = -Math.PI * 0.85 + idx * 0.38;
    const dab = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 10, 8),
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.56,
        metalness: 0.0,
        envMapIntensity: 0.24,
      }),
    );
    dab.scale.set(1.1, 0.38, 1.0);
    dab.position.set(Math.cos(angle) * 0.09, 0.007, Math.sin(angle) * 0.066);
    paletteGroup.add(dab);
  });

  paletteGroup.traverse((child) => {
    child.userData.inspectPropId = 'painting-palette';
  });
  group.add(paletteGroup);

  // ============================================================================
  // 3. METALLIC / CERAMIC CUP WITH MULTIPLE UPRIGHT PAINTBRUSHES + SMALL SOLVENT POT
  // ============================================================================
  const cupGroup = new THREE.Group();
  cupGroup.position.set(-0.18, 0, 0.14);

  const brushCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.039, 0.105, 18),
    new THREE.MeshStandardMaterial({
      color: 0x10767e,
      roughness: 0.58,
      metalness: 0.04,
      envMapIntensity: 0.28,
    }),
  );
  brushCup.position.y = 0.0525;
  brushCup.castShadow = true;
  cupGroup.add(brushCup);

  const bristleColors = [
    0xd96b38,
    0x3b7dd8,
    0xf4b860,
    0x5d8a46,
    0x2c2523,
    0xe67e22,
    0xf4eee1,
  ];
  let animatedHolderBrush: THREE.Group | null = null;
  let animatedBrushRestPos = new THREE.Vector3();
  let animatedBrushRestRot = new THREE.Euler();

  for (let b = 0; b < 7; b++) {
    const bAngle = (b * Math.PI * 2) / 7;
    const bBrush = new THREE.Group();
    if (b === 0) {
      bBrush.name = 'AnimatedPaintingBrush';
    }
    bBrush.position.set(
      Math.cos(bAngle) * 0.018,
      0.09,
      Math.sin(bAngle) * 0.018,
    );
    bBrush.rotation.z = Math.cos(bAngle) * 0.18;
    bBrush.rotation.x = Math.sin(bAngle) * 0.18;

    const bStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0038, 0.005, 0.145, 8),
      handleMat,
    );
    bStem.position.y = 0.042;
    const bFerrule = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0042, 0.0042, 0.014, 8),
      brassHardwareMat,
    );
    bFerrule.position.y = 0.108;
    const bTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.0055, 0.024, 8),
      new THREE.MeshStandardMaterial({
        color: bristleColors[b],
        roughness: 0.5,
      }),
    );
    bTip.position.y = 0.124;
    bBrush.add(bStem, bFerrule, bTip);
    cupGroup.add(bBrush);

    if (b === 0) {
      animatedHolderBrush = bBrush;
      animatedBrushRestPos = bBrush.position.clone();
      animatedBrushRestRot = bBrush.rotation.clone();
    }
  }

  // Small brass-capped linseed oil jar right beside the brush cup
  const oilBottle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.022, 0.046, 14),
    new THREE.MeshStandardMaterial({
      color: 0xc89654,
      roughness: 0.44,
      metalness: 0.12,
      envMapIntensity: 0.34,
    }),
  );
  oilBottle.position.set(0.068, 0.023, -0.018);
  const oilCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.012, 12),
    brassHardwareMat,
  );
  oilCap.position.set(0.068, 0.05, -0.018);
  cupGroup.add(oilBottle, oilCap);

  cupGroup.traverse((child) => {
    child.userData.inspectPropId = 'painting-brushes';
  });
  group.add(cupGroup);

  // ============================================================================
  // 4. GLAZED PEACOCK-TEAL CERAMIC VESSEL / STUDIO CUP BESIDE EASEL (Matches Reference)
  // ============================================================================
  const candleJarGroup = new THREE.Group();
  candleJarGroup.position.set(0.11, 0, -0.22);
  const jarBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.042, 0.095, 18),
    new THREE.MeshStandardMaterial({
      color: 0x10767e,
      roughness: 0.58,
      metalness: 0.04,
      envMapIntensity: 0.28,
    }),
  );
  jarBody.position.y = 0.0475;
  jarBody.castShadow = true;
  const jarCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.04, 0.016, 18),
    brassHardwareMat,
  );
  jarCollar.position.y = 0.102;
  candleJarGroup.add(jarBody, jarCollar);
  group.add(candleJarGroup);

  // ============================================================================
  // 5. COMPACT SKETCHBOOK & MINIATURE PAINT TUBES ON DESK
  // ============================================================================
  const tubeColors = [0xd96b38, 0x3b7dd8, 0xf4b860];
  for (let t = 0; t < 3; t++) {
    const tube = new THREE.Group();
    tube.position.set(0.17 + t * 0.032, 0.011, -0.10 + (t % 2) * 0.026);
    tube.rotation.y = 0.35 + t * 0.28;

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.0075, 0.054, 10),
      new THREE.MeshStandardMaterial({
        color: 0xf4efe4,
        roughness: 0.38,
        metalness: 0.18,
      }),
    );
    body.rotation.x = Math.PI / 2;
    const labelBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0105, 0.0095, 0.02, 10),
      new THREE.MeshStandardMaterial({ color: tubeColors[t], roughness: 0.42 }),
    );
    labelBand.rotation.x = Math.PI / 2;
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0048, 0.0048, 0.009, 8),
      new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.5 }),
    );
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 0.031;
    tube.add(body, labelBand, cap);
    group.add(tube);
  }

  // ============================================================================
  // 6. LOOPING BRUSH-FROM-HOLDER PAINTING ANIMATION ACROSS THE CANVAS
  // ============================================================================
  let currentPaintBlend = 0;

  const updateStationAnimation = (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => {
    currentPaintBlend = THREE.MathUtils.damp(
      currentPaintBlend,
      activeTarget,
      7.5,
      Math.min(dt, 0.1),
    );
    if (!animatedHolderBrush) return;

    if (currentPaintBlend <= 0.001) {
      animatedHolderBrush.position.copy(animatedBrushRestPos);
      animatedHolderBrush.rotation.copy(animatedBrushRestRot);
      return;
    }

    // cupGroup sits at [-0.18, 0, 0.14]; canvas front face sits around station [0, 0.23, 0.01]
    // In cupGroup local space, the canvas center is at [+0.18, 0.24, -0.01] with easel backward tilt -0.2 rad.
    // The brush tip is at local +Y = 0.124 when upright; when tilted forward (rotation.x = -1.25 rad),
    // the bristle tip rubs directly across the front of the canvas in a figure-8 brushstroke loop!
    const strokeHorizontal = Math.sin(elapsedSec * 4.2) * 0.095;
    const strokeVertical = Math.sin(elapsedSec * 2.1) * 0.055;
    const targetLocalX = 0.18 + strokeHorizontal;
    const targetLocalY = 0.215 + strokeVertical;
    // Follow the easel's -0.2 rad backward slope so the brush tip rubs flush against the canvas
    const targetLocalZ = -0.015 - strokeVertical * 0.2 + Math.cos(elapsedSec * 8.4) * 0.004;

    const targetRotX = -1.22 + Math.sin(elapsedSec * 2.1) * 0.08;
    const targetRotY = Math.cos(elapsedSec * 4.2) * 0.28;
    const targetRotZ = -Math.cos(elapsedSec * 4.2) * 0.22;

    // Add a smooth arc lift as the brush travels from the holder cup to the canvas
    const liftArc = Math.sin(currentPaintBlend * Math.PI) * 0.065;

    animatedHolderBrush.position.set(
      THREE.MathUtils.lerp(animatedBrushRestPos.x, targetLocalX, currentPaintBlend),
      THREE.MathUtils.lerp(animatedBrushRestPos.y, targetLocalY, currentPaintBlend) + liftArc,
      THREE.MathUtils.lerp(animatedBrushRestPos.z, targetLocalZ, currentPaintBlend),
    );
    animatedHolderBrush.rotation.set(
      THREE.MathUtils.lerp(animatedBrushRestRot.x, targetRotX, currentPaintBlend),
      THREE.MathUtils.lerp(animatedBrushRestRot.y, targetRotY, currentPaintBlend),
      THREE.MathUtils.lerp(animatedBrushRestRot.z, targetRotZ, currentPaintBlend),
    );
  };

  return { group, updateStationAnimation };
}
