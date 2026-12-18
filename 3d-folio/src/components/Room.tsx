import * as THREE from 'three';
import { ROOM_CONSTANTS } from '../config/hobbyStations';
import { designTokensHex } from '../theme/designTokens';
import {
  createBackWallTealArchTexture,
  createDeenLogoTexture,
  createLeftWallSunlightTexture,
  createWallIdentityPlaqueTexture,
  createWoodTexture,
} from '../utils/materials';
import { buildBehanceWallDisplay } from './BehanceWallDisplay';

/**
 * Creates a soft warm golden light-wash CanvasTexture for wall glow under the gallery lamp
 * and behind the L-desk / wall shelves.
 */
function createWarmLightWashTexture(
  width = 256,
  height = 256,
  topDown = true,
): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  if (topDown) {
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.08,
      8,
      width * 0.5,
      height * 0.35,
      width * 0.52,
    );
    grad.addColorStop(0, 'rgba(255, 182, 85, 0.72)');
    grad.addColorStop(0.42, 'rgba(255, 165, 68, 0.28)');
    grad.addColorStop(1, 'rgba(255, 150, 55, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, 'rgba(255, 172, 72, 0.52)');
    grad.addColorStop(0.55, 'rgba(255, 158, 58, 0.18)');
    grad.addColorStop(1, 'rgba(255, 145, 50, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildRoomGroup(maxAnisotropy = 4): THREE.Group {
  const roomGroup = new THREE.Group();
  roomGroup.name = 'StudioRoom';

  const { width, depth, wallHeight } = ROOM_CONSTANTS;
  const wallThickness = 0.16;

  // 1. Floor with warm walnut-sienna wood planks matching image_e4e30eb7.png (#844E30 / #7A4528 family)
  const floorTextures = createWoodTexture({
    baseHex: '#844E30',
    grainHex: '#462210',
    plankLines: true,
    repeatX: 2,
    repeatY: 2,
    maxAnisotropy,
  });

  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: floorTextures.map,
    bumpMap: floorTextures.bumpMap,
    bumpScale: 0.003,
    roughness: 0.70,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });

  const floorGeo = new THREE.BoxGeometry(width, wallThickness, depth);
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.name = 'StudioFloor';
  floorMesh.position.set(0, -wallThickness / 2, 0);
  floorMesh.receiveShadow = true;
  roomGroup.add(floorMesh);

  // Symmetrical warm walnut cutaway plinth centered strictly under the outer room footprint
  // Outer footprint: X in [-1.76, +1.60] (width = 3.36, centerX = -0.08), Z in [-1.56, +1.40] (depth = 2.96, centerZ = -0.08)
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x724228,
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });
  const plinthStep = 0.06;
  const plinthHeight = 0.09;
  const plinthBase = new THREE.Mesh(
    new THREE.BoxGeometry(
      width + wallThickness + plinthStep * 2,
      plinthHeight,
      depth + wallThickness + plinthStep * 2,
    ),
    plinthMat,
  );
  plinthBase.name = 'StudioPlinthBase';
  plinthBase.position.set(
    -wallThickness / 2,
    -wallThickness - plinthHeight / 2,
    -wallThickness / 2,
  );
  roomGroup.add(plinthBase);

  // 2. Two-Tone Architectural Interior Walls matching image_e4e30eb7.png:
  // - Left Wall: Smooth studio-lit warm alabaster (#EBE6DC)
  // - Back Wall: Rich Saturated Peacock-Teal (#0C8F9A -> #065B64) with curved upper-left alabaster arch
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xebe6dc,
    roughness: 0.86,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  const leftWallTex = createLeftWallSunlightTexture(maxAnisotropy);
  const leftWallInteriorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: leftWallTex ?? undefined,
    roughness: 0.86,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  const backWallTex = createBackWallTealArchTexture(maxAnisotropy);
  const backWallInteriorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: backWallTex ?? undefined,
    emissive: 0x094e5c,
    emissiveIntensity: 0,
    roughness: 0.85,
    metalness: 0.0,
    envMapIntensity: 0.24,
  });

  const tealWallSideMat = new THREE.MeshStandardMaterial({
    color: 0x076771,
    roughness: 0.84,
    metalness: 0.0,
    envMapIntensity: 0.24,
  });

  const wallCapMat = new THREE.MeshStandardMaterial({
    color: 0xf4f1ea,
    roughness: 0.80,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  const baseboardMat = new THREE.MeshStandardMaterial({
    color: 0xede9e0,
    roughness: 0.80,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  const tealBaseboardMat = new THREE.MeshStandardMaterial({
    color: 0xede9e0,
    roughness: 0.80,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  const darkCharcoalFrameMat = new THREE.MeshStandardMaterial({
    color: 0x1d1e1c,
    roughness: 0.62,
    metalness: 0.14,
    envMapIntensity: 0.28,
  });

  // Left Wall (along X = -width/2 = -2.0; face 0 is +X facing into the room)
  const leftWallGeo = new THREE.BoxGeometry(
    wallThickness,
    wallHeight + wallThickness,
    depth + wallThickness,
  );
  const leftWall = new THREE.Mesh(leftWallGeo, [
    leftWallInteriorMat,
    wallMat,
    wallMat,
    wallMat,
    wallMat,
    wallMat,
  ]);
  leftWall.name = 'LeftWall';
  leftWall.position.set(
    -width / 2 - wallThickness / 2,
    (wallHeight - wallThickness) / 2,
    -wallThickness / 2,
  );
  leftWall.receiveShadow = true;
  leftWall.castShadow = true;
  roomGroup.add(leftWall);

  // Back Wall (along Z = -depth/2 = -1.75; face 4 is +Z facing into the room)
  const backWallGeo = new THREE.BoxGeometry(
    width + wallThickness,
    wallHeight + wallThickness,
    wallThickness,
  );
  const backWall = new THREE.Mesh(backWallGeo, [
    tealWallSideMat,
    wallMat,
    tealWallSideMat,
    tealWallSideMat,
    backWallInteriorMat,
    tealWallSideMat,
  ]);
  backWall.name = 'BackWall';
  backWall.position.set(
    -wallThickness / 2,
    (wallHeight - wallThickness) / 2,
    -depth / 2 - wallThickness / 2,
  );
  backWall.receiveShadow = true;
  backWall.castShadow = true;
  roomGroup.add(backWall);

  // Precision butt-jointed architectural crown caps, cornice steps & baseboards (zero corner Z-fighting or protruding ends)
  const capH = 0.056;
  const capOuterOverhang = 0.016;
  const capInnerReveal = 0.020;
  const capDepth = wallThickness + capOuterOverhang + capInnerReveal;

  // Back wall cap spans full back wall X in [-1.776, +1.616], Z in [-1.576, -1.380]
  const backCapW = width + wallThickness + capOuterOverhang * 2;
  const backCap = new THREE.Mesh(
    new THREE.BoxGeometry(backCapW, capH, capDepth),
    wallCapMat,
  );
  backCap.name = 'BackWallCrownCap';
  backCap.position.set(
    -wallThickness / 2,
    wallHeight + capH / 2,
    -depth / 2 - wallThickness / 2 + (capInnerReveal - capOuterOverhang) / 2,
  );
  roomGroup.add(backCap);

  // Left wall cap butts strictly flush against backCap's front edge (Z = -1.380) to front-left end (Z = +1.416)
  const leftCapMinZ = -depth / 2 + capInnerReveal;
  const leftCapMaxZ = depth / 2 + capOuterOverhang;
  const leftCapLen = leftCapMaxZ - leftCapMinZ;
  const leftCap = new THREE.Mesh(
    new THREE.BoxGeometry(capDepth, capH, leftCapLen),
    wallCapMat,
  );
  leftCap.name = 'LeftWallCrownCap';
  leftCap.position.set(
    -width / 2 - wallThickness / 2 + (capInnerReveal - capOuterOverhang) / 2,
    wallHeight + capH / 2,
    (leftCapMinZ + leftCapMaxZ) / 2,
  );
  roomGroup.add(leftCap);

  // Interior stepped cornice molding: back runs full interior width, left butts flush against back cornice
  const corniceD = 0.030;
  const corniceH = 0.034;
  const backCorniceStep = new THREE.Mesh(
    new THREE.BoxGeometry(width, corniceH, corniceD),
    wallCapMat,
  );
  backCorniceStep.name = 'BackWallCornice';
  backCorniceStep.position.set(
    0,
    wallHeight - corniceH / 2,
    -depth / 2 + corniceD / 2,
  );
  roomGroup.add(backCorniceStep);

  const leftCorniceLen = depth - corniceD;
  const leftCorniceStep = new THREE.Mesh(
    new THREE.BoxGeometry(corniceD, corniceH, leftCorniceLen),
    wallCapMat,
  );
  leftCorniceStep.name = 'LeftWallCornice';
  leftCorniceStep.position.set(
    -width / 2 + corniceD / 2,
    wallHeight - corniceH / 2,
    corniceD / 2,
  );
  roomGroup.add(leftCorniceStep);

  // Interior baseboards: back runs full interior width, left butts flush against back baseboard
  const baseD = 0.024;
  const baseH = 0.095;
  const backBaseboard = new THREE.Mesh(
    new THREE.BoxGeometry(width, baseH, baseD),
    tealBaseboardMat,
  );
  backBaseboard.name = 'BackWallBaseboard';
  backBaseboard.position.set(0, baseH / 2, -depth / 2 + baseD / 2);
  roomGroup.add(backBaseboard);

  const leftBaseLen = depth - baseD;
  const leftBaseboard = new THREE.Mesh(
    new THREE.BoxGeometry(baseD, baseH, leftBaseLen),
    baseboardMat,
  );
  leftBaseboard.name = 'LeftWallBaseboard';
  leftBaseboard.position.set(-width / 2 + baseD / 2, baseH / 2, baseD / 2);
  roomGroup.add(leftBaseboard);

  // Subtle ambient wall-wash planes under the L-desk
  const underDeskWashTex = createWarmLightWashTexture(256, 256, false);
  const underDeskWashMat = new THREE.MeshBasicMaterial({
    map: underDeskWashTex,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  const leftUnderWash = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 0.72),
    underDeskWashMat,
  );
  leftUnderWash.name = 'LeftUnderDeskWallWash';
  leftUnderWash.rotation.y = Math.PI / 2;
  leftUnderWash.position.set(-width / 2 + 0.028, 0.38, 0.04);
  roomGroup.add(leftUnderWash);

  const backUnderWash = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 0.72),
    underDeskWashMat,
  );
  backUnderWash.name = 'BackUnderDeskWallWash';
  backUnderWash.position.set(0.0, 0.38, -depth / 2 + 0.028);
  roomGroup.add(backUnderWash);

  // ============================================================================
  // 3. LEFT WALL SWAPPED LAYOUT: FRONT-LEFT BEHANCE SHOWCASE + INNER-LEFT IDENTITY
  // - Front-left half of Left Wall (Z ≈ +0.76): Tall vertical cyan-backlit Behance Showcase
  //   digital display aligned cleanly above the front-left desk plant & contact envelope
  // - Inner-left half of Left Wall (Z ≈ -0.44): Circular Deen Portrait Logo stacked directly
  //   above bold "DINESH A" + Peacock-Teal "DESIGNER | ARTIST" ribbon above easel & iPad
  // ============================================================================
  const identityGroup = new THREE.Group();
  identityGroup.name = 'PersonalWallIdentity_DineshA';
  identityGroup.position.set(-width / 2 + 0.016, 1.68, -0.44);
  identityGroup.rotation.y = Math.PI / 2;

  // 3A. Top centered circular Deen portrait logo (0.64m x 0.64m)
  const logoSize = 0.64;

  // Night-Mode-Only warm golden backlit halo behind the circular portrait (strictly invisible in Day Mode)
  const createPortraitNightHaloTexture = (): THREE.Texture => {
    if (typeof document === 'undefined') return new THREE.Texture();
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(128, 128, 34, 128, 128, 126);
    grad.addColorStop(0.0, 'rgba(255, 224, 152, 0.92)');
    grad.addColorStop(0.42, 'rgba(255, 198, 108, 0.54)');
    grad.addColorStop(0.72, 'rgba(255, 174, 76, 0.16)');
    grad.addColorStop(1.0, 'rgba(255, 165, 68, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };
  const portraitNightHaloMat = new THREE.MeshBasicMaterial({
    map: createPortraitNightHaloTexture(),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const portraitNightHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 1.02),
    portraitNightHaloMat,
  );
  portraitNightHalo.name = 'PortraitNightHalo';
  portraitNightHalo.position.set(0, 0.28, 0.002);
  portraitNightHalo.visible = false;
  portraitNightHalo.userData.excludeFromSSAO = true;
  identityGroup.add(portraitNightHalo);

  const dayWallTint = new THREE.Color(0xffffff);
  const nightBackWallTurquoiseTint = new THREE.Color(0x8ce2ff);
  const nightLeftWallCoolTint = new THREE.Color(0xe8f3f8);
  const dayTealSideColor = new THREE.Color(0x076771);
  const nightTealSideColor = new THREE.Color(0x0a5d6c);

  roomGroup.userData.setNightBlend = (blend: number) => {
    const clamped = THREE.MathUtils.clamp(blend, 0, 1);
    portraitNightHaloMat.opacity = clamped * 0.88;
    portraitNightHalo.visible = clamped > 0.005;

    // Retain rich blue-leaning turquoise in Night Mode so warm yellow lamps never turn the wall green or navy
    backWallInteriorMat.color.lerpColors(
      dayWallTint,
      nightBackWallTurquoiseTint,
      clamped,
    );
    backWallInteriorMat.emissiveIntensity = clamped * 0.28;
    tealWallSideMat.color.lerpColors(
      dayTealSideColor,
      nightTealSideColor,
      clamped,
    );
    leftWallInteriorMat.color.lerpColors(
      dayWallTint,
      nightLeftWallCoolTint,
      clamped,
    );
  };

  const deenLogoTex = createDeenLogoTexture(maxAnisotropy);
  const logoArtPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(logoSize, logoSize),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: deenLogoTex,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  logoArtPlane.name = 'DeenWallLogoCard';
  logoArtPlane.position.set(0, 0.28, 0.008);
  logoArtPlane.castShadow = false;
  logoArtPlane.receiveShadow = false;
  logoArtPlane.userData.excludeFromSSAO = true;
  identityGroup.add(logoArtPlane);

  // 3B. Stacked directly below portrait: bold "DINESH A" & "DESIGNER | ARTIST" teal ribbon badge
  const namePlaqueTex = createWallIdentityPlaqueTexture(maxAnisotropy);
  const nameCardW = 1.04;
  const nameCardH = 0.52;

  const namePlaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(nameCardW, nameCardH),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: namePlaqueTex,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  namePlaqueFace.name = 'DineshAWallTypography';
  namePlaqueFace.position.set(0, -0.22, 0.009);
  namePlaqueFace.castShadow = false;
  namePlaqueFace.receiveShadow = false;
  namePlaqueFace.userData.excludeFromSSAO = true;

  identityGroup.add(namePlaqueFace);
  identityGroup.traverse((child) => {
    child.userData.inspectPropId = 'wall-identity';
    child.userData.propTitle = 'Dinesh A | Studio Identity';
    child.userData.propCategory = 'STUDIO IDENTITY · DINESH A';
    child.userData.propSubtitle =
      'Game Designer & Visual Artist. Click for full bio & resume';
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });
  roomGroup.add(identityGroup);

  // 3C. Front-left half of Left Wall: Backlit Vertical Behance Showcase Display
  const behanceDisplay = buildBehanceWallDisplay(maxAnisotropy);
  behanceDisplay.group.position.set(-width / 2 + 0.016, 1.72, 0.76);
  behanceDisplay.group.rotation.y = Math.PI / 2;
  roomGroup.add(behanceDisplay.group);
  roomGroup.userData.behanceController = behanceDisplay;

  // ============================================================================
  // 4B. BACK-RIGHT WALL BAY (ABOVE MIDI PIANO)
  // Dedicated architectural bay reserved for the Software & Creative Tools
  // Display Board mounted by App.tsx (`SoftwareToolsDisplayBoard`).
  // ============================================================================


  // ============================================================================
  // 5. UPPER-LEFT RACK POTTED CASCADING POTHOS / PHILODENDRON HANGING PLANT
  // Seated cleanly on top of the left hobby rack bay (X = -1.38, Y = 2.12, Z = -1.17) with organic 3D trailing vines
  // ============================================================================
  const cornerPlantGroup = new THREE.Group();
  cornerPlantGroup.name = 'CornerCascadingPothos';
  cornerPlantGroup.position.set(-1.38, ROOM_CONSTANTS.rackTopShelfY, -1.17);

  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.026, 0.014, 0.042, -0.010, 0.030, -0.048);
  leafShape.bezierCurveTo(0.017, -0.076, 0.005, -0.092, 0, -0.104);
  leafShape.bezierCurveTo(-0.005, -0.092, -0.017, -0.076, -0.030, -0.048);
  leafShape.bezierCurveTo(-0.042, -0.010, -0.026, 0.014, 0, 0);
  const heartLeafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.002,
    bevelEnabled: false,
    curveSegments: 8,
  });
  // Sculpt a natural 3D botanical arch & cup into each heart leaf
  const leafPos = heartLeafGeo.attributes.position;
  for (let idx = 0; idx < leafPos.count; idx++) {
    const vx = leafPos.getX(idx);
    const vy = leafPos.getY(idx);
    const vz = leafPos.getZ(idx);
    const normLen = Math.min(1, Math.abs(vy) / 0.104);
    const arch = Math.sin(normLen * Math.PI) * 0.010 - normLen * normLen * 0.014;
    const cup = (vx * vx) * 2.2;
    leafPos.setZ(idx, vz + arch + cup);
  }
  heartLeafGeo.computeVertexNormals();
  heartLeafGeo.rotateX(Math.PI / 2);

  const leafShades = [0x6ea838, 0x84bd42, 0x568d2a, 0x98cc52];
  const leafMaterials = leafShades.map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.42,
        metalness: 0.04,
      }),
  );

  const cornerPotMat = new THREE.MeshStandardMaterial({
    color: 0x222526,
    roughness: 0.56,
  });
  const cornerPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.044, 0.098, 18),
    cornerPotMat,
  );
  cornerPot.position.y = 0.049;
  cornerPot.castShadow = true;
  cornerPot.receiveShadow = true;

  const cornerPotRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.055, 0.0045, 8, 20),
    cornerPotMat,
  );
  cornerPotRim.rotation.x = Math.PI / 2;
  cornerPotRim.position.y = 0.098;

  const cornerSoil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.051, 0.050, 0.007, 14),
    new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.85 }),
  );
  cornerSoil.position.y = 0.100;
  cornerPlantGroup.add(cornerPot, cornerPotRim, cornerSoil);

  const cornerStemMat = new THREE.MeshStandardMaterial({
    color: 0x3f6828,
    roughness: 0.58,
  });

  // Lush radial crown cluster emerging organically from the pot
  for (let c = 0; c < 11; c++) {
    const ang = (c * Math.PI * 2) / 11 + (c % 2) * 0.18;
    const reach = 0.032 + (c % 3) * 0.010;
    const crownH = 0.125 + (c % 3) * 0.016;
    const crownLeaf = new THREE.Mesh(
      heartLeafGeo,
      leafMaterials[c % leafMaterials.length],
    );
    crownLeaf.position.set(
      Math.cos(ang) * reach,
      crownH,
      Math.sin(ang) * reach,
    );
    crownLeaf.rotation.set(
      0.24 + (c % 3) * 0.12,
      -ang - Math.PI / 2,
      ((c % 2) - 0.5) * 0.18,
    );
    crownLeaf.scale.setScalar(0.74 + (c % 3) * 0.08);
    crownLeaf.castShadow = true;
    cornerPlantGroup.add(crownLeaf);
  }

  // 3 organic sinuous vine stems draping strictly in front of the shelf face (Z > -1.03, local z >= 0.135)
  const leftStrands = [
    { xOff: -0.058, zFront: 0.142, len: 0.52, count: 10, sway: 0.018, phase: 0.2 },
    { xOff: -0.016, zFront: 0.150, len: 0.64, count: 12, sway: -0.020, phase: 1.7 },
    { xOff: 0.026, zFront: 0.138, len: 0.42, count: 8, sway: 0.015, phase: 3.1 },
  ];
  leftStrands.forEach((st, sIdx) => {
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(st.xOff * 0.55, 0.104, 0.044),
      new THREE.Vector3(st.xOff, 0.052, st.zFront),
      new THREE.Vector3(
        st.xOff + st.sway,
        0.01 - st.len * 0.36,
        st.zFront + 0.014,
      ),
      new THREE.Vector3(
        st.xOff - st.sway * 0.7,
        0.01 - st.len * 0.72,
        st.zFront + 0.008,
      ),
      new THREE.Vector3(
        st.xOff + st.sway * 0.4,
        0.01 - st.len,
        st.zFront + 0.012,
      ),
    ]);
    const stemTube = new THREE.Mesh(
      new THREE.TubeGeometry(stemCurve, 18, 0.0025, 6, false),
      cornerStemMat,
    );
    stemTube.castShadow = true;
    cornerPlantGroup.add(stemTube);

    for (let l = 0; l < st.count; l++) {
      const t = (l + 0.35) / st.count;
      const pt = stemCurve.getPoint(t);
      const spiralAng = l * 2.25 + st.phase;
      const petioleX = Math.cos(spiralAng) * 0.016;
      const petioleZ = Math.max(0.008, Math.sin(spiralAng) * 0.012 + 0.010);

      const vLeaf = new THREE.Mesh(
        heartLeafGeo,
        leafMaterials[(sIdx + l) % leafMaterials.length],
      );
      vLeaf.position.set(
        pt.x + petioleX,
        pt.y,
        Math.max(pt.z + petioleZ, 0.140),
      );
      vLeaf.rotation.set(
        0.38 + Math.sin(l * 1.5 + sIdx) * 0.22,
        Math.cos(spiralAng) * 0.72 + (sIdx - 1) * 0.15,
        Math.sin(spiralAng) * 0.34,
      );
      const scale = Math.max(0.46, 0.78 - t * 0.26 + (l % 2) * 0.05);
      vLeaf.scale.setScalar(scale);
      vLeaf.castShadow = true;
      cornerPlantGroup.add(vLeaf);
    }
  });

  roomGroup.add(cornerPlantGroup);

  return roomGroup;
}
