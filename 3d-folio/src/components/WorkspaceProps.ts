import * as THREE from 'three';
import { ROOM_CONSTANTS } from '../config/hobbyStations';
import { InspectableSubPropMeta } from './DrawerSystem';
import { createContactShadowMesh } from '../utils/materials';

/**
 * Generates a high-craft digital sketching interface CanvasTexture for the iPad screen
 * showing a Golden-Hour Alpine Mountain & Winding River Valley digital painting study
 * that harmonizes with the framed wall painting and tabletop easel.
 */
function createIpadSketchScreenTexture(): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 440;
  const ctx = canvas.getContext('2d')!;

  // 1. Dark glass studio app chrome
  ctx.fillStyle = '#14181F';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Top minimal status bar
  ctx.fillStyle = '#1E242E';
  ctx.fillRect(0, 0, canvas.width, 26);
  ctx.fillStyle = '#45D6C6';
  ctx.beginPath();
  ctx.arc(24, 13, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#B8C0CC';
  ctx.fillRect(40, 10, 74, 6);
  ctx.fillRect(canvas.width - 64, 9, 42, 8);

  // 2. Left minimal drawing tool dock
  ctx.fillStyle = '#1B212A';
  ctx.fillRect(12, 38, 38, canvas.height - 52);
  const toolColors = ['#45D6C6', '#F4B860', '#9EA6B2', '#9EA6B2', '#D97B48'];
  toolColors.forEach((col, idx) => {
    ctx.fillStyle = idx === 0 ? '#273442' : 'transparent';
    ctx.fillRect(16, 48 + idx * 48, 30, 30);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(31, 63 + idx * 48, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Center Digital Sketch Canvas: Golden-Hour Alpine Mountain & River Valley Study
  const cx = 62;
  const cy = 40;
  const cw = 508;
  const ch = 382;

  ctx.save();
  ctx.beginPath();
  ctx.rect(cx, cy, cw, ch);
  ctx.clip();

  const skyGrad = ctx.createLinearGradient(0, cy, 0, cy + ch * 0.56);
  skyGrad.addColorStop(0, '#2B8CE8');
  skyGrad.addColorStop(0.55, '#68B8F4');
  skyGrad.addColorStop(1, '#BCE6FC');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(cx, cy, cw, ch);

  // Distant atmospheric mountain range
  ctx.fillStyle = '#4B829E';
  ctx.beginPath();
  ctx.moveTo(cx, cy + ch * 0.62);
  ctx.lineTo(cx + cw * 0.22, cy + ch * 0.34);
  ctx.lineTo(cx + cw * 0.45, cy + ch * 0.50);
  ctx.lineTo(cx + cw * 0.76, cy + ch * 0.22);
  ctx.lineTo(cx + cw, cy + ch * 0.48);
  ctx.lineTo(cx + cw, cy + ch);
  ctx.lineTo(cx, cy + ch);
  ctx.closePath();
  ctx.fill();

  // Sunlit cyan-teal ridge facets
  ctx.fillStyle = '#6FA8B4';
  ctx.beginPath();
  ctx.moveTo(cx + cw * 0.76, cy + ch * 0.22);
  ctx.lineTo(cx + cw * 0.62, cy + ch * 0.52);
  ctx.lineTo(cx + cw * 0.45, cy + ch * 0.50);
  ctx.closePath();
  ctx.fill();

  // Lush pine valley slopes
  ctx.fillStyle = '#386830';
  ctx.beginPath();
  ctx.moveTo(cx, cy + ch * 0.58);
  ctx.quadraticCurveTo(
    cx + cw * 0.32,
    cy + ch * 0.66,
    cx + cw * 0.58,
    cy + ch,
  );
  ctx.lineTo(cx, cy + ch);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#528838';
  ctx.beginPath();
  ctx.moveTo(cx + cw, cy + ch * 0.54);
  ctx.quadraticCurveTo(
    cx + cw * 0.68,
    cy + ch * 0.66,
    cx + cw * 0.42,
    cy + ch,
  );
  ctx.lineTo(cx + cw, cy + ch);
  ctx.closePath();
  ctx.fill();

  // Winding aqua-blue river
  ctx.fillStyle = '#8AD2E6';
  ctx.beginPath();
  ctx.moveTo(cx + cw * 0.48, cy + ch * 0.62);
  ctx.bezierCurveTo(
    cx + cw * 0.42,
    cy + ch * 0.74,
    cx + cw * 0.58,
    cy + ch * 0.86,
    cx + cw * 0.34,
    cy + ch,
  );
  ctx.lineTo(cx + cw * 0.56, cy + ch);
  ctx.bezierCurveTo(
    cx + cw * 0.72,
    cy + ch * 0.86,
    cx + cw * 0.52,
    cy + ch * 0.74,
    cx + cw * 0.53,
    cy + ch * 0.62,
  );
  ctx.closePath();
  ctx.fill();

  // Active brush cursor ring
  ctx.strokeStyle = '#45D6C6';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx + cw * 0.64, cy + ch * 0.42, 13, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  // 4. Right Colour Swatch Palette Dock
  ctx.fillStyle = '#1B212A';
  ctx.fillRect(580, 38, 48, canvas.height - 52);
  const swatches = [
    '#F5CB86',
    '#D99E5B',
    '#688C44',
    '#4B6B3B',
    '#6C8094',
    '#45D6C6',
    '#F3EDE1',
  ];
  swatches.forEach((hex, idx) => {
    ctx.fillStyle = hex;
    ctx.beginPath();
    ctx.roundRect(590, 50 + idx * 46, 28, 28, 6);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a subtle woven linen texture for the Rolled Canvas.
 */
function createRolledLinenTexture(): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#EFE7D8';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(165, 150, 128, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a spiral roll end-cap texture so the ends of the rolled canvas
 * clearly show the tightly wound spiral layers of linen canvas.
 */
function createSpiralEndCapTexture(): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#DCD2C0';
  ctx.fillRect(0, 0, 256, 256);

  const cx = 128;
  const cy = 128;

  const radii = [116, 102, 88, 74, 60, 46, 32];
  radii.forEach((r, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#EFE8DA' : '#D5C9B4';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#9C8B74';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 1.85);
    ctx.stroke();
  });

  ctx.fillStyle = '#4B3D30';
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRoundedRectBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw * 0.4, hd * 0.4);

  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.0012,
    bevelThickness: 0.0012,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  return geo;
}

/**
 * 1. Builds the iPad Pro and Apple Pencil on the left section of the L-shaped desk,
 *    packed closely between the Painting Easel/Palette and the Monitor/Keyboard.
 */
export function buildIpadAndPencilDeskProps(options?: {
  localToStation?: boolean;
}): {
  group: THREE.Group;
  ipadGroup: THREE.Group;
  pencilGroup: THREE.Group;
  inspectableProps: InspectableSubPropMeta[];
  updateStationAnimation: (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
} {
  const localToStation = options?.localToStation ?? false;
  const group = new THREE.Group();
  group.name = localToStation
    ? 'DigitalPaintingStation'
    : 'LeftDesk_IpadAndPencil';

  const { deskTopY } = ROOM_CONSTANTS;

  // Positioned on the left desk wing between the Left-Corner Painting Easel and the Badminton Shuttlecock
  const ipadGroup = new THREE.Group();
  ipadGroup.name = 'StudioIpadTablet';
  if (localToStation) {
    ipadGroup.position.set(0, 0, 0);
    ipadGroup.rotation.y = 0;
  } else {
    ipadGroup.position.set(-1.14, deskTopY, -0.34);
    ipadGroup.rotation.y = Math.PI * 0.28;
  }

  const ipadW = 0.235;
  const ipadD = 0.17;
  const ipadH = 0.0068;

  ipadGroup.add(createContactShadowMesh(0.28, 0.22, 0.44));

  const aluminiumMat = new THREE.MeshStandardMaterial({
    color: 0x8a929e,
    roughness: 0.26,
    metalness: 0.88,
  });

  const standDarkAlumMat = new THREE.MeshStandardMaterial({
    color: 0x2b313a,
    roughness: 0.30,
    metalness: 0.82,
  });

  const standBrassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a658,
    roughness: 0.26,
    metalness: 0.86,
  });

  const siliconePadMat = new THREE.MeshStandardMaterial({
    color: 0x15181e,
    roughness: 0.78,
    metalness: 0.05,
  });

  // ============================================================================
  // A. SCULPTED ADJUSTABLE BRUSHED-ALUMINUM DRAWING STAND (IpadDrawingStand)
  // ============================================================================
  const standGroup = new THREE.Group();
  standGroup.name = 'IpadDrawingStand';

  // 1. Weighted rounded-rectangle aluminum base plate resting flush on the desk
  const standBase = new THREE.Mesh(
    createRoundedRectBoxGeometry(0.165, 0.006, 0.135, 0.012),
    standDarkAlumMat,
  );
  standBase.position.set(0, 0.001, -0.008);
  standBase.castShadow = true;
  standBase.receiveShadow = true;
  standGroup.add(standBase);

  // Recessed brushed-metal swivel ring on base
  const swivelDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 0.0016, 24),
    aluminiumMat,
  );
  swivelDisc.position.set(0, 0.0072, -0.008);
  standGroup.add(swivelDisc);

  // 2. Twin articulated support arms + machined brass tension hinge barrels
  const lowerHingeBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0065, 0.0065, 0.106, 14).rotateZ(Math.PI / 2),
    standBrassMat,
  );
  lowerHingeBar.position.set(0, 0.012, -0.026);
  standGroup.add(lowerHingeBar);

  const upperHingeBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0065, 0.0065, 0.106, 14).rotateZ(Math.PI / 2),
    standBrassMat,
  );
  upperHingeBar.position.set(0, 0.076, -0.004);
  standGroup.add(upperHingeBar);

  for (const sx of [-0.042, 0.042]) {
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.074, 0.008),
      standDarkAlumMat,
    );
    pillar.position.set(sx, 0.044, -0.015);
    pillar.rotation.x = 0.32;
    pillar.castShadow = true;
    standGroup.add(pillar);
  }

  ipadGroup.add(standGroup);

  // ============================================================================
  // B. ANGLED CRADLE & ELEVATED IPAD PRO DISPLAY (Tilted toward viewer/artist)
  // ============================================================================
  const tabletMountGroup = new THREE.Group();
  tabletMountGroup.name = 'IpadProMountedDisplay';
  tabletMountGroup.position.set(0, 0.084, 0.008);
  // Tilted ~50 degrees up from horizontal so the screen faces forward (+Z) and upward (+Y)
  tabletMountGroup.rotation.x = 0.88;

  // Stand backrest plate behind the iPad chassis
  const cradleBackplate = new THREE.Mesh(
    createRoundedRectBoxGeometry(0.184, 0.0045, 0.132, 0.010),
    standDarkAlumMat,
  );
  cradleBackplate.position.set(0, -0.004, 0);
  cradleBackplate.castShadow = true;
  tabletMountGroup.add(cradleBackplate);

  // Twin front J-hook lip ledges supporting the bottom edge of the iPad Pro
  for (const lx of [-0.058, 0.058]) {
    const lipBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.013, 0.010),
      standDarkAlumMat,
    );
    lipBase.position.set(lx, 0.0025, ipadD / 2 + 0.003);
    const lipFrontStop = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.007, 0.0035),
      siliconePadMat,
    );
    lipFrontStop.position.set(lx, 0.0075, ipadD / 2 + 0.007);
    tabletMountGroup.add(lipBase, lipFrontStop);
  }

  const bezelGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0d1015,
    roughness: 0.34,
    metalness: 0.12,
    envMapIntensity: 0.35,
  });

  const bodyMesh = new THREE.Mesh(
    createRoundedRectBoxGeometry(ipadW, ipadH, ipadD, 0.014),
    aluminiumMat,
  );
  bodyMesh.position.y = 0.001;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  tabletMountGroup.add(bodyMesh);

  const bezelMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(ipadW - 0.008, ipadD - 0.008),
    bezelGlassMat,
  );
  bezelMesh.rotation.x = -Math.PI / 2;
  bezelMesh.position.y = ipadH + 0.0024;
  tabletMountGroup.add(bezelMesh);

  const screenTex = createIpadSketchScreenTexture();
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(ipadW - 0.02, ipadD - 0.02),
    new THREE.MeshBasicMaterial({
      color: 0xf4f4f4,
      map: screenTex,
      toneMapped: false,
    }),
  );
  screenMesh.rotation.x = -Math.PI / 2;
  screenMesh.position.y = ipadH + 0.0028;
  tabletMountGroup.add(screenMesh);

  const frontCameraLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0022, 0.0022, 0.001, 10),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.1,
      metalness: 0.9,
    }),
  );
  frontCameraLens.position.set(0, ipadH + 0.0029, -(ipadD / 2 - 0.006));
  tabletMountGroup.add(frontCameraLens);

  const buttonMat = new THREE.MeshStandardMaterial({
    color: 0x6c7480,
    roughness: 0.3,
    metalness: 0.85,
  });
  for (let b = 0; b < 2; b++) {
    const volBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.0025, 0.0025),
      buttonMat,
    );
    volBtn.position.set(
      ipadW / 2 - 0.032 - b * 0.018,
      ipadH * 0.6,
      -ipadD / 2 - 0.001,
    );
    tabletMountGroup.add(volBtn);
  }

  const powerBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.0025, 0.0025, 0.014),
    buttonMat,
  );
  powerBtn.position.set(ipadW / 2 + 0.001, ipadH * 0.6, -ipadD / 2 + 0.032);
  tabletMountGroup.add(powerBtn);

  const chargingPort = new THREE.Mesh(
    new THREE.BoxGeometry(0.002, 0.0028, 0.009),
    new THREE.MeshStandardMaterial({
      color: 0x11141a,
      roughness: 0.5,
      metalness: 0.8,
    }),
  );
  chargingPort.position.set(ipadW / 2 + 0.0012, ipadH * 0.55, 0);
  tabletMountGroup.add(chargingPort);

  ipadGroup.add(tabletMountGroup);
  group.add(ipadGroup);

  // ============================================================================
  // APPLE PENCIL (Resting physically on the desk beside the iPad Stand)
  // ============================================================================
  const pencilGroup = new THREE.Group();
  pencilGroup.name = 'StudioApplePencil';
  if (localToStation) {
    pencilGroup.position.set(0.155, 0, -0.025);
    pencilGroup.rotation.y = 0;
  } else {
    pencilGroup.position.set(-0.95, deskTopY, -0.28);
    pencilGroup.rotation.y = Math.PI * 0.28;
  }

  const pencilRadius = 0.0046;
  const pencilLen = 0.14;

  const pencilWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f2ec,
    roughness: 0.56,
    metalness: 0.02,
    envMapIntensity: 0.26,
  });

  const pencilBody = new THREE.Mesh(
    new THREE.CylinderGeometry(
      pencilRadius,
      pencilRadius,
      pencilLen,
      14,
    ).rotateX(Math.PI / 2),
    pencilWhiteMat,
  );
  pencilBody.position.y = pencilRadius;
  pencilBody.castShadow = true;
  pencilGroup.add(pencilBody);

  const magneticFlatEdge = new THREE.Mesh(
    new THREE.BoxGeometry(0.0015, 0.0045, pencilLen * 0.78),
    new THREE.MeshStandardMaterial({
      color: 0xe6e3dc,
      roughness: 0.62,
      metalness: 0.04,
      envMapIntensity: 0.24,
    }),
  );
  magneticFlatEdge.position.set(-pencilRadius + 0.0005, pencilRadius, 0);
  pencilGroup.add(magneticFlatEdge);

  const nibCone = new THREE.Mesh(
    new THREE.ConeGeometry(pencilRadius, 0.016, 14).rotateX(Math.PI / 2),
    pencilWhiteMat,
  );
  nibCone.position.set(0, pencilRadius, pencilLen / 2 + 0.008);
  pencilGroup.add(nibCone);

  const nibTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.0014, 0.004, 10).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xd0cdc4, roughness: 0.35 }),
  );
  nibTip.position.set(0, pencilRadius, pencilLen / 2 + 0.017);
  pencilGroup.add(nibTip);

  const collarRing = new THREE.Mesh(
    new THREE.CylinderGeometry(
      pencilRadius * 1.01,
      pencilRadius * 1.01,
      0.003,
      14,
    ).rotateX(Math.PI / 2),
    aluminiumMat,
  );
  collarRing.position.set(0, pencilRadius, -pencilLen / 2 + 0.006);
  pencilGroup.add(collarRing);

  const endCap = new THREE.Mesh(
    new THREE.SphereGeometry(pencilRadius, 12, 10),
    pencilWhiteMat,
  );
  endCap.scale.set(1, 1, 0.65);
  endCap.position.set(0, pencilRadius, -pencilLen / 2);
  pencilGroup.add(endCap);

  group.add(pencilGroup);

  const inspectableProps: InspectableSubPropMeta[] = [
    {
      propId: 'ipad',
      title: 'iPad',
      category: 'DIGITAL PAINTING FOLIO Â· LEFT DESK',
      subtitle:
        'Digital Illustration, Concept Art & Lighting Studies in Photoshop and Procreate',
      object: ipadGroup,
    },
    {
      propId: 'apple-pencil',
      title: 'Apple Pencil',
      subtitle: 'Sketching Environment Concepts, Characters & Visual Studies in Procreate',
      category: 'DIGITAL PAINTING FOLIO Â· LEFT DESK',
      object: pencilGroup,
    },
  ];

  for (const sp of inspectableProps) {
    sp.object.userData.inspectPropId = sp.propId;
    sp.object.userData.propTitle = sp.title;
    sp.object.userData.propCategory = sp.category;
    sp.object.userData.propSubtitle = sp.subtitle;
    sp.object.traverse((child) => {
      child.userData.inspectPropId = sp.propId;
      if ((child as THREE.Mesh).isMesh) {
        child.layers.enable(1);
      }
    });
  }

  let currentSketchBlend = 0;
  const basePencilPos = pencilGroup.position.clone();
  const basePencilRot = pencilGroup.rotation.clone();

  const updateStationAnimation = (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => {
    currentSketchBlend = THREE.MathUtils.damp(
      currentSketchBlend,
      activeTarget,
      8,
      Math.min(dt, 0.1),
    );
    if (currentSketchBlend <= 0.001) {
      pencilGroup.position.copy(basePencilPos);
      pencilGroup.rotation.copy(basePencilRot);
      return;
    }

    // Looping figure-8 sketching path across the tilted iPad Pro display
    const strokeX = Math.sin(elapsedSec * 3.8) * 0.048;
    const strokeCycle = Math.sin(elapsedSec * 7.6);
    const strokeY = 0.118 + strokeCycle * 0.016;
    const strokeZ = 0.012 - strokeCycle * 0.018;

    pencilGroup.position.set(
      THREE.MathUtils.lerp(basePencilPos.x, strokeX, currentSketchBlend),
      THREE.MathUtils.lerp(basePencilPos.y, strokeY, currentSketchBlend),
      THREE.MathUtils.lerp(basePencilPos.z, strokeZ, currentSketchBlend),
    );
    pencilGroup.rotation.set(
      THREE.MathUtils.lerp(
        basePencilRot.x,
        -0.68 + Math.cos(elapsedSec * 7.6) * 0.12,
        currentSketchBlend,
      ),
      THREE.MathUtils.lerp(
        basePencilRot.y,
        Math.cos(elapsedSec * 3.8) * 0.24,
        currentSketchBlend,
      ),
      THREE.MathUtils.lerp(
        basePencilRot.z,
        -0.28 + Math.sin(elapsedSec * 3.8) * 0.18,
        currentSketchBlend,
      ),
    );
  };

  return {
    group,
    ipadGroup,
    pencilGroup,
    inspectableProps,
    updateStationAnimation,
  };
}

/**
 * Builds the 3D Digital Painting Station (iPad Pro on Adjustable Brushed-Aluminum Stand + Apple Pencil)
 * as a dedicated interactive Hobby Station on the left wing of the desk.
 */
export function buildDigitalPaintingStation(): {
  group: THREE.Group;
  updateStationAnimation: (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
} {
  const built = buildIpadAndPencilDeskProps({ localToStation: true });
  return {
    group: built.group,
    updateStationAnimation: built.updateStationAnimation,
  };
}

/**
 * 2. Builds the Rolled Canvas directly behind the Tabletop Canvas Easel on the left corner
 *    of the table (X = -1.45, Y = deskTopY = 0.76, Z = 0.28), with visible spiral canvas layers
 *    and warm leather retaining straps.
 */
export function buildRolledCanvasProp(): {
  group: THREE.Group;
  inspectableProp: InspectableSubPropMeta;
} {
  const { deskTopY } = ROOM_CONSTANTS;

  const group = new THREE.Group();
  group.name = 'LeftCorner_RolledCanvas';
  group.position.set(-1.48, deskTopY, 0.24);
  group.rotation.y = 0.04;

  const rollRadius = 0.026;
  const rollLength = 0.26;

  group.add(createContactShadowMesh(0.14, 0.38, 0.42));

  const linenTex = createRolledLinenTexture();
  const spiralCapTex = createSpiralEndCapTexture();

  const linenMat = new THREE.MeshStandardMaterial({
    color: 0xf4eee1,
    map: linenTex,
    roughness: 0.74,
    metalness: 0.0,
  });

  const spiralEndMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: spiralCapTex,
    roughness: 0.7,
    metalness: 0.0,
  });

  const rollCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(
      rollRadius,
      rollRadius,
      rollLength,
      24,
      1,
      false,
    ).rotateX(Math.PI / 2),
    [linenMat, spiralEndMat, spiralEndMat],
  );
  rollCylinder.position.y = rollRadius;
  rollCylinder.castShadow = true;
  rollCylinder.receiveShadow = true;
  group.add(rollCylinder);

  const innerRadii = [0.025, 0.018, 0.011];
  innerRadii.forEach((ir, idx) => {
    const innerLayer = new THREE.Mesh(
      new THREE.CylinderGeometry(ir, ir, 0.014 + idx * 0.008, 18, 1, true).rotateX(
        Math.PI / 2,
      ),
      new THREE.MeshStandardMaterial({
        color: idx % 2 === 0 ? 0xefe8da : 0xdfd5c3,
        roughness: 0.76,
        side: THREE.DoubleSide,
      }),
    );
    innerLayer.position.set(0, rollRadius, rollLength / 2 + 0.004 + idx * 0.003);
    group.add(innerLayer);
  });

  const canvasFlap = new THREE.Mesh(
    new THREE.BoxGeometry(0.002, 0.018, rollLength * 0.96),
    linenMat,
  );
  canvasFlap.position.set(rollRadius - 0.001, rollRadius * 0.65, 0);
  canvasFlap.rotation.z = -0.35;
  group.add(canvasFlap);

  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x7c4824,
    roughness: 0.48,
    metalness: 0.08,
  });
  const buckleMat = new THREE.MeshStandardMaterial({
    color: 0xd4a658,
    roughness: 0.28,
    metalness: 0.85,
  });

  for (const sz of [-0.11, 0.11]) {
    const strap = new THREE.Mesh(
      new THREE.CylinderGeometry(
        rollRadius + 0.002,
        rollRadius + 0.002,
        0.018,
        24,
      ).rotateX(Math.PI / 2),
      strapMat,
    );
    strap.position.set(0, rollRadius, sz);
    const buckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.005, 0.018),
      buckleMat,
    );
    buckle.position.set(0, rollRadius * 2 + 0.002, sz);
    group.add(strap, buckle);
  }

  const inspectableProp: InspectableSubPropMeta = {
    propId: 'rolled-canvas',
    title: 'Canvas Roll',
    category: 'FINE ARTS Â· SPARE CANVAS STOCK',
    subtitle: 'Traditional Acrylic & Oil Canvas Studies Anchored in My BFA Training',
    object: group,
  };

  group.traverse((child) => {
    child.userData.inspectPropId = inspectableProp.propId;
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });

  return { group, inspectableProp };
}

/**
 * 6. Builds the Simplified Standalone GPU resting horizontally on top of the PC tower
 *    (with dark PCB, metallic heatsink fins, dual cooling fans, PCI bracket, and cyan LED accent).
 */
export function buildStandaloneGpuOnTower(pcCaseH: number): {
  group: THREE.Group;
  inspectableProp: InspectableSubPropMeta;
} {
  const gpuGroup = new THREE.Group();
  gpuGroup.name = 'PcTowerTopStandaloneGPU';
  gpuGroup.position.set(0.022, pcCaseH, -0.075);
  gpuGroup.rotation.y = 0.16;

  const gpuW = 0.092;
  const gpuL = 0.185;
  const pcbH = 0.004;
  const shroudH = 0.026;

  const pcbMat = new THREE.MeshStandardMaterial({
    color: 0x14181f,
    roughness: 0.42,
    metalness: 0.35,
  });

  const heatsinkMat = new THREE.MeshStandardMaterial({
    color: 0x8d96a3,
    roughness: 0.28,
    metalness: 0.86,
  });

  const shroudMat = new THREE.MeshStandardMaterial({
    color: 0x222832,
    roughness: 0.36,
    metalness: 0.68,
  });

  const fanMat = new THREE.MeshStandardMaterial({
    color: 0x161a21,
    roughness: 0.45,
    metalness: 0.3,
  });

  const goldEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xe6b84c,
    roughness: 0.25,
    metalness: 0.92,
  });

  const pcbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(gpuW, pcbH, gpuL),
    pcbMat,
  );
  pcbMesh.position.y = pcbH / 2 + 0.001;
  pcbMesh.castShadow = true;
  pcbMesh.receiveShadow = true;
  gpuGroup.add(pcbMesh);

  const pcieFinger = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.0025, gpuL * 0.52),
    goldEdgeMat,
  );
  pcieFinger.position.set(-gpuW / 2 - 0.003, pcbH / 2 + 0.001, -0.01);
  gpuGroup.add(pcieFinger);

  const finBlock = new THREE.Mesh(
    new THREE.BoxGeometry(gpuW - 0.008, 0.016, gpuL - 0.014),
    heatsinkMat,
  );
  finBlock.position.y = pcbH + 0.009;
  gpuGroup.add(finBlock);

  for (let hp = 0; hp < 2; hp++) {
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0028, 0.0028, gpuL * 0.78, 10).rotateX(
        Math.PI / 2,
      ),
      heatsinkMat,
    );
    pipe.position.set(gpuW / 2 - 0.003, pcbH + 0.008 + hp * 0.006, 0);
    gpuGroup.add(pipe);
  }

  const shroudMesh = new THREE.Mesh(
    new THREE.BoxGeometry(gpuW - 0.004, 0.01, gpuL - 0.008),
    shroudMat,
  );
  shroudMesh.position.y = pcbH + 0.021;
  shroudMesh.castShadow = true;
  gpuGroup.add(shroudMesh);

  for (const fz of [-0.044, 0.044]) {
    const fanWell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.004, 20),
      fanMat,
    );
    fanWell.position.set(0, pcbH + 0.025, fz);
    gpuGroup.add(fanWell);

    const fanHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.0055, 16),
      shroudMat,
    );
    fanHub.position.set(0, pcbH + 0.0255, fz);
    const hubRing = new THREE.Mesh(
      new THREE.RingGeometry(0.006, 0.009, 16).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x3ce8db }),
    );
    hubRing.position.set(0, pcbH + 0.0285, fz);
    gpuGroup.add(fanHub, hubRing);

    for (let b = 0; b < 7; b++) {
      const ang = (b * Math.PI * 2) / 7;
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.0018, 0.006),
        fanMat,
      );
      blade.position.set(
        Math.cos(ang) * 0.02,
        pcbH + 0.026,
        fz + Math.sin(ang) * 0.02,
      );
      blade.rotation.y = -ang;
      blade.rotation.x = 0.35;
      gpuGroup.add(blade);
    }
  }

  const pciBracket = new THREE.Mesh(
    new THREE.BoxGeometry(gpuW + 0.014, shroudH + 0.008, 0.004),
    heatsinkMat,
  );
  pciBracket.position.set(-0.004, (shroudH + 0.008) / 2, -gpuL / 2 - 0.002);
  const bracketTab = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.004, 0.016),
    heatsinkMat,
  );
  bracketTab.position.set(
    gpuW / 2 + 0.003,
    shroudH + 0.006,
    -gpuL / 2 + 0.004,
  );
  gpuGroup.add(pciBracket, bracketTab);

  const powerHeader = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.009, 0.022),
    pcbMat,
  );
  powerHeader.position.set(gpuW / 2 - 0.008, pcbH + 0.014, gpuL / 2 - 0.026);
  gpuGroup.add(powerHeader);

  const turquoiseAccentBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.003, 0.005, 0.068),
    new THREE.MeshStandardMaterial({
      color: 0x3ce8db,
      emissive: 0x3ce8db,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
  );
  turquoiseAccentBar.position.set(gpuW / 2 - 0.001, pcbH + 0.021, -0.01);
  gpuGroup.add(turquoiseAccentBar);

  const inspectableProp: InspectableSubPropMeta = {
    propId: 'standalone-gpu',
    title: 'GPU',
    category: 'WORKSTATION HARDWARE Â· PC TOWER',
    subtitle: 'Real-Time Lighting, Shader Profiling & 3D Rendering Power',
    object: gpuGroup,
  };

  gpuGroup.traverse((child) => {
    child.userData.inspectPropId = inspectableProp.propId;
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });

  return { group: gpuGroup, inspectableProp };
}

/**
 * Generates a hand-drawn open 2-page notebook spread texture featuring:
 * - Left page: tiny unreadable checklists & wavy handwritten ink scribbles.
 * - Right page: Medu Vada (South Indian savory donut) doodle, hand-sketched stars/sparkles,
 *   and a tiny unreadable review checklist.
 */
function createBlogNotebookSpreadTexture(): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 440;
  const ctx = canvas.getContext('2d')!;

  // Warm archival cream paper spread
  ctx.fillStyle = '#F6F1E6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Center spine gutter shadow
  const spineGrad = ctx.createLinearGradient(304, 0, 336, 0);
  spineGrad.addColorStop(0, 'rgba(42, 34, 26, 0.0)');
  spineGrad.addColorStop(0.5, 'rgba(42, 34, 26, 0.22)');
  spineGrad.addColorStop(1, 'rgba(42, 34, 26, 0.0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(304, 0, 32, canvas.height);

  // Subtle ruled lines on both pages
  ctx.strokeStyle = 'rgba(156, 142, 122, 0.20)';
  ctx.lineWidth = 1;
  for (let y = 52; y < canvas.height - 28; y += 22) {
    ctx.beginPath();
    ctx.moveTo(28, y);
    ctx.lineTo(294, y);
    ctx.moveTo(346, y);
    ctx.lineTo(612, y);
    ctx.stroke();
  }

  // Helper: draws an unreadable cursive/wavy handwritten scribble line
  const drawUnreadableScribble = (
    startX: number,
    y: number,
    length: number,
    color = '#352C26',
    amp = 2.4,
    lineWidth = 1.8,
    seed = 0,
  ) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, y);
    const step = 6;
    for (let dx = step; dx <= length; dx += step) {
      const wave =
        Math.sin(dx * 0.45 + seed) * amp +
        Math.cos(dx * 0.22 - seed * 1.7) * (amp * 0.55);
      // Add occasional tiny word-gap breaks
      if (( Math.floor(dx / step) + Math.floor(seed * 3) ) % 7 === 0) {
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(startX + dx + 4, y + wave * 0.3);
      } else {
        ctx.lineTo(startX + dx, y + wave);
      }
    }
    ctx.stroke();
    ctx.restore();
  };

  // Helper: draws a tiny hand-sketched checkbox (checked or unchecked)
  const drawTinyCheckbox = (
    x: number,
    y: number,
    checked: boolean,
  ) => {
    ctx.save();
    ctx.strokeStyle = '#4A3F35';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x, y - 9, 10, 10);
    if (checked) {
      ctx.strokeStyle = '#8B5A36';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 2, y - 4);
      ctx.lineTo(x + 4.8, y - 1.2);
      ctx.lineTo(x + 11.5, y - 9.5);
      ctx.stroke();
    }
    ctx.restore();
  };

  // Helper: draws a 5-point hand-sketched star doodle
  const drawStarDoodle = (
    cx: number,
    cy: number,
    outerR: number,
    innerR: number,
    rot = -Math.PI / 2,
    fillHex?: string,
  ) => {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = rot + (i * Math.PI) / 5;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (fillHex) {
      ctx.fillStyle = fillHex;
      ctx.fill();
    }
    ctx.strokeStyle = '#3B3026';
    ctx.lineWidth = 1.7;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  };

  // Helper: draws a 4-point sparkle doodle
  const drawSparkleDoodle = (cx: number, cy: number, size: number) => {
    ctx.save();
    ctx.strokeStyle = '#8B5A36';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - size, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - size);
    ctx.quadraticCurveTo(cx, cy, cx + size, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + size);
    ctx.quadraticCurveTo(cx, cy, cx - size, cy);
    ctx.stroke();
    ctx.restore();
  };

  // ============================================================================
  // LEFT PAGE: UNREADABLE CHECKLISTS & HANDWRITTEN SCRIBBLE NOTES
  // ============================================================================
  // Top unreadable heading squiggle + double underline
  drawUnreadableScribble(34, 48, 128, '#2C251F', 3.4, 2.6, 1.2);
  ctx.fillStyle = '#8B674A';
  ctx.fillRect(34, 58, 72, 2.5);

  const leftChecklistRows = [
    { y: 84, checked: true, len: 175, subLen: 120 },
    { y: 118, checked: true, len: 196, subLen: 0 },
    { y: 144, checked: true, len: 154, subLen: 132 },
    { y: 178, checked: false, len: 188, subLen: 0 },
    { y: 204, checked: true, len: 164, subLen: 110 },
    { y: 238, checked: false, len: 192, subLen: 0 },
    { y: 264, checked: true, len: 146, subLen: 0 },
    { y: 292, checked: false, len: 178, subLen: 128 },
    { y: 326, checked: true, len: 160, subLen: 0 },
    { y: 354, checked: false, len: 138, subLen: 0 },
  ];

  leftChecklistRows.forEach((item, idx) => {
    drawTinyCheckbox(36, item.y, item.checked);
    drawUnreadableScribble(
      56,
      item.y - 3,
      item.len,
      item.checked ? '#4A4138' : '#26201B',
      2.3,
      1.8,
      idx * 1.9,
    );
    // Strike-through line on some completed items
    if (item.checked && idx % 2 === 0) {
      ctx.strokeStyle = 'rgba(139, 103, 74, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(54, item.y - 3);
      ctx.lineTo(56 + item.len * 0.85, item.y - 3);
      ctx.stroke();
    }
    if (item.subLen > 0) {
      // Tiny sub-bullet dot + unreadable scribble
      ctx.fillStyle = '#8B674A';
      ctx.beginPath();
      ctx.arc(62, item.y + 11, 2, 0, Math.PI * 2);
      ctx.fill();
      drawUnreadableScribble(
        70,
        item.y + 11,
        item.subLen,
        '#6E6254',
        1.8,
        1.4,
        idx * 3.1 + 0.7,
      );
    }
  });

  // Little curly bracket & margin scribble note at bottom-left
  drawUnreadableScribble(36, 392, 112, '#6E4F37', 2.0, 1.5, 9.4);

  // ============================================================================
  // RIGHT PAGE: MEDU VADA (SOUTH INDIAN DONUT) DOODLE, STARS DOODLES & TINY CHECKLIST
  // ============================================================================
  // 1. Hand-Sketched MEDU VADA (South Indian Savory Donut) Doodle
  const vadaX = 434;
  const vadaY = 128;

  ctx.save();
  // Banana leaf / curved saucer underneath the vada
  ctx.fillStyle = 'rgba(137, 145, 122, 0.24)';
  ctx.strokeStyle = '#525B44';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(vadaX + 4, vadaY + 20, 68, 24, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Banana leaf center rib & veins
  ctx.strokeStyle = 'rgba(82, 91, 68, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(vadaX - 54, vadaY + 25);
  ctx.quadraticCurveTo(vadaX, vadaY + 20, vadaX + 62, vadaY + 16);
  ctx.stroke();

  // Crispy golden-brown Medu Vada outer ring
  ctx.fillStyle = '#D99B52';
  ctx.strokeStyle = '#3B2818';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let a = 0; a < Math.PI * 2; a += 0.15) {
    const wobble = Math.sin(a * 7) * 1.6 + Math.cos(a * 5) * 1.2;
    const rx = (44 + wobble) * Math.cos(a);
    const ry = (34 + wobble * 0.8) * Math.sin(a);
    if (a === 0) ctx.moveTo(vadaX + rx, vadaY + ry);
    else ctx.lineTo(vadaX + rx, vadaY + ry);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm roasted shading arc along the lower-right rim of the Vada
  ctx.strokeStyle = '#A86428';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(vadaX, vadaY + 2, 34, 0.25, Math.PI - 0.25);
  ctx.stroke();

  // Classic Medu Vada center hole (cutout showing leaf/plate & inner dough wall)
  ctx.fillStyle = '#C27D38';
  ctx.beginPath();
  ctx.ellipse(vadaX, vadaY - 1, 14, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3B2818';
  ctx.lineWidth = 2.0;
  ctx.stroke();

  ctx.fillStyle = '#E6E2D3';
  ctx.beginPath();
  ctx.ellipse(vadaX, vadaY + 1.5, 9.5, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crispy surface texture: black peppercorn & green curry-leaf flecks on the Vada
  const flecks = [
    [-24, -10, '#2B231D'],
    [22, -12, '#3E5432'],
    [-18, 14, '#3E5432'],
    [26, 10, '#2B231D'],
    [0, -21, '#2B231D'],
    [-8, 20, '#2B231D'],
    [14, 19, '#3E5432'],
    [-31, 3, '#2B231D'],
  ] as const;
  flecks.forEach(([fx, fy, col]) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(vadaX + fx, vadaY + fy, 2.6, 1.6, fx * 0.1, 0, Math.PI * 2);
    ctx.fill();
  });

  // Little katori / bowl of coconut chutney beside the Vada
  ctx.fillStyle = '#F2EFE6';
  ctx.strokeStyle = '#3B2818';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(vadaX + 54, vadaY + 8, 16, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Mustard seed & curry leaf tempering dots on chutney
  ctx.fillStyle = '#2B231D';
  ctx.beginPath();
  ctx.arc(vadaX + 51, vadaY + 7, 1.4, 0, Math.PI * 2);
  ctx.arc(vadaX + 56, vadaY + 9, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Rising hot steam squiggles above the Vada
  ctx.strokeStyle = 'rgba(90, 76, 62, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  for (const sx of [vadaX - 16, vadaX + 2, vadaX + 20]) {
    ctx.beginPath();
    ctx.moveTo(sx, vadaY - 40);
    ctx.quadraticCurveTo(sx - 6, vadaY - 50, sx + 2, vadaY - 58);
    ctx.quadraticCurveTo(sx + 8, vadaY - 66, sx - 1, vadaY - 74);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Hand-Sketched STARS & SPARKLES Doodles on the Right Page
  drawStarDoodle(556, 72, 18, 7.5, -0.4, '#E8C574');
  drawStarDoodle(588, 114, 13, 5.5, 0.2, '#E8C574');
  drawStarDoodle(534, 128, 11, 4.5, -0.15);
  drawStarDoodle(372, 68, 12, 5.0, 0.1, '#E8C574');
  drawStarDoodle(574, 168, 15, 6.2, -0.3, '#E8C574');

  drawSparkleDoodle(518, 86, 8);
  drawSparkleDoodle(594, 68, 6);
  drawSparkleDoodle(364, 166, 7);
  drawSparkleDoodle(544, 182, 6);

  // Little dotted shooting-star arc connecting the stars
  ctx.save();
  ctx.strokeStyle = 'rgba(139, 90, 54, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(506, 62);
  ctx.quadraticCurveTo(548, 92, 586, 152);
  ctx.stroke();
  ctx.restore();

  // 3. Tiny Unreadable Checklist & Star Rating Doodles on Lower Right Page
  // Row of 5 tiny hand-sketched review stars
  for (let s = 0; s < 5; s++) {
    drawStarDoodle(
      364 + s * 22,
      222,
      7.5,
      3.2,
      -Math.PI / 2,
      s < 4 ? '#E8C574' : undefined,
    );
  }
  drawUnreadableScribble(480, 222, 108, '#4A4138', 2.1, 1.7, 4.2);

  const rightChecklistRows = [
    { y: 262, checked: true, len: 184 },
    { y: 292, checked: true, len: 162 },
    { y: 322, checked: false, len: 194 },
    { y: 352, checked: true, len: 148 },
    { y: 382, checked: false, len: 170 },
  ];
  rightChecklistRows.forEach((item, idx) => {
    drawTinyCheckbox(356, item.y, item.checked);
    drawUnreadableScribble(
      376,
      item.y - 3,
      item.len,
      item.checked ? '#4A4138' : '#26201B',
      2.2,
      1.8,
      idx * 2.5 + 6.0,
    );
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 7. Builds the Open Hardcover Studio Blog & Field-Notes Notebook with Fountain Pen
 *    positioned cleanly on the desk right next to the primary Monitor (`X = -0.02, Z = -0.71`).
 */
export function buildBlogNotebookProp(): {
  group: THREE.Group;
  inspectableProp: InspectableSubPropMeta;
} {
  const { deskTopY } = ROOM_CONSTANTS;

  const group = new THREE.Group();
  group.name = 'StudioBlogNotebook';
  group.position.set(-0.11, deskTopY, -0.66);
  group.rotation.y = -0.10;
  group.scale.setScalar(0.86);

  group.add(createContactShadowMesh(0.22, 0.17, 0.42));

  const coverW = 0.165;
  const coverD = 0.125;
  const coverH = 0.0045;

  const leatherCoverMat = new THREE.MeshStandardMaterial({
    color: 0x7a4b2a,
    roughness: 0.48,
    metalness: 0.06,
  });

  const pageBlockMat = new THREE.MeshStandardMaterial({
    color: 0xefe7d6,
    roughness: 0.85,
    metalness: 0.0,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc89d62,
    roughness: 0.26,
    metalness: 0.85,
  });

  // Hardcover leather base board
  const baseCover = new THREE.Mesh(
    createRoundedRectBoxGeometry(coverW, coverH, coverD, 0.008),
    leatherCoverMat,
  );
  baseCover.position.y = 0.001;
  baseCover.castShadow = true;
  baseCover.receiveShadow = true;
  group.add(baseCover);

  // Left & Right open page stacks with subtle center spine dip
  const halfW = (coverW - 0.014) / 2;
  const pageD = coverD - 0.012;
  const pageH = 0.0075;

  for (const side of [-1, 1]) {
    const pageStack = new THREE.Mesh(
      new THREE.BoxGeometry(halfW, pageH, pageD),
      pageBlockMat,
    );
    pageStack.position.set(
      side * (halfW / 2 + 0.002),
      coverH + pageH / 2,
      0,
    );
    pageStack.rotation.z = -side * 0.025;
    pageStack.castShadow = true;
    pageStack.receiveShadow = true;
    group.add(pageStack);
  }

  // Printed 2-page blog spread on top of the open notebook
  const spreadTex = createBlogNotebookSpreadTexture();
  const spreadPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(coverW - 0.014, pageD - 0.004),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: spreadTex,
      toneMapped: false,
    }),
  );
  spreadPlane.rotation.x = -Math.PI / 2;
  spreadPlane.position.set(0, coverH + pageH + 0.0016, 0);
  group.add(spreadPlane);

  // Brass spiral / stitched spine binding rings along the center gutter
  for (let r = 0; r < 9; r++) {
    const rz = -pageD * 0.42 + (r * pageD * 0.84) / 8;
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0032, 0.0032, 0.006, 10).rotateZ(
        Math.PI / 2,
      ),
      brassMat,
    );
    ring.position.set(0, coverH + pageH + 0.0018, rz);
    group.add(ring);
  }

  // Terracotta woven ribbon bookmark extending from the bottom of the spine
  const ribbonMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.0015, 0.036),
    new THREE.MeshStandardMaterial({
      color: 0xb85d3b,
      roughness: 0.6,
    }),
  );
  ribbonMesh.position.set(0.006, 0.003, coverD / 2 + 0.012);
  ribbonMesh.rotation.y = 0.22;
  group.add(ribbonMesh);

  // Espresso & Brass Fountain Pen resting diagonally on the right page
  const penGroup = new THREE.Group();
  penGroup.position.set(0.056, coverH + pageH + 0.0055, 0.012);
  penGroup.rotation.y = -0.42;

  const penBarrelMat = new THREE.MeshStandardMaterial({
    color: 0x221f1b,
    roughness: 0.25,
    metalness: 0.35,
  });

  const penBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0042, 0.0038, 0.115, 12).rotateX(Math.PI / 2),
    penBarrelMat,
  );
  penBarrel.castShadow = true;
  penGroup.add(penBarrel);

  const penBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0045, 0.0045, 0.006, 12).rotateX(Math.PI / 2),
    brassMat,
  );
  penBand.position.z = 0.018;
  penGroup.add(penBand);

  const penNib = new THREE.Mesh(
    new THREE.ConeGeometry(0.0036, 0.016, 10).rotateX(Math.PI / 2),
    brassMat,
  );
  penNib.position.z = 0.065;
  penGroup.add(penNib);

  const penClip = new THREE.Mesh(
    new THREE.BoxGeometry(0.0018, 0.0022, 0.034),
    brassMat,
  );
  penClip.position.set(0, 0.0046, -0.024);
  penGroup.add(penClip);

  group.add(penGroup);

  const inspectableProp: InspectableSubPropMeta = {
    propId: 'blog-notebook',
    title: 'Notebook',
    category: 'PERSONAL BLOG Â· ALL PROJECTS & REVIEWS',
    subtitle:
      'Write-ups across all my projects (visual art, self-hosted NAS, electronics, 3D printing, and games), plus design, tech, and media reviews.',
    object: group,
  };

  group.traverse((child) => {
    child.userData.inspectPropId = inspectableProp.propId;
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });

  return { group, inspectableProp };
}

/**
 * 8. Builds a 3D Tournament Badminton Shuttlecock ("Badminton Cock") resting naturally on its side
 *    on the left section of the wooden L-table (`X = -0.96, Y = deskTopY, Z = -0.64`), featuring:
 *    - Rounded white leather-wrapped cork base with green/blue tournament ribbon band
 *    - 16 individual goose-feather quills arranged in a conical skirt
 *    - Dual woven cotton binding rings and 16 overlapping sculpted white feather vanes
 */
export function buildBadmintonShuttlecockProp(): {
  group: THREE.Group;
  inspectableProp: InspectableSubPropMeta;
} {
  const { deskTopY } = ROOM_CONSTANTS;

  const group = new THREE.Group();
  group.name = 'StudioBadmintonShuttlecock';
  // Positioned on the left side of the walnut L-table beside the iPad & Painting Station with clean clearance from the Gaming Desk Mat
  group.position.set(-1.24, deskTopY, -0.68);
  group.rotation.y = 0.62;

  group.add(createContactShadowMesh(0.11, 0.11, 0.44));

  // Inner shuttlecock assembly whose local +Y axis is the central axis from cork tip (y=0) to feather crown (y=0.086)
  // Tilted on its side so both the cork dome (r=0.0135) and feather skirt rim (r=0.034) rest tangent to the desk (y=0)
  const cockAssembly = new THREE.Group();
  const corkRadius = 0.0135;
  const skirtRadius = 0.034;
  const totalLen = 0.086;
  const sideTiltAngle = Math.PI / 2 - Math.asin((skirtRadius - corkRadius) / totalLen);
  cockAssembly.position.set(0, corkRadius, -0.028);
  cockAssembly.rotation.x = sideTiltAngle;

  const corkLeatherMat = new THREE.MeshStandardMaterial({
    color: 0xf2eee4,
    roughness: 0.74,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  const bandGreenMat = new THREE.MeshStandardMaterial({
    color: 0x0c7a58,
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.24,
  });

  const featherStemMat = new THREE.MeshStandardMaterial({
    color: 0xf0ede4,
    roughness: 0.76,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  const featherVaneMat = new THREE.MeshStandardMaterial({
    color: 0xf5f3ee,
    roughness: 0.82,
    metalness: 0.0,
    envMapIntensity: 0.20,
    side: THREE.DoubleSide,
  });

  // 1. Hemispherical cork dome tip (y = 0..0.0135) + cylindrical cork collar (y = 0.0135..0.025)
  const corkDome = new THREE.Mesh(
    new THREE.SphereGeometry(
      corkRadius,
      20,
      14,
      0,
      Math.PI * 2,
      Math.PI / 2,
      Math.PI / 2,
    ),
    corkLeatherMat,
  );
  corkDome.position.y = corkRadius;
  corkDome.castShadow = true;
  corkDome.receiveShadow = true;
  cockAssembly.add(corkDome);

  const corkCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(corkRadius, corkRadius, 0.012, 20),
    corkLeatherMat,
  );
  corkCylinder.position.y = corkRadius + 0.006;
  corkCylinder.castShadow = true;
  cockAssembly.add(corkCylinder);

  // Classic tournament green trim band around the top of the cork base
  const trimBand = new THREE.Mesh(
    new THREE.CylinderGeometry(corkRadius * 1.015, corkRadius * 1.015, 0.0038, 20),
    bandGreenMat,
  );
  trimBand.position.y = corkRadius + 0.0095;
  cockAssembly.add(trimBand);

  // Flat cork top plug where feathers insert
  const corkTopCap = new THREE.Mesh(
    new THREE.CircleGeometry(corkRadius, 20).rotateX(-Math.PI / 2),
    corkLeatherMat,
  );
  corkTopCap.position.y = corkRadius + 0.0121;
  cockAssembly.add(corkTopCap);

  // 2. Two concentric woven thread binding hoops holding the 16 feather stems
  const corkTopY = corkRadius + 0.012;
  const skirtLen = totalLen - corkTopY;
  for (const frac of [0.28, 0.52]) {
    const ringY = corkTopY + skirtLen * frac;
    const ringR = THREE.MathUtils.lerp(corkRadius * 0.88, skirtRadius, frac);
    const hoop = new THREE.Mesh(
      new THREE.TorusGeometry(ringR, 0.0011, 8, 24).rotateX(Math.PI / 2),
      featherStemMat,
    );
    hoop.position.y = ringY;
    cockAssembly.add(hoop);
  }

  // 3. 16 Individual Goose-Feather Quills & Overlapping Flared Feather Vanes
  const featherCount = 16;
  const vaneGeo = new THREE.BoxGeometry(0.0115, skirtLen * 0.56, 0.0012);

  for (let i = 0; i < featherCount; i++) {
    const angle = (i * Math.PI * 2) / featherCount;
    const r0 = corkRadius * 0.84;
    const r1 = skirtRadius;

    const p0 = new THREE.Vector3(
      Math.cos(angle) * r0,
      corkTopY - 0.001,
      Math.sin(angle) * r0,
    );
    const p1 = new THREE.Vector3(
      Math.cos(angle) * r1,
      totalLen,
      Math.sin(angle) * r1,
    );

    const stemVec = new THREE.Vector3().subVectors(p1, p0);
    const stemLength = stemVec.length();
    const stemMid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);

    const quill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0008, 0.0011, stemLength, 6),
      featherStemMat,
    );
    quill.position.copy(stemMid);
    quill.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      stemVec.clone().normalize(),
    );
    quill.castShadow = true;
    cockAssembly.add(quill);

    // Overlapping feather vane on the upper 56% of each quill
    const vanePos = new THREE.Vector3().lerpVectors(p0, p1, 0.72);
    const vane = new THREE.Mesh(vaneGeo, featherVaneMat);
    vane.position.copy(vanePos);
    vane.quaternion.copy(quill.quaternion);
    // Slight shingle twist so each feather overlaps its neighbour like a real shuttlecock
    vane.rotateY(0.32);
    vane.castShadow = true;
    vane.receiveShadow = true;
    cockAssembly.add(vane);
  }

  group.add(cockAssembly);

  const inspectableProp: InspectableSubPropMeta = {
    propId: 'badminton-shuttlecock',
    title: 'Shuttlecock',
    category: 'SPORTS & RECREATION Â· DESK PROP',
    subtitle: 'Off-Screen Court Play That Keeps My Timing & Spatial Reflexes Sharp',
    object: group,
  };

  group.traverse((child) => {
    child.userData.inspectPropId = inspectableProp.propId;
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });

  return { group, inspectableProp };
}

export {
  buildContactTelephoneStation,
  buildContactTelephoneStation as buildContactEnvelopeStation,
  type ContactTelephoneStationBuild,
  type ContactTelephoneStationBuild as ContactEnvelopeStationBuild,
} from './ContactTelephoneStation';
