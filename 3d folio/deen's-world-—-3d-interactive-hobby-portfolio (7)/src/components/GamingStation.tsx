import * as THREE from 'three';
import { designTokensHex } from '../theme/designTokens';
import {
  InteractiveMonitorDisplay,
  createContactShadowMesh,
  createInteractiveMonitorDisplay,
  createSoccerTacticsTexture,
} from '../utils/materials';

/**
 * Builds the primary interactive Computer Monitor station (`id: 'monitor'`).
 * Serves as the main gateway to Dinesh's Game Design Portfolio.
 */
export function buildMonitorStation(maxAnisotropy = 4): {
  group: THREE.Group;
  monitorDisplay: InteractiveMonitorDisplay;
  screenMesh: THREE.Mesh;
  updateMonitorAspect: (viewportAspect: number, focusBlend: number) => void;
} {
  const group = new THREE.Group();
  group.name = 'MonitorStation';

  const darkShellMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.bgElevated,
    roughness: 0.34,
    metalness: 0.28,
  });

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.background,
    roughness: 0.58,
    metalness: 0.18,
  });

  const warmAccentMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.accentHoverCyan,
    emissive: designTokensHex.accentHoverCyan,
    emissiveIntensity: 1.1,
    roughness: 0.22,
  });

  group.add(createContactShadowMesh(0.42, 0.22, 0.42));

  // V-Stand Base & Machined Aluminum Neck (rests flush at y = 0.009 on the 4mm desk mat surface)
  const standBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.010, 0.14),
    darkShellMat,
  );
  standBase.name = 'MonitorStandBase';
  standBase.position.set(0, 0.009, -0.055);
  standBase.castShadow = true;

  const standNeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.050, 0.29, 0.034),
    darkShellMat,
  );
  standNeck.name = 'MonitorStandNeck';
  standNeck.position.set(0, 0.154, -0.068);
  standNeck.castShadow = true;
  group.add(standBase, standNeck);

  // Studio Monitor Panel Group (scales uniformly in X so bezel, outlineMesh, chinDot, and screenMesh stay 100% locked)
  const monitorPanelGroup = new THREE.Group();
  monitorPanelGroup.name = 'MonitorPanelGroup';
  monitorPanelGroup.position.set(0, 0.345, 0);
  group.add(monitorPanelGroup);

  const baseScreenW = 0.80;
  const baseScreenH = 0.428;
  const baseAspect = baseScreenW / baseScreenH;
  const bezelW = baseScreenW + 0.022;
  const bezelH = baseScreenH + 0.024;

  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(bezelW, bezelH, 0.022),
    matteBlackMat,
  );
  bezel.name = 'MonitorBezelChassis';
  // Recessed slightly (-0.003) so its front face is at +0.008 and its BackSide outline (+0.0112) stays behind screenMesh (+0.0135)
  bezel.position.set(0, 0, -0.003);
  bezel.castShadow = true;
  monitorPanelGroup.add(bezel);

  // Subtle bottom chin status LED bar
  const chinDot = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.0035, 0.004),
    warmAccentMat,
  );
  chinDot.name = 'MonitorChinLed';
  chinDot.userData.noOutline = true;
  chinDot.position.set(0, -bezelH / 2 + 0.006, 0.010);
  monitorPanelGroup.add(chinDot);

  // Interactive CanvasTexture Screen Display (supports UV raycasting for the 4 featured projects)
  const monitorDisplay = createInteractiveMonitorDisplay(maxAnisotropy);
  const screenMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: monitorDisplay.texture,
    toneMapped: false,
  });

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(baseScreenW, baseScreenH),
    screenMat,
  );
  screenMesh.name = 'MonitorInteractiveScreen';
  screenMesh.position.set(0, 0, 0.0135);
  screenMesh.userData.isMonitorScreen = true;
  screenMesh.userData.hobbyId = 'monitor';
  monitorPanelGroup.add(screenMesh);

  const updateMonitorAspect = (viewportAspect: number, focusBlend: number) => {
    const safeViewportAspect =
      Number.isFinite(viewportAspect) && viewportAspect > 0
        ? viewportAspect
        : 16 / 9;
    // In room overview (focusBlend = 0), clamp aspect gently so monitor fits desk neatly;
    // as camera approaches Monitor section (focusBlend -> 1), match exact user viewport aspect ratio edge-to-edge!
    const roomAspect = THREE.MathUtils.clamp(safeViewportAspect, 1.5, 1.95);
    const effectiveAspect = THREE.MathUtils.lerp(
      roomAspect,
      safeViewportAspect,
      THREE.MathUtils.clamp(focusBlend, 0, 1),
    );
    const widthScale = effectiveAspect / baseAspect;
    monitorPanelGroup.scale.set(widthScale, 1, 1);
  };

  return { group, monitorDisplay, screenMesh, updateMonitorAspect };
}

/**
 * Builds the Gaming & Game Design Systems station (`id: 'gaming'`):
 * - Custom 75% Mechanical Keyboard with multi-tone keycaps, brass rotary knob & coiled aviator cable
 * - Ergonomic wireless gaming mouse & low-profile studio speakers
 * - Hero modern game controller
 * - Terrabyte Technologies physical props:
 *   1. Miniature 4-3-3 Soccer Tactics Board (Pro Football)
 *   2. Miniature Combat Racing Vehicle with roof rocket pod (Death Race)
 *   3. Level layout, AI state diagram & balancing sheets
 */
export function buildGamingStation(maxAnisotropy = 4): {
  group: THREE.Group;
  updateStationAnimation: (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
} {
  const group = new THREE.Group();
  group.name = 'GamingStation';

  const darkShellMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.bgElevated,
    roughness: 0.34,
    metalness: 0.28,
  });

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.background,
    roughness: 0.62,
    metalness: 0.16,
  });

  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.accentHoverCyan,
    emissive: designTokensHex.accentHoverCyan,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });

  const terracottaMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.accentSecondary,
    roughness: 0.64,
    metalness: 0.06,
    envMapIntensity: 0.26,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd8a856,
    roughness: 0.24,
    metalness: 0.86,
  });

  // ============================================================================
  // 1. EXTENDED DESK MAT, CUSTOM 75% MECHANICAL KEYBOARD, MOUSE & LOW-PROFILE SPEAKERS
  // ============================================================================
  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.004, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x3ea6ae, roughness: 0.84 }),
  );
  deskMat.name = 'GamingDeskMat';
  deskMat.userData.noOutline = true;
  deskMat.position.set(-0.04, 0.002, 0.075);
  deskMat.receiveShadow = true;
  group.add(deskMat);

  // Stitched soft-teal edge border trim on desk mat
  const matTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.624, 0.0032, 0.284),
    new THREE.MeshStandardMaterial({ color: 0x55bcc4, roughness: 0.72 }),
  );
  matTrim.userData.noOutline = true;
  matTrim.position.set(-0.04, 0.0016, 0.075);
  group.add(matTrim);

  // Custom 75% Mechanical Keyboard (CNC Aluminum Case, Multi-Tone Keycaps, Brass Knob, Coiled Cable)
  const kbGroup = new THREE.Group();
  kbGroup.name = 'CustomMechanicalKeyboard';
  kbGroup.position.set(-0.135, 0.004, 0.082);

  // Unified tilt group so case, plate glow, keycaps, and rotary knob share the exact same 3.2° typing rake
  const kbTiltGroup = new THREE.Group();
  kbTiltGroup.position.set(0, 0.009, 0);
  kbTiltGroup.rotation.x = 0.056;
  kbGroup.add(kbTiltGroup);

  const kbCaseMat = new THREE.MeshStandardMaterial({
    color: 0x1f262c,
    roughness: 0.28,
    metalness: 0.68,
  });

  // Lower CNC Aluminum Wedge Case
  const kbChassis = new THREE.Mesh(
    new THREE.BoxGeometry(0.316, 0.015, 0.118),
    kbCaseMat,
  );
  kbChassis.name = 'KeyboardCncChassis';
  kbChassis.castShadow = true;
  kbChassis.receiveShadow = true;
  kbTiltGroup.add(kbChassis);

  // Top Chamfered Bezel Frame Lip
  const kbTopFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.320, 0.005, 0.122),
    kbCaseMat,
  );
  kbTopFrame.position.y = 0.0065;
  kbTopFrame.userData.noOutline = true;
  kbTiltGroup.add(kbTopFrame);

  // Rear Brass Accent Bar on Keyboard Back Edge
  const kbBrassWeight = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.006, 0.005),
    brassMat,
  );
  kbBrassWeight.position.set(0, 0.004, -0.059);
  kbBrassWeight.userData.noOutline = true;
  kbTiltGroup.add(kbBrassWeight);

  // Recessed Cyan-Teal RGB Switch-Plate Backlight Plane
  const kbGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.298, 0.002, 0.104),
    new THREE.MeshBasicMaterial({ color: 0x3ce8db }),
  );
  kbGlow.position.y = 0.0082;
  kbGlow.userData.noOutline = true;
  kbTiltGroup.add(kbGlow);

  // Sculpted Multi-Tone Keycap Layout (75% layout with authentic key widths)
  const keyAlphaMat = new THREE.MeshStandardMaterial({
    color: 0xeae4d8, // Warm PBT Ivory Alphas
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.24,
  });
  const keyModMat = new THREE.MeshStandardMaterial({
    color: 0x26383e, // Deep Slate-Teal Modifiers
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.24,
  });
  const keyAccentCoralMat = new THREE.MeshStandardMaterial({
    color: 0xd96b43, // Terracotta / Coral Esc & Enter
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.24,
  });
  const keyAccentTealMat = new THREE.MeshStandardMaterial({
    color: 0x1e8a92, // Peacock-Teal 6.25u Spacebar & Arrow Accent
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.24,
  });

  const unitPitch = 0.0188;
  const keyH = 0.0072;
  const keyD = 0.0156;
  const startX = -0.146;
  const rowZ = [-0.043, -0.022, -0.002, 0.018, 0.038];

  type KeySpec = { u: number; mat: THREE.Material; gapAfter?: number };
  const layoutRows: KeySpec[][] = [
    // Row 0: Esc + F1..F4 + F5..F8 + F9..F12 + Del (leave top-right slot for Rotary Knob!)
    [
      { u: 1, mat: keyAccentCoralMat, gapAfter: 0.22 },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat, gapAfter: 0.18 },
      { u: 1, mat: keyModMat },
      { u: 1, mat: keyModMat },
      { u: 1, mat: keyModMat },
      { u: 1, mat: keyModMat, gapAfter: 0.18 },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyModMat },
    ],
    // Row 1: ` 1 2 3 4 5 6 7 8 9 0 - = Backspace(2u) + PgUp
    [
      { u: 1, mat: keyModMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1.65, mat: keyModMat },
      { u: 1, mat: keyModMat },
    ],
    // Row 2: Tab(1.4u) Q W E R T Y U I O P [ ] \(1.25u) + PgDn
    [
      { u: 1.4, mat: keyModMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1.25, mat: keyModMat },
      { u: 1, mat: keyModMat },
    ],
    // Row 3: Caps(1.65u) A S D F G H J K L ; ' Enter(2.0u Coral) + Home
    [
      { u: 1.65, mat: keyModMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 2.0, mat: keyAccentCoralMat },
      { u: 1, mat: keyModMat },
    ],
    // Row 4: LShift(2.1u) Z X C V B N M , . / RShift(1.55u) UpArrow + End
    [
      { u: 2.1, mat: keyModMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1, mat: keyAlphaMat },
      { u: 1.55, mat: keyModMat },
      { u: 1, mat: keyAccentCoralMat },
      { u: 1, mat: keyModMat },
    ],
  ];

  // Add bottom Row 5 (Ctrl, Win, Alt, 6.25u Teal Spacebar, Alt, Fn, Left, Down, Right)
  const bottomRowSpecs: KeySpec[] = [
    { u: 1.25, mat: keyModMat },
    { u: 1.25, mat: keyModMat },
    { u: 1.25, mat: keyModMat },
    { u: 6.15, mat: keyAccentTealMat },
    { u: 1, mat: keyModMat },
    { u: 1, mat: keyModMat },
    { u: 0.9, mat: keyAlphaMat },
    { u: 0.9, mat: keyAlphaMat },
    { u: 0.9, mat: keyAlphaMat },
  ];

  const sixRowZ = [-0.045, -0.026, -0.008, 0.010, 0.028, 0.046];
  const allRows = [...layoutRows, bottomRowSpecs];
  const keyBaseY = 0.0118;
  const animatedKeyMeshes: { mesh: THREE.Mesh; rowIdx: number; colIdx: number }[] = [];

  allRows.forEach((rSpecs, rIdx) => {
    let cursorUnits = 0;
    const zPos = sixRowZ[rIdx] ?? rowZ[0];
    rSpecs.forEach((k, cIdx) => {
      const kw = k.u * unitPitch - 0.0024;
      const centerX = startX + (cursorUnits + k.u * 0.5) * unitPitch;
      const keyMesh = new THREE.Mesh(
        new THREE.BoxGeometry(kw, keyH, keyD - 0.002),
        k.mat,
      );
      keyMesh.position.set(centerX, keyBaseY, zPos);
      keyMesh.castShadow = true;
      keyMesh.userData.noOutline = true;
      kbTiltGroup.add(keyMesh);
      animatedKeyMeshes.push({ mesh: keyMesh, rowIdx: rIdx, colIdx: cIdx });
      cursorUnits += k.u + (k.gapAfter ?? 0);
    });
  });

  // Top-Right Machined Brass Rotary Volume Encoder Knob
  const knobCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0092, 0.0098, 0.004, 18),
    matteBlackMat,
  );
  knobCollar.position.set(0.138, 0.010, sixRowZ[0]);
  knobCollar.userData.noOutline = true;

  const rotaryKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0082, 0.0082, 0.0085, 20),
    brassMat,
  );
  rotaryKnob.position.set(0.138, 0.0145, sixRowZ[0]);
  rotaryKnob.castShadow = true;
  rotaryKnob.userData.noOutline = true;

  const knobIndicator = new THREE.Mesh(
    new THREE.BoxGeometry(0.0016, 0.0015, 0.005),
    matteBlackMat,
  );
  knobIndicator.position.set(0, 0.0045, -0.002);
  knobIndicator.userData.noOutline = true;
  rotaryKnob.add(knobIndicator);
  kbTiltGroup.add(knobCollar, rotaryKnob);

  // Custom Coiled USB-C Aviator Cable exiting rear-left of keyboard onto the desk mat
  const cableMat = new THREE.MeshStandardMaterial({
    color: 0x2ec4b6,
    roughness: 0.45,
    metalness: 0.12,
  });
  const usbBoot = new THREE.Mesh(
    new THREE.BoxGeometry(0.010, 0.006, 0.014),
    matteBlackMat,
  );
  usbBoot.position.set(-0.08, 0.005, -0.064);
  usbBoot.userData.noOutline = true;
  kbGroup.add(usbBoot);

  // Coiled helix section parallel to keyboard back edge
  for (let c = 0; c < 9; c++) {
    const coilRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.0065, 0.0022, 8, 14),
      cableMat,
    );
    coilRing.rotation.y = Math.PI / 2;
    coilRing.position.set(-0.056 + c * 0.0052, 0.0068, -0.078);
    coilRing.castShadow = true;
    coilRing.userData.noOutline = true;
    kbGroup.add(coilRing);
  }

  // GX16 Metallic Aviator Connector Barrel
  const aviatorBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0046, 0.0046, 0.026, 12).rotateZ(Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: 0xd0d7e0,
      roughness: 0.25,
      metalness: 0.88,
    }),
  );
  aviatorBarrel.position.set(0.006, 0.005, -0.078);
  aviatorBarrel.userData.noOutline = true;
  kbGroup.add(aviatorBarrel);

  group.add(kbGroup);

  // Sculpted Wireless Gaming Mouse aligned with keyboard
  const mouseGroup = new THREE.Group();
  mouseGroup.name = 'WirelessGamingMouse';
  mouseGroup.position.set(0.092, 0.004, 0.082);

  const mouseBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.021, 0.032, 10, 16),
    darkShellMat,
  );
  mouseBody.rotation.x = Math.PI / 2;
  mouseBody.scale.set(1, 1, 0.62);
  mouseBody.position.y = 0.012;
  mouseBody.castShadow = true;
  mouseGroup.add(mouseBody);

  const scrollWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0045, 0.0045, 0.0032, 12).rotateZ(Math.PI / 2),
    brassMat,
  );
  scrollWheel.position.set(0, 0.024, -0.014);
  scrollWheel.userData.noOutline = true;

  const mouseLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.0018, 0.003),
    cyanGlowMat,
  );
  mouseLed.position.set(0, 0.025, -0.004);
  mouseLed.userData.noOutline = true;
  mouseGroup.add(scrollWheel, mouseLed);
  group.add(mouseGroup);

  // Dual Low-Profile Studio Desktop Monitors flanking the monitor (height = 0.096m < 0.120m monitor bottom so zero clipping!)
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xd8a856,
    roughness: 0.28,
    metalness: 0.78,
  });
  for (const side of [-1, 1]) {
    const spk = new THREE.Group();
    spk.name = `StudioSpeaker_${side < 0 ? 'Left' : 'Right'}`;
    spk.position.set(-0.02 + side * 0.34, 0, -0.09);
    spk.rotation.y = -side * 0.22;

    // Angled acoustic isolation pad base
    const isoPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.086, 0.008, 0.096),
      matteBlackMat,
    );
    isoPad.position.y = 0.004;
    isoPad.userData.noOutline = true;
    spk.add(isoPad);

    const spkBody = new THREE.Group();
    spkBody.position.y = 0.008;
    spkBody.rotation.x = -0.07; // Subtle upward studio monitor tilt toward listener

    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(0.088, 0.088, 0.098),
      matteBlackMat,
    );
    cab.position.y = 0.044;
    cab.castShadow = true;

    const woofer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.005, 18),
      copperMat,
    );
    woofer.rotation.x = Math.PI / 2;
    woofer.position.set(0, 0.034, 0.049);
    woofer.userData.noOutline = true;

    const tweeter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.010, 0.010, 0.005, 14),
      darkShellMat,
    );
    tweeter.rotation.x = Math.PI / 2;
    tweeter.position.set(0, 0.068, 0.049);
    tweeter.userData.noOutline = true;

    spkBody.add(cab, woofer, tweeter);
    spk.add(spkBody);
    group.add(spk);
  }

  // ============================================================================
  // 2A. CLASSIC RETRO PLAYSTATION-STYLE CONSOLE (Between Monitor & MIDI Piano)
  // Positioned squarely parallel to the back desk edge (world X ≈ +0.14, Z ≈ -0.98)
  // ============================================================================
  const retroGreyMat = new THREE.MeshStandardMaterial({
    color: 0xc5c8ce,
    roughness: 0.54,
    metalness: 0.08,
    envMapIntensity: 0.30,
  });
  const retroDarkGreyMat = new THREE.MeshStandardMaterial({
    color: 0x8f949d,
    roughness: 0.58,
    metalness: 0.10,
    envMapIntensity: 0.26,
  });
  const retroRecessMat = new THREE.MeshStandardMaterial({
    color: 0x565b64,
    roughness: 0.68,
    metalness: 0.14,
  });

  const consoleGroup = new THREE.Group();
  consoleGroup.name = 'RetroGamingConsole';
  consoleGroup.position.set(0.67, 0, 0.07);
  consoleGroup.rotation.y = -Math.PI * 0.1;

  consoleGroup.add(createContactShadowMesh(0.28, 0.23, 0.44));

  // Lower stepped console plinth
  const consoleLower = new THREE.Mesh(
    new THREE.BoxGeometry(0.235, 0.018, 0.184),
    retroDarkGreyMat,
  );
  consoleLower.position.set(0, 0.009, 0);
  consoleLower.castShadow = true;
  consoleLower.receiveShadow = true;

  // Main upper matte light-grey console shell
  const consoleBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.244, 0.032, 0.192),
    retroGreyMat,
  );
  consoleBody.position.set(0, 0.033, 0);
  consoleBody.castShadow = true;
  consoleBody.receiveShadow = true;

  // Subtle recessed circular top-loading disc lid + dark seam ring
  const discSeamRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.066, 0.066, 0.003, 28),
    retroRecessMat,
  );
  discSeamRing.position.set(0, 0.049, -0.004);
  const discLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.062, 0.062, 0.0045, 28),
    retroGreyMat,
  );
  discLid.position.set(0, 0.050, -0.004);
  const discEmblem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.005, 16),
    retroDarkGreyMat,
  );
  discEmblem.position.set(0, 0.0508, -0.004);

  // Tactile Power / Reset (left) and Disc Open (right) circular buttons
  const pwrButton = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.014, 0.005, 16),
    retroDarkGreyMat,
  );
  pwrButton.position.set(-0.088, 0.050, 0.056);
  const resetButton = new THREE.Mesh(
    new THREE.CylinderGeometry(0.007, 0.0075, 0.005, 12),
    retroDarkGreyMat,
  );
  resetButton.position.set(-0.088, 0.050, 0.022);
  const openButton = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.014, 0.005, 16),
    retroDarkGreyMat,
  );
  openButton.position.set(0.088, 0.050, 0.056);

  // Subtle green power status indicator beside power button
  const consoleLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.003, 0.004),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x34d399,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    }),
  );
  consoleLed.position.set(-0.088, 0.0505, 0.078);

  // Twin front controller & memory card port bays
  for (const px of [-0.052, 0.052]) {
    const portRecess = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.020, 0.006),
      retroRecessMat,
    );
    portRecess.position.set(px, 0.024, 0.095);
    const memSlot = new THREE.Mesh(
      new THREE.BoxGeometry(0.044, 0.005, 0.007),
      matteBlackMat,
    );
    memSlot.position.set(px, 0.030, 0.096);
    const padSlot = new THREE.Mesh(
      new THREE.BoxGeometry(0.046, 0.008, 0.007),
      matteBlackMat,
    );
    padSlot.position.set(px, 0.019, 0.096);
    consoleGroup.add(portRecess, memSlot, padSlot);
  }

  consoleGroup.add(
    consoleLower,
    consoleBody,
    discSeamRing,
    discLid,
    discEmblem,
    pwrButton,
    resetButton,
    openButton,
    consoleLed,
  );
  group.add(consoleGroup);

  // ============================================================================
  // 2B. CLASSIC LIGHT-GREY HERO GAMEPAD CONTROLLER (Directly in front of console)
  // ============================================================================
  const controllerGroup = new THREE.Group();
  controllerGroup.name = 'GameControllerHero';
  controllerGroup.position.set(0.61, 0.005, 0.31);
  controllerGroup.rotation.y = -Math.PI * 0.1 - 0.14;

  controllerGroup.add(createContactShadowMesh(0.20, 0.15, 0.48));

  const centerBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.104, 0.026, 0.064),
    retroGreyMat,
  );
  centerBody.position.set(0, 0.020, 0);
  centerBody.castShadow = true;
  controllerGroup.add(centerBody);

  for (const side of [-1, 1]) {
    const grip = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.021, 0.066, 8, 14),
      retroGreyMat,
    );
    grip.rotation.x = Math.PI / 2 - 0.12;
    grip.rotation.z = -side * 0.26;
    grip.position.set(side * 0.058, 0.018, 0.021);
    grip.castShadow = true;
    controllerGroup.add(grip);

    const bumper = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.010, 0.014),
      retroRecessMat,
    );
    bumper.position.set(side * 0.044, 0.029, -0.032);
    controllerGroup.add(bumper);
  }

  const centerDeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.044, 0.005, 0.024),
    retroDarkGreyMat,
  );
  centerDeck.position.set(0, 0.034, -0.009);
  const lightBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.044, 0.0035, 0.003),
    cyanGlowMat,
  );
  lightBar.position.set(0, 0.035, -0.024);
  controllerGroup.add(centerDeck, lightBar);

  for (const [sx, sz] of [
    [-0.024, 0.012],
    [0.024, 0.012],
  ]) {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0046, 0.0046, 0.012, 10),
      matteBlackMat,
    );
    stem.position.set(sx, 0.038, sz);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.009, 0.005, 14),
      matteBlackMat,
    );
    cap.position.set(sx, 0.045, sz);
    controllerGroup.add(stem, cap);
  }

  const dpadH = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.005, 0.0075),
    matteBlackMat,
  );
  dpadH.position.set(-0.048, 0.035, -0.006);
  const dpadV = new THREE.Mesh(
    new THREE.BoxGeometry(0.0075, 0.005, 0.022),
    matteBlackMat,
  );
  dpadV.position.set(-0.048, 0.035, -0.006);
  controllerGroup.add(dpadH, dpadV);

  const actionButtons: { offset: [number, number]; color: number }[] = [
    { offset: [0, -0.01], color: 0x34d399 },
    { offset: [0.01, 0], color: 0xe05a47 },
    { offset: [0, 0.01], color: 0x60a5fa },
    { offset: [-0.01, 0], color: 0xe879f9 },
  ];
  for (const btn of actionButtons) {
    const bMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.005, 10),
      new THREE.MeshStandardMaterial({
        color: btn.color,
        emissive: btn.color,
        emissiveIntensity: 0.25,
        roughness: 0.25,
      }),
    );
    bMesh.position.set(0.048 + btn.offset[0], 0.035, -0.006 + btn.offset[1]);
    controllerGroup.add(bMesh);
  }
  group.add(controllerGroup);

  // ============================================================================
  // 3. TERRABYTE TECHNOLOGIES GAME DESIGN PROPS
  // - Miniature 4-3-3 Soccer Tactics Board (Pro Football)
  // - Miniature Combat Racing Car with Roof Rocket Pod (Death Race)
  // - AI State Diagram & Level Balancing Sheet
  // ============================================================================
  const tacticsGroup = new THREE.Group();
  tacticsGroup.name = 'ProFootballTacticsBoard';
  tacticsGroup.position.set(-0.24, 0.006, 0.11);
  tacticsGroup.rotation.y = 0.24;

  const boardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.008, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x684831, roughness: 0.5 }),
  );
  boardFrame.position.y = 0.004;
  boardFrame.castShadow = true;

  const pitchTex = createSoccerTacticsTexture(maxAnisotropy);
  const pitchSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(0.146, 0.106),
    new THREE.MeshStandardMaterial({
      color: 0xe2e2e2,
      map: pitchTex,
      roughness: 0.84,
      metalness: 0.0,
      envMapIntensity: 0.14,
    }),
  );
  pitchSurface.rotation.x = -Math.PI / 2;
  pitchSurface.position.y = 0.0085;
  tacticsGroup.add(boardFrame, pitchSurface);
  group.add(tacticsGroup);

  // Miniature Combat Racing Vehicle (Death Race prop)
  const carGroup = new THREE.Group();
  carGroup.name = 'DeathRaceMiniVehicle';
  carGroup.position.set(0.16, 0.006, -0.02);
  carGroup.rotation.y = -0.52;

  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(0.078, 0.018, 0.042),
    terracottaMat,
  );
  chassis.position.y = 0.014;
  chassis.castShadow = true;

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(0.042, 0.014, 0.036),
    darkShellMat,
  );
  cabin.position.set(-0.004, 0.028, 0);

  // Roof-mounted twin rocket pod
  const rocketPod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.028, 10),
    matteBlackMat,
  );
  rocketPod.rotation.z = Math.PI / 2;
  rocketPod.position.set(-0.004, 0.039, 0);

  carGroup.add(chassis, cabin, rocketPod);

  for (const [wx, wz] of [
    [-0.024, -0.022],
    [0.024, -0.022],
    [-0.024, 0.022],
    [0.024, 0.022],
  ]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.009, 0.008, 12),
      matteBlackMat,
    );
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.009, wz);
    carGroup.add(wheel);
  }
  group.add(carGroup);

  // Game Level Layout & AI State Flowchart Sheet tucked beneath the mini vehicle
  const sheetMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.002, 0.095),
    new THREE.MeshStandardMaterial({ color: 0xf3ede1, roughness: 0.82 }),
  );
  sheetMesh.position.set(0.16, 0.002, -0.02);
  sheetMesh.rotation.y = -0.18;
  group.add(sheetMesh);

  // ============================================================================
  // 4. LOOPING MECHANICAL KEYBOARD TYPING WAVE + MOUSE & CONTROLLER ANIMATION
  // ============================================================================
  let currentTypingBlend = 0;
  let wasTyping = false;
  const baseMousePos = mouseGroup.position.clone();

  const updateStationAnimation = (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => {
    currentTypingBlend = THREE.MathUtils.damp(
      currentTypingBlend,
      activeTarget,
      9,
      Math.min(dt, 0.1),
    );

    if (currentTypingBlend <= 0.001) {
      if (wasTyping) {
        for (const item of animatedKeyMeshes) {
          item.mesh.position.y = keyBaseY;
        }
        rotaryKnob.rotation.y = 0;
        mouseGroup.position.copy(baseMousePos);
        wasTyping = false;
      }
      return;
    }

    wasTyping = true;

    for (let i = 0; i < animatedKeyMeshes.length; i++) {
      const { mesh, rowIdx, colIdx } = animatedKeyMeshes[i];
      // Fast typing wave + rhythmic keystrokes across the 75% mechanical keyboard
      const wave1 = Math.sin(elapsedSec * 9.5 - colIdx * 0.65 - rowIdx * 0.9);
      const wave2 = Math.sin(elapsedSec * 6.8 + colIdx * 1.15 - rowIdx * 1.4);
      const rawPress = Math.max(0, (wave1 * 0.6 + wave2 * 0.4 - 0.18) / 0.82);
      const pressDepth = rawPress * currentTypingBlend * 0.0042;
      mesh.position.y = keyBaseY - pressDepth;
    }

    rotaryKnob.rotation.y =
      Math.sin(elapsedSec * 2.8) * 0.85 * currentTypingBlend;

    // Subtle wireless gaming mouse glide on the desk mat
    mouseGroup.position.x =
      baseMousePos.x + Math.sin(elapsedSec * 3.2) * 0.014 * currentTypingBlend;
    mouseGroup.position.z =
      baseMousePos.z + Math.cos(elapsedSec * 6.4) * 0.008 * currentTypingBlend;
  };

  return { group, updateStationAnimation };
}
