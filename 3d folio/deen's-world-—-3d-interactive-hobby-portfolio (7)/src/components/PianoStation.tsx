import * as THREE from 'three';
import { createContactShadowMesh } from '../utils/materials';

export function buildPianoStation(): {
  group: THREE.Group;
  updateStationAnimation: (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
} {
  const group = new THREE.Group();
  group.name = 'PianoStation';

  group.add(createContactShadowMesh(0.72, 0.3, 0.46));

  const chassisBlackMat = new THREE.MeshStandardMaterial({
    color: 0x161920,
    roughness: 0.62,
    metalness: 0.16,
    envMapIntensity: 0.32,
  });

  const walnutCheekMat = new THREE.MeshStandardMaterial({
    color: 0x7e482b,
    roughness: 0.66,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });

  const tealFrontTrimMat = new THREE.MeshStandardMaterial({
    color: 0x168088,
    roughness: 0.64,
    metalness: 0.04,
    envMapIntensity: 0.26,
  });

  const ivoryKeyMat = new THREE.MeshStandardMaterial({
    color: 0xf6f2e8,
    roughness: 0.52,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });

  const ebonyKeyMat = new THREE.MeshStandardMaterial({
    color: 0x12141a,
    roughness: 0.56,
    metalness: 0.04,
    envMapIntensity: 0.28,
  });

  // ============================================================================
  // 1. COMPACT DIGITAL KEYBOARD BASE (Aligned parallel to the desk edge)
  // ============================================================================
  const kbWidth = 0.64;
  const kbDepth = 0.22;
  const baseHeight = 0.036;

  // Lower keybed tray with Peacock Teal front accent lip (+Z face)
  const keybedBase = new THREE.Mesh(
    new THREE.BoxGeometry(kbWidth, baseHeight, kbDepth),
    [
      chassisBlackMat,
      chassisBlackMat,
      chassisBlackMat,
      chassisBlackMat,
      tealFrontTrimMat,
      chassisBlackMat,
    ],
  );
  keybedBase.position.set(0, baseHeight / 2, 0);
  keybedBase.castShadow = true;
  keybedBase.receiveShadow = true;
  group.add(keybedBase);

  // Rear elevated control panel housing
  const rearPanel = new THREE.Mesh(
    new THREE.BoxGeometry(kbWidth, 0.028, 0.085),
    chassisBlackMat,
  );
  rearPanel.position.set(0, baseHeight + 0.014, -kbDepth / 2 + 0.0425);
  rearPanel.castShadow = true;
  group.add(rearPanel);

  // Left controller block (housing pitch & modulation wheels)
  const leftCheekBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.072, 0.024, kbDepth - 0.085),
    chassisBlackMat,
  );
  leftCheekBlock.position.set(
    -kbWidth / 2 + 0.036,
    baseHeight + 0.012,
    0.0425,
  );
  group.add(leftCheekBlock);

  // Warm Walnut End-Cheeks flanking left and right sides
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.066, kbDepth + 0.008),
      walnutCheekMat,
    );
    cheek.position.set(side * (kbWidth / 2 + 0.009), 0.033, 0);
    cheek.castShadow = true;
    group.add(cheek);
  }

  // ============================================================================
  // 2. WHITE PIANO KEYS (21 keys on the exact same horizontal plane Y = 0.043)
  // ============================================================================
  const numOctaves = 3;
  const whiteKeysPerOctave = 7;
  const totalWhiteKeys = numOctaves * whiteKeysPerOctave; // 21 white keys

  const keybedStartX = -kbWidth / 2 + 0.082;
  const keybedSpanW = kbWidth - 0.092;
  const whiteKeyStep = keybedSpanW / totalWhiteKeys;
  const whiteKeyW = whiteKeyStep - 0.0022;
  const whiteKeyH = 0.014;
  const whiteKeyD = 0.118;
  const whiteKeyY = baseHeight + whiteKeyH / 2; // 0.043 (single uniform plane!)
  const whiteKeyZ = kbDepth / 2 - whiteKeyD / 2 - 0.006;

  const whiteKeyGeo = new THREE.BoxGeometry(whiteKeyW, whiteKeyH, whiteKeyD);
  const whiteKeysInstanced = new THREE.InstancedMesh(
    whiteKeyGeo,
    ivoryKeyMat,
    totalWhiteKeys,
  );
  whiteKeysInstanced.name = 'PianoWhiteKeysInstanced';
  whiteKeysInstanced.castShadow = true;
  whiteKeysInstanced.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const whiteKeyXCoords: number[] = [];
  for (let i = 0; i < totalWhiteKeys; i++) {
    const kx = keybedStartX + (i + 0.5) * whiteKeyStep;
    whiteKeyXCoords.push(kx);
    dummy.position.set(kx, whiteKeyY, whiteKeyZ);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    whiteKeysInstanced.setMatrixAt(i, dummy.matrix);
  }
  whiteKeysInstanced.instanceMatrix.needsUpdate = true;
  whiteKeysInstanced.computeBoundingSphere();
  group.add(whiteKeysInstanced);

  // ============================================================================
  // 3. BLACK KEYS IN EXACT MUSICAL GROUPING (2-3-2-3-2-3 pattern across 3 octaves)
  // ============================================================================
  const blackKeyBoundaryOffsets = [1, 2, 4, 5, 6];
  const totalBlackKeys = numOctaves * blackKeyBoundaryOffsets.length; // 15 black keys

  const blackKeyW = whiteKeyW * 0.58;
  const blackKeyH = 0.014;
  const blackKeyD = whiteKeyD * 0.62;
  const blackKeyY = whiteKeyY + 0.009;
  const blackKeyZ = whiteKeyZ - (whiteKeyD - blackKeyD) / 2 - 0.002;

  const blackKeyGeo = new THREE.BoxGeometry(blackKeyW, blackKeyH, blackKeyD);
  const blackKeysInstanced = new THREE.InstancedMesh(
    blackKeyGeo,
    ebonyKeyMat,
    totalBlackKeys,
  );
  blackKeysInstanced.name = 'PianoBlackKeysInstanced';
  blackKeysInstanced.castShadow = true;

  const blackKeyXCoords: number[] = [];
  let bIdx = 0;
  for (let oct = 0; oct < numOctaves; oct++) {
    for (const boundary of blackKeyBoundaryOffsets) {
      const kx = keybedStartX + (oct * 7 + boundary) * whiteKeyStep;
      blackKeyXCoords.push(kx);
      dummy.position.set(kx, blackKeyY, blackKeyZ);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      blackKeysInstanced.setMatrixAt(bIdx++, dummy.matrix);
    }
  }
  blackKeysInstanced.instanceMatrix.needsUpdate = true;
  blackKeysInstanced.computeBoundingSphere();
  group.add(blackKeysInstanced);

  // Felt red dust strip along the top edge of the keys
  const redFeltStrip = new THREE.Mesh(
    new THREE.BoxGeometry(keybedSpanW, 0.003, 0.006),
    new THREE.MeshStandardMaterial({ color: 0x8f2424, roughness: 0.9 }),
  );
  redFeltStrip.position.set(
    keybedStartX + keybedSpanW / 2,
    whiteKeyY + whiteKeyH / 2 + 0.001,
    whiteKeyZ - whiteKeyD / 2 + 0.002,
  );
  group.add(redFeltStrip);

  // ============================================================================
  // 4. CONTROL PANEL: OLED DISPLAY, ROTARY KNOBS, PADS & SHEET MUSIC STAND
  // ============================================================================
  const wheels: THREE.Mesh[] = [];
  for (let w = 0; w < 2; w++) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.008, 14),
      ebonyKeyMat,
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(-kbWidth / 2 + 0.026 + w * 0.018, baseHeight + 0.024, 0.04);
    wheels.push(wheel);
    group.add(wheel);
  }

  // Glowing Amber/Cyan Synth OLED Screen on top panel
  const displayScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.085, 0.032),
    new THREE.MeshStandardMaterial({
      color: 0xf5bc78,
      emissive: 0xf5bc78,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    }),
  );
  displayScreen.rotation.x = -Math.PI / 2;
  displayScreen.position.set(-0.04, baseHeight + 0.029, -kbDepth / 2 + 0.042);
  group.add(displayScreen);

  // 6 Rotary Encoder Knobs on the right of the control panel
  const knobMat = new THREE.MeshStandardMaterial({
    color: 0x2c3340,
    roughness: 0.35,
    metalness: 0.6,
  });
  for (let k = 0; k < 6; k++) {
    const knob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.009, 0.012, 12),
      knobMat,
    );
    knob.position.set(
      0.045 + k * 0.034,
      baseHeight + 0.034,
      -kbDepth / 2 + 0.042,
    );
    group.add(knob);
  }

  // ============================================================================
  // 5. LOOPING PIANO KEY DEPRESSION ANIMATION (ARPEGGIO WAVE + CHORD PULSES)
  // ============================================================================
  let currentPlayBlend = 0;
  let wasPlaying = false;

  const updateStationAnimation = (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => {
    currentPlayBlend = THREE.MathUtils.damp(
      currentPlayBlend,
      activeTarget,
      9,
      Math.min(dt, 0.1),
    );

    if (currentPlayBlend <= 0.001) {
      if (wasPlaying) {
        for (let i = 0; i < totalWhiteKeys; i++) {
          dummy.position.set(whiteKeyXCoords[i], whiteKeyY, whiteKeyZ);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          whiteKeysInstanced.setMatrixAt(i, dummy.matrix);
        }
        whiteKeysInstanced.instanceMatrix.needsUpdate = true;

        for (let b = 0; b < totalBlackKeys; b++) {
          dummy.position.set(blackKeyXCoords[b], blackKeyY, blackKeyZ);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          blackKeysInstanced.setMatrixAt(b, dummy.matrix);
        }
        blackKeysInstanced.instanceMatrix.needsUpdate = true;
        wasPlaying = false;
      }
      return;
    }

    wasPlaying = true;

    for (let i = 0; i < totalWhiteKeys; i++) {
      // Sweeping arpeggio wave + triad chord pulse so multiple keys visibly press down & release in a loop
      const wave1 = Math.sin(elapsedSec * 6.5 - i * 0.58);
      const wave2 = Math.sin(elapsedSec * 4.2 + (i % 7) * 0.95);
      const rawPress = Math.max(0, (wave1 * 0.65 + wave2 * 0.35 - 0.15) / 0.85);
      const press = rawPress * currentPlayBlend;

      const dropY = press * 0.0055;
      const tiltX = press * 0.075;
      dummy.position.set(whiteKeyXCoords[i], whiteKeyY - dropY, whiteKeyZ);
      dummy.rotation.set(tiltX, 0, 0);
      dummy.updateMatrix();
      whiteKeysInstanced.setMatrixAt(i, dummy.matrix);
    }
    whiteKeysInstanced.instanceMatrix.needsUpdate = true;

    for (let b = 0; b < totalBlackKeys; b++) {
      const wave = Math.sin(elapsedSec * 5.8 - b * 0.75 + 1.2);
      const rawPress = Math.max(0, (wave - 0.25) / 0.75);
      const press = rawPress * currentPlayBlend;

      const dropY = press * 0.0045;
      const tiltX = press * 0.06;
      dummy.position.set(blackKeyXCoords[b], blackKeyY - dropY, blackKeyZ);
      dummy.rotation.set(tiltX, 0, 0);
      dummy.updateMatrix();
      blackKeysInstanced.setMatrixAt(b, dummy.matrix);
    }
    blackKeysInstanced.instanceMatrix.needsUpdate = true;

    if (wheels[0]) {
      wheels[0].rotation.x = Math.sin(elapsedSec * 3.4) * 0.35 * currentPlayBlend;
    }
    if (wheels[1]) {
      wheels[1].rotation.x = Math.cos(elapsedSec * 2.6) * 0.28 * currentPlayBlend;
    }
  };

  return { group, updateStationAnimation };
}
