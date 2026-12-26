import * as THREE from 'three';
import { contactDetails } from '../content/resume';
import { createContactShadowMesh } from '../utils/materials';

/**
 * Generates a crisp procedural CanvasTexture for the brushed-brass-framed
 * number plate on the front fascia of the vintage landline desk telephone.
 */
function createPhoneNumberPlateTexture(
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    const fallbackTex = new THREE.DataTexture(
      new Uint8Array([250, 247, 242, 255]),
      1,
      1,
    );
    fallbackTex.needsUpdate = true;
    return fallbackTex as unknown as THREE.CanvasTexture;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#0C636A';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  ctx.fillStyle = '#0C636A';
  ctx.font = '700 22px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DIRECT LINE · DINESH A', canvas.width / 2, 46);

  ctx.fillStyle = '#142024';
  ctx.font = '800 36px "IBM Plex Mono", monospace';
  ctx.fillText(contactDetails.phoneDisplay, canvas.width / 2, 98);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a procedural keycap CanvasTexture for each raised key on the 3x4 Touch-Tone keypad.
 */
function createPhoneKeycapTexture(
  digit: string,
  letters: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  if (typeof document === 'undefined') {
    const fallbackTex = new THREE.DataTexture(
      new Uint8Array([248, 245, 238, 255]),
      1,
      1,
    );
    fallbackTex.needsUpdate = true;
    return fallbackTex as unknown as THREE.CanvasTexture;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#D7CEBF';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

  const isSymbol = digit === '*' || digit === '#';
  ctx.fillStyle = isSymbol ? '#0C636A' : '#142024';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (letters) {
    ctx.font = '800 62px "IBM Plex Mono", monospace';
    ctx.fillText(digit, canvas.width / 2, 48);
    ctx.fillStyle = '#5A6569';
    ctx.font = '700 20px "IBM Plex Mono", monospace';
    ctx.fillText(letters, canvas.width / 2, 98);
  } else {
    ctx.font = isSymbol
      ? '800 72px "IBM Plex Mono", monospace'
      : '800 66px "IBM Plex Mono", monospace';
    ctx.fillText(digit, canvas.width / 2, canvas.height / 2 + 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export type ContactTelephoneStationBuild = {
  group: THREE.Group;
  updatePhoneAnimation: (
    openTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
  /** Compatibility alias kept for HobbyStation runtime loop */
  updateEnvelopeAnimation: (
    openTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
};

/**
 * Builds the Vintage Push-Button Landline Telephone (`ContactTelephoneStation`)
 * grounded cleanly on the walnut desk at `y = 0`:
 * - Classic sloped Touch-Tone two-tone desk chassis (Warm Studio Ivory + Deep Teal console)
 * - 12 individual raised number keycaps (`1–9, *, 0, #`) with crisp typography
 * - Brass-framed front directory plate displaying the direct studio number & DIRECT LINE badge
 * - Pop-up brass hook-switch plungers inside the cradle notches & pulsing Line LED
 * - Sculpted G-style handset (`PhoneHandsetPivot`) with coiled helical cord (`PhoneCoiledCord`)
 */
export function buildContactTelephoneStation(
  maxAnisotropy = 4,
): ContactTelephoneStationBuild {
  const group = new THREE.Group();
  group.name = 'ContactTelephoneStation';
  group.userData.inspectPropId = 'contact-phone';
  group.userData.propTitle = 'Desk Landline Telephone';
  group.userData.propCategory = 'Direct Contact & Socials';

  const bodyW = 0.214;
  const bodyD = 0.218;

  const contactShadow = createContactShadowMesh(
    bodyW + 0.045,
    bodyD + 0.045,
    0.42,
  );
  contactShadow.position.y = 0.0003;
  group.add(contactShadow);

  const ivoryChassisMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0e7d8,
    roughness: 0.36,
    metalness: 0.02,
    clearcoat: 0.32,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.36,
  });

  const deepTealFaceMat = new THREE.MeshStandardMaterial({
    color: 0x0e5c62,
    roughness: 0.42,
    metalness: 0.06,
    envMapIntensity: 0.32,
  });

  const handsetBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x114f55,
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.38,
    clearcoatRoughness: 0.25,
    envMapIntensity: 0.4,
  });

  const acousticCreamMat = new THREE.MeshStandardMaterial({
    color: 0xf5efe3,
    roughness: 0.56,
    metalness: 0.02,
    envMapIntensity: 0.22,
  });

  const brushedBrassMat = new THREE.MeshStandardMaterial({
    color: 0xc9a96e,
    roughness: 0.32,
    metalness: 0.72,
    envMapIntensity: 0.55,
  });

  const darkRubberMat = new THREE.MeshStandardMaterial({
    color: 0x22272a,
    roughness: 0.82,
    metalness: 0.04,
    envMapIntensity: 0.18,
  });

  const keySideMat = new THREE.MeshStandardMaterial({
    color: 0xe6decf,
    roughness: 0.45,
    metalness: 0.02,
  });

  // A. Non-slip rubber feet grounded on desk y=0
  const footGeo = new THREE.CylinderGeometry(0.011, 0.012, 0.004, 16);
  const footOffsets: [number, number][] = [
    [-bodyW * 0.38, -bodyD * 0.36],
    [bodyW * 0.38, -bodyD * 0.36],
    [-bodyW * 0.38, bodyD * 0.36],
    [bodyW * 0.38, bodyD * 0.36],
  ];
  for (const [fx, fz] of footOffsets) {
    const foot = new THREE.Mesh(footGeo, darkRubberMat);
    foot.position.set(fx, 0.002, fz);
    foot.castShadow = true;
    foot.receiveShadow = true;
    group.add(foot);
  }

  // Sloped chassis profile extruded across X via rotateY(-PI/2) so shape X -> +Z
  const slopeStartZ = -0.018;
  const slopeEndZ = 0.080;
  const slopeTopY = 0.086;
  const slopeBotY = 0.036;
  const slopeAngle = Math.atan2(
    slopeTopY - slopeBotY,
    slopeEndZ - slopeStartZ,
  );
  const slopeLen = Math.hypot(slopeEndZ - slopeStartZ, slopeTopY - slopeBotY);

  const sideProfile = new THREE.Shape();
  sideProfile.moveTo(-0.104, 0.004);
  sideProfile.lineTo(0.105, 0.004);
  sideProfile.lineTo(0.105, 0.027);
  sideProfile.lineTo(slopeEndZ, slopeBotY);
  sideProfile.lineTo(slopeStartZ, slopeTopY);
  sideProfile.lineTo(-0.100, slopeTopY);
  sideProfile.quadraticCurveTo(-0.106, slopeTopY, -0.106, slopeTopY - 0.006);
  sideProfile.lineTo(-0.106, 0.008);
  sideProfile.closePath();

  const extrudeW = bodyW - 0.006;
  const chassisGeo = new THREE.ExtrudeGeometry(sideProfile, {
    depth: extrudeW,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.003,
    bevelThickness: 0.003,
  });
  chassisGeo.translate(0, 0, -extrudeW / 2);
  chassisGeo.rotateY(-Math.PI / 2);

  const chassisMesh = new THREE.Mesh(chassisGeo, ivoryChassisMat);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  group.add(chassisMesh);

  const plinthMesh = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW - 0.012, 0.005, bodyD - 0.014),
    darkRubberMat,
  );
  plinthMesh.position.set(0, 0.0045, 0);
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  group.add(plinthMesh);

  // B. Cradle Saddles & Animated Pop-Up Hook Switch Plungers
  const cradleGroup = new THREE.Group();
  cradleGroup.name = 'PhoneCradleSaddles';
  const cradleZ = -0.062;

  for (const side of [-1, 1] as const) {
    const cx = side * 0.066;
    const basePad = new THREE.Mesh(
      new THREE.BoxGeometry(0.030, 0.006, 0.056),
      deepTealFaceMat,
    );
    basePad.position.set(cx, slopeTopY + 0.004, cradleZ);
    basePad.castShadow = true;
    basePad.receiveShadow = true;
    cradleGroup.add(basePad);

    for (const hornZ of [-0.022, 0.022]) {
      const horn = new THREE.Mesh(
        new THREE.BoxGeometry(0.028, 0.018, 0.011),
        ivoryChassisMat,
      );
      horn.position.set(cx, slopeTopY + 0.014, cradleZ + hornZ);
      horn.castShadow = true;
      horn.receiveShadow = true;
      cradleGroup.add(horn);
    }
  }
  group.add(cradleGroup);

  const plungersGroup = new THREE.Group();
  plungersGroup.name = 'PhoneCradlePlungers';
  const plungerGeo = new THREE.CylinderGeometry(0.0042, 0.0045, 0.018, 12);
  for (const side of [-1, 1] as const) {
    const plunger = new THREE.Mesh(plungerGeo, brushedBrassMat);
    plunger.position.set(side * 0.036, slopeTopY + 0.004, cradleZ);
    plunger.castShadow = true;
    plungersGroup.add(plunger);
  }
  group.add(plungersGroup);

  // C. Slanted Deep-Teal Console + 3x4 Push-Button Number Keypad (1-9, *, 0, #)
  const keypadPlaneGroup = new THREE.Group();
  keypadPlaneGroup.name = 'PhoneKeypadGrid';
  keypadPlaneGroup.position.set(
    0,
    (slopeTopY + slopeBotY) / 2,
    (slopeStartZ + slopeEndZ) / 2,
  );
  keypadPlaneGroup.rotation.x = slopeAngle;

  const faceplateW = 0.144;
  const faceplateD = slopeLen - 0.010;
  const faceplate = new THREE.Mesh(
    new THREE.BoxGeometry(faceplateW, 0.0045, faceplateD),
    deepTealFaceMat,
  );
  faceplate.position.set(0, 0.0022, 0);
  faceplate.castShadow = true;
  faceplate.receiveShadow = true;
  keypadPlaneGroup.add(faceplate);

  const bezelFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.098, 0.0055, 0.088),
    brushedBrassMat,
  );
  bezelFrame.position.set(-0.008, 0.0026, -0.001);
  bezelFrame.receiveShadow = true;
  keypadPlaneGroup.add(bezelFrame);

  const innerPadWell = new THREE.Mesh(
    new THREE.BoxGeometry(0.093, 0.006, 0.083),
    darkRubberMat,
  );
  innerPadWell.position.set(-0.008, 0.0029, -0.001);
  innerPadWell.receiveShadow = true;
  keypadPlaneGroup.add(innerPadWell);

  const dialLayout: [string, string][] = [
    ['1', ''],
    ['2', 'ABC'],
    ['3', 'DEF'],
    ['4', 'GHI'],
    ['5', 'JKL'],
    ['6', 'MNO'],
    ['7', 'PQRS'],
    ['8', 'TUV'],
    ['9', 'WXYZ'],
    ['*', ''],
    ['0', 'OPER'],
    ['#', ''],
  ];

  const keyW = 0.0245;
  const keyD = 0.0165;
  const keyH = 0.0052;
  const keyGeo = new THREE.BoxGeometry(keyW, keyH, keyD);
  const gapX = 0.0295;
  const gapZ = 0.0196;

  dialLayout.forEach(([digit, letters], idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const kx = -0.008 + (col - 1) * gapX;
    const kz = -0.001 + (row - 1.5) * gapZ;

    const topTex = createPhoneKeycapTexture(digit, letters, maxAnisotropy);
    const topMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: topTex,
      roughness: 0.36,
      metalness: 0.02,
      envMapIntensity: 0.24,
    });
    const keyMesh = new THREE.Mesh(keyGeo, [
      keySideMat,
      keySideMat,
      topMat,
      keySideMat,
      keySideMat,
      keySideMat,
    ]);
    keyMesh.name = `PhoneKey_${digit}`;
    keyMesh.position.set(kx, 0.006 + keyH / 2, kz);
    keyMesh.castShadow = true;
    keyMesh.receiveShadow = true;
    keypadPlaneGroup.add(keyMesh);
  });

  const ledBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0058, 0.0065, 0.003, 16),
    brushedBrassMat,
  );
  ledBezel.position.set(0.055, 0.0045, -0.026);
  keypadPlaneGroup.add(ledBezel);

  const lineLedMat = new THREE.MeshStandardMaterial({
    color: 0x16a39a,
    emissive: 0x14b8a6,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.1,
  });
  const lineLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.0044, 14, 12),
    lineLedMat,
  );
  lineLed.name = 'PhoneLineLed';
  lineLed.position.set(0.055, 0.0062, -0.026);
  keypadPlaneGroup.add(lineLed);

  const ringerSlot = new THREE.Mesh(
    new THREE.BoxGeometry(0.016, 0.0024, 0.036),
    brushedBrassMat,
  );
  ringerSlot.position.set(0.055, 0.0045, 0.014);
  keypadPlaneGroup.add(ringerSlot);

  group.add(keypadPlaneGroup);

  // D. Front Directory Plate (contactDetails.phoneDisplay)
  const plateTex = createPhoneNumberPlateTexture(maxAnisotropy);
  const numberPlateGroup = new THREE.Group();
  numberPlateGroup.name = 'PhoneNumberPlate';
  numberPlateGroup.position.set(0, 0.0315, 0.0945);
  numberPlateGroup.rotation.x = slopeAngle * 0.85;

  const numberBrassBorder = new THREE.Mesh(
    new THREE.BoxGeometry(0.118, 0.003, 0.026),
    brushedBrassMat,
  );
  numberBrassBorder.castShadow = true;
  numberPlateGroup.add(numberBrassBorder);

  const numberCardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.112, 0.022).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: plateTex,
      toneMapped: false,
    }),
  );
  numberCardFace.position.y = 0.0017;
  numberCardFace.userData.noOutline = true;
  numberPlateGroup.add(numberCardFace);
  group.add(numberPlateGroup);

  // E. Sculpted G-Style Handset & Coiled Cord
  const handsetPivot = new THREE.Group();
  handsetPivot.name = 'PhoneHandsetPivot';
  const restPivotY = slopeTopY + 0.018;
  handsetPivot.position.set(0, restPivotY, cradleZ);

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.084, 0.008, 0.0),
    new THREE.Vector3(-0.044, 0.019, 0.002),
    new THREE.Vector3(0.0, 0.022, 0.003),
    new THREE.Vector3(0.044, 0.019, 0.002),
    new THREE.Vector3(0.084, 0.008, 0.0),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 24, 0.0125, 14, false);
  const handleMesh = new THREE.Mesh(handleGeo, handsetBodyMat);
  handleMesh.castShadow = true;
  handleMesh.receiveShadow = true;
  handsetPivot.add(handleMesh);

  const cupOuterGeo = new THREE.CylinderGeometry(0.022, 0.0285, 0.022, 22);
  const cupRimGeo = new THREE.TorusGeometry(0.027, 0.0022, 10, 24).rotateX(
    Math.PI / 2,
  );
  const acousticFaceGeo = new THREE.CircleGeometry(0.0245, 22).rotateX(
    Math.PI / 2,
  );

  for (const side of [-1, 1] as const) {
    const cupGroup = new THREE.Group();
    cupGroup.position.set(side * 0.088, 0.003, 0.001);
    cupGroup.rotation.z = side * -0.14;

    const cupShell = new THREE.Mesh(cupOuterGeo, handsetBodyMat);
    cupShell.castShadow = true;
    cupShell.receiveShadow = true;
    cupGroup.add(cupShell);

    const cupTopCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.0218, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      handsetBodyMat,
    );
    cupTopCap.position.y = 0.010;
    cupTopCap.castShadow = true;
    cupGroup.add(cupTopCap);

    const cupBrassRim = new THREE.Mesh(cupRimGeo, brushedBrassMat);
    cupBrassRim.position.y = -0.0108;
    cupGroup.add(cupBrassRim);

    const grilleFace = new THREE.Mesh(acousticFaceGeo, acousticCreamMat);
    grilleFace.position.y = -0.0112;
    cupGroup.add(grilleFace);

    handsetPivot.add(cupGroup);
  }

  group.add(handsetPivot);

  const cordGroup = new THREE.Group();
  cordGroup.name = 'PhoneCoiledCord';
  const jackPlug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, 0.010, 12).rotateZ(Math.PI / 2),
    brushedBrassMat,
  );
  jackPlug.position.set(-bodyW / 2 - 0.001, 0.036, -0.024);
  cordGroup.add(jackPlug);

  const cordPts: THREE.Vector3[] = [];
  const coilTurns = 11;
  const steps = 110;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * coilTurns * Math.PI * 2;
    const sag = Math.sin(t * Math.PI);
    const baseX = THREE.MathUtils.lerp(-0.108, -0.094, t) - sag * 0.028;
    const baseY = THREE.MathUtils.lerp(0.036, restPivotY - 0.004, t) - sag * 0.016;
    const baseZ = THREE.MathUtils.lerp(-0.024, cradleZ + 0.006, t) + sag * 0.022;
    const radius = 0.0075 * Math.sin(t * Math.PI * 0.94 + 0.08);
    cordPts.push(
      new THREE.Vector3(
        baseX + Math.cos(angle) * radius * 0.7,
        baseY + Math.sin(angle) * radius,
        baseZ + Math.cos(angle) * radius * 0.5,
      ),
    );
  }
  const cordGeo = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(cordPts),
    100,
    0.0026,
    8,
    false,
  );
  const cordMesh = new THREE.Mesh(cordGeo, darkRubberMat);
  cordMesh.castShadow = true;
  cordGroup.add(cordMesh);
  group.add(cordGroup);

  // F. Lift / Ring Animation
  let currentOpen = 0;

  const applyPhonePose = (openVal: number, elapsedSec = 0) => {
    const t = THREE.MathUtils.clamp(openVal, 0, 1);
    const inv = 1 - t;
    const ease = 1 - inv * inv * inv;
    const floatWave = t > 0.05 ? Math.sin(elapsedSec * 2.8) * ease : 0;

    handsetPivot.position.set(
      THREE.MathUtils.lerp(0, 0.012, ease),
      restPivotY + THREE.MathUtils.lerp(0, 0.064, ease) + floatWave * 0.005,
      cradleZ + THREE.MathUtils.lerp(0, 0.032, ease),
    );
    handsetPivot.rotation.set(
      THREE.MathUtils.lerp(0, -0.34, ease) + floatWave * 0.03,
      THREE.MathUtils.lerp(0, 0.24, ease),
      THREE.MathUtils.lerp(0, -0.10, ease),
    );

    plungersGroup.position.y = THREE.MathUtils.lerp(0, 0.009, ease);

    const ringPulse =
      t > 0.05 ? 0.5 + 0.5 * Math.sin(elapsedSec * 5.2) : 0;
    lineLedMat.emissive.setHex(t > 0.05 ? 0x40e8f5 : 0x14b8a6);
    lineLedMat.emissiveIntensity =
      0.35 + ease * (1.25 + ringPulse * 0.95);
  };

  applyPhonePose(0, 0);

  const updatePhoneAnimation = (
    openTarget: number,
    dt: number,
    elapsedSec: number,
  ) => {
    currentOpen = THREE.MathUtils.damp(
      currentOpen,
      openTarget,
      6.5,
      Math.min(dt, 0.1),
    );
    applyPhonePose(currentOpen, elapsedSec);
  };

  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });

  return {
    group,
    updatePhoneAnimation,
    updateEnvelopeAnimation: updatePhoneAnimation,
  };
}
