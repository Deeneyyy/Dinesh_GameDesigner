import * as THREE from 'three';
import {
  createContactShadowMesh,
  createPcbTexture,
} from '../utils/materials';

export function buildElectronicsStation(maxAnisotropy = 4): {
  group: THREE.Group;
  updateStationAnimation: (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
} {
  const group = new THREE.Group();
  group.name = 'ElectronicsStation';

  group.add(createContactShadowMesh(0.56, 0.38, 0.45));

  // 1. Anti-Static Workbench Mat lying flat on the desk surface
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.004, 0.32),
    new THREE.MeshStandardMaterial({
      color: 0x1a2636,
      roughness: 0.78,
      metalness: 0.05,
    }),
  );
  matMesh.position.set(0, 0.002, 0);
  matMesh.receiveShadow = true;
  group.add(matMesh);

  // Subtle cyan perimeter border on workbench mat
  const matBorder = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.0045, 0.3),
    new THREE.MeshStandardMaterial({
      color: 0x22384f,
      emissive: 0x65d7e8,
      emissiveIntensity: 0.15,
      roughness: 0.6,
    }),
  );
  matBorder.position.set(0, 0.0022, 0);
  group.add(matBorder);

  // ============================================================================
  // 2. ARDUINO / ESP32 GREEN CIRCUIT BOARD (Lying flat on the mat)
  // ============================================================================
  const pcbGroup = new THREE.Group();
  pcbGroup.position.set(-0.085, 0.005, 0.01);

  const pcbTex = createPcbTexture(maxAnisotropy);
  const pcbBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.21, 0.01, 0.145),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pcbTex,
      roughness: 0.38,
      metalness: 0.18,
    }),
  );
  pcbBoard.position.y = 0.005;
  pcbBoard.castShadow = true;
  pcbGroup.add(pcbBoard);

  // Microcontroller IC Chip + Metallic ESP32 Wi-Fi Shield
  const mcuChip = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.012, 0.036),
    new THREE.MeshStandardMaterial({
      color: 0x15181f,
      roughness: 0.4,
      metalness: 0.2,
    }),
  );
  mcuChip.position.set(0.015, 0.014, 0.01);
  pcbGroup.add(mcuChip);

  const rfShield = new THREE.Mesh(
    new THREE.BoxGeometry(0.044, 0.014, 0.042),
    new THREE.MeshStandardMaterial({
      color: 0xc8d0d8,
      roughness: 0.22,
      metalness: 0.9,
    }),
  );
  rfShield.position.set(-0.048, 0.015, -0.012);
  pcbGroup.add(rfShield);

  // Silver USB Port on left edge
  const usbPort = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.018, 0.026),
    new THREE.MeshStandardMaterial({
      color: 0xd6dde6,
      roughness: 0.2,
      metalness: 0.92,
    }),
  );
  usbPort.position.set(-0.098, 0.016, 0.022);
  pcbGroup.add(usbPort);

  // Tactile Reset Button & Electrolytic Capacitors
  const resetBtnBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.008, 0.018),
    new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.4 }),
  );
  resetBtnBase.position.set(-0.072, 0.012, -0.038);
  const resetCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, 0.008, 10),
    new THREE.MeshStandardMaterial({ color: 0xe05a47, roughness: 0.35 }),
  );
  resetCap.position.set(-0.072, 0.018, -0.038);
  pcbGroup.add(resetBtnBase, resetCap);

  for (let c = 0; c < 2; c++) {
    const capMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.022, 12),
      new THREE.MeshStandardMaterial({
        color: 0x263242,
        roughness: 0.3,
        metalness: 0.6,
      }),
    );
    capMesh.position.set(-0.055 + c * 0.024, 0.018, 0.036);
    pcbGroup.add(capMesh);
  }

  // Gold-Colored Pin Headers (InstancedMesh of 28 gold pins along top and bottom rails)
  const headerPlasticBar1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.165, 0.012, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x14171e, roughness: 0.6 }),
  );
  headerPlasticBar1.position.set(0.01, 0.014, -0.058);
  const headerPlasticBar2 = headerPlasticBar1.clone();
  headerPlasticBar2.position.z = 0.058;
  pcbGroup.add(headerPlasticBar1, headerPlasticBar2);

  const pinCount = 28;
  const pinGeo = new THREE.BoxGeometry(0.003, 0.022, 0.003);
  const goldPinMat = new THREE.MeshStandardMaterial({
    color: 0xf2c14e,
    roughness: 0.22,
    metalness: 0.92,
  });
  const pinsInstanced = new THREE.InstancedMesh(pinGeo, goldPinMat, pinCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 14; i++) {
    const px = -0.064 + i * 0.0112;
    dummy.position.set(px, 0.02, -0.058);
    dummy.updateMatrix();
    pinsInstanced.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 0.02, 0.058);
    dummy.updateMatrix();
    pinsInstanced.setMatrixAt(14 + i, dummy.matrix);
  }
  pinsInstanced.instanceMatrix.needsUpdate = true;
  pinsInstanced.computeBoundingSphere();
  pcbGroup.add(pinsInstanced);

  // Subtle Emissive Cyan & Emerald Surface-Mount LEDs (#65D7E8)
  const ledConfigs: { pos: [number, number, number]; color: number }[] = [
    { pos: [0.068, 0.013, -0.025], color: 0x65d7e8 },
    { pos: [0.068, 0.013, 0.0], color: 0x34d399 },
    { pos: [0.068, 0.013, 0.025], color: 0x65d7e8 },
    { pos: [-0.015, 0.013, -0.032], color: 0xf5bc78 },
  ];
  for (const cfg of ledConfigs) {
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.0055, 10, 8),
      new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 2.2,
        roughness: 0.15,
      }),
    );
    led.position.set(...cfg.pos);
    pcbGroup.add(led);
  }

  group.add(pcbGroup);

  // ============================================================================
  // 3. SOLDERLESS BREADBOARD, OLED DISPLAY & SENSOR MODULE BESIDE THE PCB
  // ============================================================================
  const breadboardGroup = new THREE.Group();
  breadboardGroup.name = 'BreadboardAndOledModule';
  breadboardGroup.position.set(0.12, 0.005, 0.028);

  const bbBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.145, 0.012, 0.112),
    new THREE.MeshStandardMaterial({
      color: 0xeae6dc,
      roughness: 0.55,
      metalness: 0.02,
    }),
  );
  bbBody.position.y = 0.006;
  bbBody.castShadow = true;
  breadboardGroup.add(bbBody);

  // Mini I2C OLED Display Breakout mounted on the breadboard
  const oledPcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.056, 0.006, 0.042),
    new THREE.MeshStandardMaterial({ color: 0x143359, roughness: 0.4 }),
  );
  oledPcb.position.set(0.012, 0.016, -0.018);
  const oledScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.048, 0.028),
    new THREE.MeshStandardMaterial({
      color: 0x68bfc2,
      emissive: 0x68bfc2,
      emissiveIntensity: 1.5,
      roughness: 0.15,
    }),
  );
  oledScreen.rotation.x = -Math.PI / 2;
  oledScreen.position.set(0.012, 0.0195, -0.018);
  breadboardGroup.add(oledPcb, oledScreen);

  // Compact Ultrasonic / Telemetry Sensor Module mounted on front of breadboard
  const sensorPcb = new THREE.Mesh(
    new THREE.BoxGeometry(0.046, 0.018, 0.006),
    new THREE.MeshStandardMaterial({ color: 0x1b4d3e, roughness: 0.42 }),
  );
  sensorPcb.position.set(-0.024, 0.021, 0.036);
  for (const sx of [-0.012, 0.012]) {
    const transducer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007, 0.007, 0.009, 14).rotateX(Math.PI / 2),
      new THREE.MeshStandardMaterial({
        color: 0xd0d7e0,
        roughness: 0.25,
        metalness: 0.88,
      }),
    );
    transducer.position.set(-0.024 + sx, 0.021, 0.041);
    breadboardGroup.add(transducer);
  }
  breadboardGroup.add(sensorPcb);

  breadboardGroup.traverse((child) => {
    child.userData.inspectPropId = 'oled-breakout';
  });
  group.add(breadboardGroup);

  // ============================================================================
  // 4. SEPARATE ESP32 DEVELOPMENT BOARD (Near the Arduino & Breadboard)
  // Includes:
  // - Dark-green PCB
  // - Metallic Wi-Fi shield + PCB trace antenna
  // - Micro-USB connector
  // - Dual rows of gold header pins
  // - Small Reset (EN) and Boot buttons
  // - Voltage regulator & turquoise status LED (#68BFC2)
  // ============================================================================
  const esp32Group = new THREE.Group();
  esp32Group.name = 'ESP32DevBoardModule';
  esp32Group.position.set(0.035, 0.005, -0.092);
  esp32Group.rotation.y = -0.08;

  const espW = 0.104;
  const espD = 0.052;
  const espH = 0.007;

  const espPcbMat = new THREE.MeshStandardMaterial({
    color: 0x123d2a, // Recognizable dark-green ESP32 solder-mask PCB
    roughness: 0.36,
    metalness: 0.18,
  });

  const espPcb = new THREE.Mesh(
    new THREE.BoxGeometry(espW, espH, espD),
    espPcbMat,
  );
  espPcb.position.y = espH / 2 + 0.004;
  espPcb.castShadow = true;
  esp32Group.add(espPcb);

  // Metallic ESP-WROOM-32 Wi-Fi & Bluetooth RF Shield Can
  const espWifiShield = new THREE.Mesh(
    new THREE.BoxGeometry(0.036, 0.009, 0.032),
    new THREE.MeshStandardMaterial({
      color: 0xd0d7e0,
      roughness: 0.2,
      metalness: 0.92,
    }),
  );
  espWifiShield.position.set(0.022, espH + 0.008, 0);
  esp32Group.add(espWifiShield);

  // Dark PCB meandering antenna zone at the right edge (+X)
  const antennaZone = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.002, 0.032),
    new THREE.MeshStandardMaterial({
      color: 0x0d1f17,
      roughness: 0.45,
    }),
  );
  antennaZone.position.set(0.045, espH + 0.0045, 0);
  const goldTraceAntenna = new THREE.Mesh(
    new THREE.BoxGeometry(0.007, 0.0025, 0.024),
    goldPinMat,
  );
  goldTraceAntenna.position.set(0.045, espH + 0.005, 0);
  esp32Group.add(antennaZone, goldTraceAntenna);

  // Silver Micro-USB / USB-C Connector on left edge (-X)
  const espUsb = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.009, 0.016),
    new THREE.MeshStandardMaterial({
      color: 0xd8dfe8,
      roughness: 0.2,
      metalness: 0.92,
    }),
  );
  espUsb.position.set(-espW / 2 + 0.004, espH + 0.007, 0);
  esp32Group.add(espUsb);

  // CP2102 UART bridge chip & LDO voltage regulator
  const uartChip = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.004, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.4 }),
  );
  uartChip.position.set(-0.016, espH + 0.005, -0.006);
  const ldoReg = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.005, 0.009),
    new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.4 }),
  );
  ldoReg.position.set(-0.014, espH + 0.005, 0.01);
  esp32Group.add(uartChip, ldoReg);

  // Small Tactile Reset (EN) and BOOT Buttons Flanking the USB Port
  for (const bz of [-0.015, 0.015]) {
    const btnHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.004, 0.006),
      new THREE.MeshStandardMaterial({ color: 0xd8dde4, roughness: 0.35 }),
    );
    btnHousing.position.set(-0.036, espH + 0.0055, bz);
    const btnPlunger = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0022, 0.0022, 0.003, 8),
      new THREE.MeshStandardMaterial({ color: 0x1d222a, roughness: 0.5 }),
    );
    btnPlunger.position.set(-0.036, espH + 0.008, bz);
    esp32Group.add(btnHousing, btnPlunger);
  }

  // Dual rows of 15 Header Pins (30 pins total) on the ESP32 module
  const espPinInstanced = new THREE.InstancedMesh(pinGeo, goldPinMat, 30);
  for (let i = 0; i < 15; i++) {
    const px = -0.042 + i * 0.006;
    dummy.position.set(px, 0.012, -0.021);
    dummy.updateMatrix();
    espPinInstanced.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px, 0.012, 0.021);
    dummy.updateMatrix();
    espPinInstanced.setMatrixAt(15 + i, dummy.matrix);
  }
  espPinInstanced.instanceMatrix.needsUpdate = true;
  espPinInstanced.computeBoundingSphere();
  esp32Group.add(espPinInstanced);

  // Subtle Turquoise Status LED on the ESP32 board (#68BFC2)
  const espStatusLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.0038, 10, 8),
    new THREE.MeshStandardMaterial({
      color: 0x68bfc2,
      emissive: 0x68bfc2,
      emissiveIntensity: 2.1,
      roughness: 0.15,
    }),
  );
  espStatusLed.position.set(-0.028, espH + 0.006, 0.014);
  esp32Group.add(espStatusLed);

  esp32Group.traverse((child) => {
    child.userData.inspectPropId = 'esp32-module';
  });
  group.add(esp32Group);

  // ============================================================================
  // 5. ORGANIZED CURVED JUMPER WIRES (Red, Black, Yellow, Blue, Green)
  // Physically terminating at pin headers & breadboard sockets with crimp housings
  // ============================================================================
  const wiresGroup = new THREE.Group();
  wiresGroup.name = 'ElectronicsJumperWires';

  const wireSpecs: {
    points: [number, number, number][];
    color: number;
  }[] = [
    // 1. RED (3.3V Power: ESP32 bottom rail -> Breadboard top power rail)
    {
      points: [
        [0.005, 0.016, -0.071],
        [0.045, 0.058, -0.052],
        [0.088, 0.017, -0.018],
      ],
      color: 0xe04f3e, // Red
    },
    // 2. BLACK (GND: ESP32 bottom rail -> Breadboard ground rail)
    {
      points: [
        [0.017, 0.016, -0.071],
        [0.058, 0.052, -0.042],
        [0.102, 0.017, -0.018],
      ],
      color: 0x1d222a, // Black
    },
    // 3. YELLOW (I2C SCL: ESP32 -> OLED Display on Breadboard)
    {
      points: [
        [0.035, 0.016, -0.071],
        [0.082, 0.068, -0.035],
        [0.125, 0.017, -0.005],
      ],
      color: 0xf4d03f, // Yellow
    },
    // 4. BLUE (I2C SDA: ESP32 -> OLED Display on Breadboard)
    {
      points: [
        [0.047, 0.016, -0.071],
        [0.095, 0.064, -0.022],
        [0.138, 0.017, -0.005],
      ],
      color: 0x3b82f6, // Blue
    },
    // 5. GREEN (UART / Telemetry Signal: Main Arduino PCB -> ESP32 top rail)
    {
      points: [
        [-0.062, 0.022, -0.048],
        [-0.025, 0.066, -0.085],
        [0.012, 0.016, -0.112],
      ],
      color: 0x34d399, // Green
    },
    // 6. RED (5V Bus: Main Arduino PCB -> Breadboard sensor rail)
    {
      points: [
        [-0.038, 0.022, 0.068],
        [0.025, 0.074, 0.055],
        [0.082, 0.017, 0.046],
      ],
      color: 0xe04f3e, // Red
    },
    // 7. BLACK (Common GND: Main Arduino PCB -> Breadboard sensor ground)
    {
      points: [
        [-0.016, 0.022, 0.068],
        [0.042, 0.066, 0.062],
        [0.098, 0.017, 0.046],
      ],
      color: 0x1d222a, // Black
    },
    // 8. BLUE (Echo / Trigger loop resting along the mat edge into Sensor)
    {
      points: [
        [0.006, 0.022, 0.068],
        [0.055, 0.014, 0.112],
        [0.112, 0.017, 0.056],
      ],
      color: 0x3b82f6, // Blue low-slung mat loop
    },
  ];

  const dupontHousingGeo = new THREE.BoxGeometry(0.0055, 0.011, 0.0055);
  const dupontHousingMat = new THREE.MeshStandardMaterial({
    color: 0x181c22,
    roughness: 0.55,
  });

  for (const w of wireSpecs) {
    const curve = new THREE.CatmullRomCurve3(
      w.points.map((pt) => new THREE.Vector3(...pt)),
    );
    const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.0024, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: w.color,
      roughness: 0.34,
      metalness: 0.06,
    });
    const wireMesh = new THREE.Mesh(tubeGeo, tubeMat);
    wireMesh.castShadow = true;
    wiresGroup.add(wireMesh);

    // Physical DuPont crimp connector housings at both ends so wires terminate cleanly
    const startPin = new THREE.Mesh(dupontHousingGeo, dupontHousingMat);
    startPin.position.set(...w.points[0]);
    const endPin = new THREE.Mesh(dupontHousingGeo, dupontHousingMat);
    endPin.position.set(...w.points[w.points.length - 1]);
    wiresGroup.add(startPin, endPin);
  }

  wiresGroup.traverse((child) => {
    child.userData.inspectPropId = 'jumper-wires';
  });
  group.add(wiresGroup);

  const resetCapBaseY = resetCap.position.y;
  const oledBaseY = oledScreen.position.y;
  let currentBlend = 0;
  const updateStationAnimation = (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => {
    const lambda = activeTarget > currentBlend ? 10 : 7;
    currentBlend = THREE.MathUtils.damp(currentBlend, activeTarget, lambda, dt);
    if (currentBlend < 0.001 && activeTarget === 0) {
      currentBlend = 0;
      resetCap.position.y = resetCapBaseY;
      oledScreen.position.y = oledBaseY;
      esp32Group.position.y = 0.005;
      return;
    }

    const pressWave = Math.max(0, Math.sin(elapsedSec * 5.0));
    resetCap.position.y = resetCapBaseY - pressWave * 0.0032 * currentBlend;
    oledScreen.position.y =
      oledBaseY + Math.sin(elapsedSec * 4.2) * 0.0012 * currentBlend;
    esp32Group.position.y =
      0.005 + (Math.sin(elapsedSec * 3.8 + 1.1) * 0.5 + 0.5) * 0.004 * currentBlend;
  };

  return { group, updateStationAnimation };
}
