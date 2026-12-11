import * as THREE from 'three';
import { designTokensHex } from '../theme/designTokens';
import { createContactShadowMesh } from '../utils/materials';

/**
 * PART 11 — SELF-HOSTING: Personal Home NAS Setup
 * - Compact 4-bay personal NAS enclosure in dark slate matte finish
 * - Subtle side ventilation louvers and small status LEDs
 * - Two external 2.5" hard disks lying nearby
 * - One sleek aluminum portable NVMe SSD with curved USB-C cable
 * - Visible Gigabit network cable & storage label notebook
 */
export function buildServerRackStation(): {
  group: THREE.Group;
  updateStationAnimation: (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
} {
  const group = new THREE.Group();
  group.name = 'PersonalNasStation';

  group.add(createContactShadowMesh(0.46, 0.34, 0.48));

  const nasShellMat = new THREE.MeshStandardMaterial({
    color: 0x202630,
    roughness: 0.56,
    metalness: 0.24,
    envMapIntensity: 0.34,
  });

  const nasBayMat = new THREE.MeshStandardMaterial({
    color: 0x161b23,
    roughness: 0.60,
    metalness: 0.22,
    envMapIntensity: 0.32,
  });

  const warmGreyMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.borderSubtle,
    roughness: 0.58,
    metalness: 0.22,
    envMapIntensity: 0.32,
  });

  const brushedAluminumMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.metalAccent,
    roughness: 0.26,
    metalness: 0.82,
  });

  const terracottaAccentMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.accentSecondary,
    roughness: 0.64,
    metalness: 0.06,
    envMapIntensity: 0.26,
  });

  const cyanLedMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.accentPrimary,
    emissive: designTokensHex.accentPrimary,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });

  const amberLedMat = new THREE.MeshStandardMaterial({
    color: designTokensHex.warmLight,
    emissive: designTokensHex.warmLight,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  // ============================================================================
  // 1. COMPACT 4-BAY PERSONAL NAS ENCLOSURE (Grounded at [-0.05, 0, -0.01])
  // ============================================================================
  const nasGroup = new THREE.Group();
  nasGroup.name = 'Personal4BayNAS';
  nasGroup.position.set(-0.05, 0, -0.01);

  const nasW = 0.185;
  const nasH = 0.155;
  const nasD = 0.205;
  const footH = 0.008;

  // 4 soft rubber isolation feet
  for (const [fx, fz] of [
    [-0.07, -0.08],
    [0.07, -0.08],
    [-0.07, 0.08],
    [0.07, 0.08],
  ]) {
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.014, footH, 12),
      nasBayMat,
    );
    foot.position.set(fx, footH / 2, fz);
    nasGroup.add(foot);
  }

  // Main rounded-feel NAS enclosure body
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(nasW, nasH, nasD),
    nasShellMat,
  );
  chassis.position.set(0, footH + nasH / 2, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  nasGroup.add(chassis);

  // Subtle recessed front bezel frame
  const frontZ = nasD / 2 + 0.001;
  const bezelPlate = new THREE.Mesh(
    new THREE.BoxGeometry(nasW - 0.014, nasH - 0.016, 0.004),
    warmGreyMat,
  );
  bezelPlate.position.set(0, footH + nasH / 2, nasD / 2);
  nasGroup.add(bezelPlate);

  // 4 Vertical Drive Bay Trays with finger latches and individual status LEDs
  const bayCount = 4;
  const bayW = 0.032;
  const bayH = nasH - 0.032;
  const bayTrays: { door: THREE.Mesh; latch: THREE.Mesh; baseZ: number }[] = [];
  for (let b = 0; b < bayCount; b++) {
    const bx = -0.042 + b * 0.036;
    const bayDoor = new THREE.Mesh(
      new THREE.BoxGeometry(bayW, bayH, 0.006),
      nasBayMat,
    );
    const doorBaseZ = frontZ + 0.002;
    bayDoor.position.set(bx, footH + nasH / 2, doorBaseZ);

    // Bottom pull latch with subtle metallic accent
    const latch = new THREE.Mesh(
      new THREE.BoxGeometry(bayW - 0.006, 0.014, 0.008),
      brushedAluminumMat,
    );
    latch.position.set(bx, footH + 0.028, frontZ + 0.003);

    // Micro ventilation slots along top of bay door
    const ventSlot = new THREE.Mesh(
      new THREE.BoxGeometry(bayW - 0.008, 0.005, 0.007),
      nasShellMat,
    );
    ventSlot.position.set(bx, footH + nasH - 0.026, frontZ + 0.0025);

    // Tiny activity status LED on each drive bay
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.0028, 8, 8),
      b === 3 ? amberLedMat : cyanLedMat,
    );
    led.position.set(bx + 0.009, footH + nasH - 0.036, frontZ + 0.005);

    bayTrays.push({ door: bayDoor, latch, baseZ: doorBaseZ });
    nasGroup.add(bayDoor, latch, ventSlot, led);
  }

  // Right-hand control strip on NAS front (Power button, USB 3.2 copy port, LAN status LED)
  const rightStripX = 0.074;
  const pwrBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0055, 0.0055, 0.006, 12),
    cyanLedMat,
  );
  pwrBtn.rotation.x = Math.PI / 2;
  pwrBtn.position.set(rightStripX, footH + nasH * 0.65, frontZ + 0.003);

  const frontUsb = new THREE.Mesh(
    new THREE.BoxGeometry(0.007, 0.014, 0.006),
    brushedAluminumMat,
  );
  frontUsb.position.set(rightStripX, footH + nasH * 0.34, frontZ + 0.002);
  nasGroup.add(pwrBtn, frontUsb);

  // Subtle side ventilation louvers on left & right walls of NAS
  for (const side of [-1, 1]) {
    for (let v = 0; v < 5; v++) {
      const louver = new THREE.Mesh(
        new THREE.BoxGeometry(0.003, 0.005, 0.12),
        nasBayMat,
      );
      louver.position.set(
        side * (nasW / 2 + 0.001),
        footH + 0.045 + v * 0.018,
        -0.01,
      );
      nasGroup.add(louver);
    }
  }

  group.add(nasGroup);

  // ============================================================================
  // 2. TWO EXTERNAL 2.5" PORTABLE HARD DISKS LYING NEARBY (Right of NAS)
  // ============================================================================
  const extDrivesGroup = new THREE.Group();
  extDrivesGroup.name = 'ExternalHardDisks';
  extDrivesGroup.position.set(0.10, 0, 0.02);

  // Drive 1: Lying flat on desk with terracotta bumper sleeve
  const hdd1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.082, 0.016, 0.118),
    nasBayMat,
  );
  hdd1.position.set(0, 0.008, 0);
  hdd1.rotation.y = -0.14;
  hdd1.castShadow = true;

  const hdd1Bumper = new THREE.Mesh(
    new THREE.BoxGeometry(0.086, 0.012, 0.122),
    terracottaAccentMat,
  );
  hdd1Bumper.position.set(0, 0.008, 0);
  hdd1Bumper.rotation.y = -0.14;

  // Drive 2: Stacked at a natural slight angle on top of Drive 1
  const hdd2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.015, 0.115),
    warmGreyMat,
  );
  hdd2.position.set(0.006, 0.0235, -0.004);
  hdd2.rotation.y = 0.08;
  hdd2.castShadow = true;

  const hdd2Led = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.003, 0.004),
    amberLedMat,
  );
  hdd2Led.position.set(0.024, 0.0315, 0.044);
  hdd2Led.rotation.y = 0.08;

  extDrivesGroup.add(hdd1, hdd1Bumper, hdd2, hdd2Led);
  group.add(extDrivesGroup);

  // ============================================================================
  // 3. ONE SLEEK PORTABLE NVMe SSD IN FOREGROUND + CURVED USB-C CABLE
  // ============================================================================
  const ssdGroup = new THREE.Group();
  ssdGroup.name = 'PortableNvmeSSD';
  ssdGroup.position.set(0.06, 0, 0.115);
  ssdGroup.rotation.y = 0.32;

  const ssdBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.054, 0.009, 0.092),
    brushedAluminumMat,
  );
  ssdBody.position.y = 0.0045;
  ssdBody.castShadow = true;

  const ssdTopAccent = new THREE.Mesh(
    new THREE.BoxGeometry(0.046, 0.002, 0.082),
    nasShellMat,
  );
  ssdTopAccent.position.y = 0.0095;

  const ssdLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.0025, 8, 8),
    cyanLedMat,
  );
  ssdLed.position.set(0.016, 0.01, -0.034);
  ssdGroup.add(ssdBody, ssdTopAccent, ssdLed);
  group.add(ssdGroup);

  // Curved USB-C Cable connecting Portable SSD to NAS Front USB Port
  const usbCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.045, 0.006, 0.072),
    new THREE.Vector3(0.055, 0.012, 0.095),
    new THREE.Vector3(0.024, 0.058, 0.105),
  ]);
  const usbCable = new THREE.Mesh(
    new THREE.TubeGeometry(usbCurve, 16, 0.0024, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.45 }),
  );
  group.add(usbCable);

  // ============================================================================
  // 4. VISIBLE NETWORK CABLE & STORAGE ACCESSORY CADDY
  // ============================================================================
  const lanCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.032, -0.11),
    new THREE.Vector3(-0.11, 0.012, -0.08),
    new THREE.Vector3(-0.12, 0.008, -0.15),
  ]);
  const lanCable = new THREE.Mesh(
    new THREE.TubeGeometry(lanCurve, 18, 0.0034, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x68bfc2, roughness: 0.38 }),
  );
  lanCable.castShadow = true;
  group.add(lanCable);

  // Small wooden microSD / USB flash drive organizer block on the left of NAS
  const caddyBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.056, 0.018, 0.046),
    new THREE.MeshStandardMaterial({ color: 0x684831, roughness: 0.55 }),
  );
  caddyBlock.position.set(-0.115, 0.009, 0.04);
  caddyBlock.rotation.y = 0.14;
  caddyBlock.castShadow = true;

  for (let u = 0; u < 2; u++) {
    const usbStick = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.022, 0.006),
      u === 0 ? brushedAluminumMat : terracottaAccentMat,
    );
    usbStick.position.set(-0.125 + u * 0.020, 0.022, 0.04);
    group.add(usbStick);
  }
  group.add(caddyBlock);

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
      for (const tray of bayTrays) {
        tray.door.position.z = tray.baseZ;
        tray.latch.position.z = tray.baseZ + 0.001;
      }
      return;
    }

    for (let i = 0; i < bayTrays.length; i++) {
      const tray = bayTrays[i];
      const slideWave = Math.max(0, Math.sin(elapsedSec * 2.8 - i * 0.9));
      const slideZ = slideWave * 0.014 * currentBlend;
      tray.door.position.z = tray.baseZ + slideZ;
      tray.latch.position.z = tray.baseZ + 0.001 + slideZ;
    }
  };

  return { group, updateStationAnimation };
}
