import * as THREE from 'three';
import { createContactShadowMesh } from '../utils/materials';

export function buildPhotographyStation(): {
  group: THREE.Group;
  updateStationAnimation: (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
} {
  const group = new THREE.Group();
  group.name = 'PhotographyStation';

  group.add(createContactShadowMesh(0.38, 0.28, 0.48));

  const magnesiumBodyMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e26,
    roughness: 0.42,
    metalness: 0.48,
  });

  const leatherGripMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    roughness: 0.82,
    metalness: 0.08,
  });

  const brushedSilverMat = new THREE.MeshStandardMaterial({
    color: 0xd0d6de,
    roughness: 0.24,
    metalness: 0.88,
  });

  const goldRingMat = new THREE.MeshStandardMaterial({
    color: 0xe2b055,
    roughness: 0.26,
    metalness: 0.9,
  });

  const opticalLensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x183854,
    emissive: 0x0c2438,
    emissiveIntensity: 0.35,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 0.95,
  });

  // ============================================================================
  // 1. COMPACT MIRRORLESS / DSLR CAMERA BODY (Facing +Z outward toward viewer)
  // ============================================================================
  const cameraAssembly = new THREE.Group();
  cameraAssembly.position.set(-0.045, 0, 0.01);

  // Main angular magnesium body chassis
  const bodyW = 0.175;
  const bodyH = 0.115;
  const bodyD = 0.068;

  const mainBody = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW, bodyH, bodyD),
    magnesiumBodyMat,
  );
  mainBody.position.set(0, bodyH / 2, 0);
  mainBody.castShadow = true;
  cameraAssembly.add(mainBody);

  // Silver vintage top-plate accent
  const topPlate = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW + 0.002, 0.022, bodyD + 0.002),
    brushedSilverMat,
  );
  topPlate.position.set(0, bodyH - 0.01, 0);
  cameraAssembly.add(topPlate);

  // Right-hand ergonomic grip (viewer's left side of camera front, -X local)
  const handGrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, bodyH - 0.006, 14),
    leatherGripMat,
  );
  handGrip.position.set(-bodyW / 2 + 0.018, bodyH / 2, bodyD / 2 + 0.012);
  handGrip.castShadow = true;
  cameraAssembly.add(handGrip);

  // Angular EVF / Pentaprism Viewfinder Housing on top center
  const prismHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.064, 0.034, 0.064),
    magnesiumBodyMat,
  );
  prismHousing.position.set(0, bodyH + 0.015, -0.002);
  const hotShoe = new THREE.Mesh(
    new THREE.BoxGeometry(0.026, 0.005, 0.026),
    brushedSilverMat,
  );
  hotShoe.position.set(0, bodyH + 0.034, -0.002);
  cameraAssembly.add(prismHousing, hotShoe);

  // Top Control Dials & Shutter Button with Red Dot
  const modeDial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.014, 16),
    brushedSilverMat,
  );
  modeDial.position.set(0.052, bodyH + 0.007, 0);

  const exposureDial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.013, 0.012, 14),
    magnesiumBodyMat,
  );
  exposureDial.position.set(-0.048, bodyH + 0.006, -0.008);

  const shutterButton = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.009, 0.009, 12),
    brushedSilverMat,
  );
  shutterButton.position.set(-0.062, bodyH + 0.005, 0.022);

  const redRecDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0035, 0.0035, 0.004, 10),
    new THREE.MeshStandardMaterial({ color: 0xe05a47, roughness: 0.3 }),
  );
  redRecDot.position.set(-0.042, bodyH + 0.003, 0.02);

  cameraAssembly.add(modeDial, exposureDial, shutterButton, redRecDot);

  // ============================================================================
  // 2. PROMINENT CYLINDRICAL TELEPHOTO LENS (Pointing +Z along camera body axis)
  // ============================================================================
  const lensGroup = new THREE.Group();
  lensGroup.position.set(0.008, bodyH * 0.48, bodyD / 2);

  // Silver bayonet mount ring
  const mountRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.012, 24),
    brushedSilverMat,
  );
  mountRing.rotation.x = Math.PI / 2;
  mountRing.position.z = 0.006;

  // Main barrel section
  const barrel1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.042, 0.055, 24),
    magnesiumBodyMat,
  );
  barrel1.rotation.x = Math.PI / 2;
  barrel1.position.z = 0.038;
  barrel1.castShadow = true;

  // Ribbed focus ring
  const focusRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.043, 0.043, 0.028, 24),
    leatherGripMat,
  );
  focusRing.rotation.x = Math.PI / 2;
  focusRing.position.z = 0.068;

  // Gold luxury prime lens accent band
  const goldBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0435, 0.0435, 0.006, 24),
    goldRingMat,
  );
  goldBand.rotation.x = Math.PI / 2;
  goldBand.position.z = 0.088;

  // Front hood barrel
  const frontHood = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.042, 0.028, 24),
    magnesiumBodyMat,
  );
  frontHood.rotation.x = Math.PI / 2;
  frontHood.position.z = 0.104;

  // Convex Front Optical Glass Element with cyan/sapphire coating reflection
  const glassElement = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 20, 14),
    opticalLensGlassMat,
  );
  glassElement.scale.set(1, 1, 0.28);
  glassElement.position.z = 0.112;

  lensGroup.add(mountRing, barrel1, focusRing, goldBand, frontHood, glassElement);
  cameraAssembly.add(lensGroup);

  group.add(cameraAssembly);

  // ============================================================================
  // 3. SPARE 50MM PRIME LENS STANDING UPRIGHT BESIDE CAMERA
  // ============================================================================
  const spareLensGroup = new THREE.Group();
  spareLensGroup.position.set(0.115, 0, 0.02);

  const spareBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.034, 0.068, 20),
    magnesiumBodyMat,
  );
  spareBase.position.y = 0.034;
  spareBase.castShadow = true;

  const spareGoldRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0345, 0.0345, 0.005, 20),
    goldRingMat,
  );
  spareGoldRing.position.y = 0.056;

  const spareGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.027, 0.027, 0.004, 18),
    opticalLensGlassMat,
  );
  spareGlass.position.y = 0.068;

  spareLensGroup.add(spareBase, spareGoldRing, spareGlass);
  group.add(spareLensGroup);

  const shutterBaseY = shutterButton.position.y;
  const focusRingBaseZ = focusRing.position.z;
  const frontHoodBaseZ = frontHood.position.z;
  const glassElementBaseZ = glassElement.position.z;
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
      shutterButton.position.y = shutterBaseY;
      focusRing.position.z = focusRingBaseZ;
      frontHood.position.z = frontHoodBaseZ;
      glassElement.position.z = glassElementBaseZ;
      modeDial.rotation.y = 0;
      return;
    }

    const shutterPress = Math.max(0, Math.sin(elapsedSec * 4.5));
    shutterButton.position.y = shutterBaseY - shutterPress * 0.003 * currentBlend;

    const zoomOffset = (Math.sin(elapsedSec * 2.8) * 0.5 + 0.5) * 0.009 * currentBlend;
    focusRing.position.z = focusRingBaseZ + zoomOffset * 0.5;
    frontHood.position.z = frontHoodBaseZ + zoomOffset;
    glassElement.position.z = glassElementBaseZ + zoomOffset;
    modeDial.rotation.y = Math.sin(elapsedSec * 2.2) * 0.35 * currentBlend;
  };

  return { group, updateStationAnimation };
}
