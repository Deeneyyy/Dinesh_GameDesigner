import * as THREE from 'three';
import { HobbyId, HobbyStation } from '../config/hobbyStations';
import { buildPaintingStation } from './PaintingStation';
import {
  buildContactTelephoneStation,
  buildDigitalPaintingStation,
} from './WorkspaceProps';
import { buildGamingStation, buildMonitorStation } from './GamingStation';
import { buildServerRackStation } from './ServerRackStation';
import { buildElectronicsStation } from './ElectronicsStation';
import { buildPhotographyStation } from './PhotographyStation';
import { buildPianoStation } from './PianoStation';
import { buildPrinterStation } from './PrinterStation';
import {
  StationShaderUniforms,
  createSilhouetteOutlineMaterial,
  createSpecialElementPadMesh,
  injectFresnelRimShader,
} from './HoverShader';
import { InteractiveMonitorDisplay } from '../utils/materials';
import { designTokensHex } from '../theme/designTokens';

export type StationRuntimeHandle = {
  station: HobbyStation;
  rootGroup: THREE.Group;
  hitProxy: THREE.Mesh;
  shaderPad: THREE.Mesh;
  anchorWorldPos: THREE.Vector3;
  baseScale: THREE.Vector3;
  shaderUniforms: StationShaderUniforms;
  outlineMeshes: THREE.Mesh[];
  monitorDisplay?: InteractiveMonitorDisplay;
  monitorScreenMesh?: THREE.Mesh;
  updateMonitorAspect?: (viewportAspect: number, focusBlend: number) => void;
  updateStationAnimation?: (
    activeTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
  updateEnvelopeAnimation?: (
    openTarget: number,
    dt: number,
    elapsedSec: number,
  ) => void;
  emissiveMaterials: {
    material: THREE.MeshStandardMaterial;
    baseEmissiveHex: number;
    baseIntensity: number;
  }[];
};

const HIT_VOLUME_SPECS: Record<
  HobbyId,
  {
    size: [number, number, number];
    offset: [number, number, number];
    labelY: number;
  }
> = {
  monitor: {
    size: [0.82, 0.48, 0.22],
    offset: [0, 0.26, 0],
    labelY: 0.54,
  },
  painting: {
    size: [0.62, 0.52, 0.56],
    offset: [0, 0.25, 0.04],
    labelY: 0.52,
  },
  digitalpainting: {
    size: [0.42, 0.22, 0.32],
    offset: [0.03, 0.1, -0.01],
    labelY: 0.24,
  },
  gaming: {
    size: [0.88, 0.24, 0.38],
    offset: [0.02, 0.12, 0.08],
    labelY: 0.26,
  },
  selfhosting: {
    size: [0.42, 0.26, 0.32],
    offset: [0, 0.12, 0.02],
    labelY: 0.26,
  },
  electronics: {
    size: [0.54, 0.22, 0.36],
    offset: [0, 0.1, 0],
    labelY: 0.22,
  },
  photography: {
    size: [0.38, 0.24, 0.28],
    offset: [0.02, 0.11, 0.04],
    labelY: 0.24,
  },
  piano: {
    size: [0.7, 0.24, 0.28],
    offset: [0, 0.11, 0],
    labelY: 0.24,
  },
  printing: {
    size: [0.52, 0.42, 0.36],
    offset: [0.02, 0.2, 0],
    labelY: 0.44,
  },
  contact: {
    size: [0.42, 0.24, 0.32],
    offset: [0, 0.1, 0],
    labelY: 0.22,
  },
};

export function createHobbyStationGroup(
  station: HobbyStation,
  maxAnisotropy = 4,
): StationRuntimeHandle {
  let modelGroup: THREE.Group;
  let monitorDisplay: InteractiveMonitorDisplay | undefined;
  let monitorScreenMesh: THREE.Mesh | undefined;
  let updateMonitorAspect:
    | ((viewportAspect: number, focusBlend: number) => void)
    | undefined;
  let rawStationAnimation:
    | ((activeTarget: number, dt: number, elapsedSec: number) => void)
    | undefined;
  let updateEnvelopeAnimation:
    | ((openTarget: number, dt: number, elapsedSec: number) => void)
    | undefined;

  switch (station.id) {
    case 'monitor': {
      const built = buildMonitorStation(maxAnisotropy);
      modelGroup = built.group;
      monitorDisplay = built.monitorDisplay;
      monitorScreenMesh = built.screenMesh;
      updateMonitorAspect = built.updateMonitorAspect;
      break;
    }
    case 'painting': {
      const built = buildPaintingStation(maxAnisotropy);
      modelGroup = built.group;
      rawStationAnimation = built.updateStationAnimation;
      break;
    }
    case 'digitalpainting': {
      const built = buildDigitalPaintingStation();
      modelGroup = built.group;
      rawStationAnimation = built.updateStationAnimation;
      break;
    }
    case 'gaming': {
      const built = buildGamingStation(maxAnisotropy);
      modelGroup = built.group;
      rawStationAnimation = built.updateStationAnimation;
      break;
    }
    case 'selfhosting': {
      const built = buildServerRackStation();
      modelGroup = built.group;
      rawStationAnimation = built.updateStationAnimation;
      break;
    }
    case 'electronics': {
      const built = buildElectronicsStation(maxAnisotropy);
      modelGroup = built.group;
      rawStationAnimation = built.updateStationAnimation;
      break;
    }
    case 'photography': {
      const built = buildPhotographyStation();
      modelGroup = built.group;
      rawStationAnimation = built.updateStationAnimation;
      break;
    }
    case 'piano': {
      const built = buildPianoStation();
      modelGroup = built.group;
      rawStationAnimation = built.updateStationAnimation;
      break;
    }
    case 'printing': {
      const built = buildPrinterStation();
      modelGroup = built.group;
      rawStationAnimation = built.updateStationAnimation;
      break;
    }
    case 'contact': {
      const built = buildContactTelephoneStation(maxAnisotropy);
      modelGroup = built.group;
      updateEnvelopeAnimation = built.updatePhoneAnimation;
      rawStationAnimation = built.updatePhoneAnimation;
      break;
    }
  }

  const rootGroup = new THREE.Group();
  rootGroup.name = `HobbyStation_${station.id}`;
  rootGroup.position.set(...station.position);
  rootGroup.rotation.set(...station.rotation);
  rootGroup.scale.set(...station.scale);
  rootGroup.userData.hobbyId = station.id;

  rootGroup.add(modelGroup);

  const isWarmCraftStation =
    station.id === 'painting' ||
    station.id === 'digitalpainting' ||
    station.id === 'photography' ||
    station.id === 'piano';
  const accentHex = isWarmCraftStation
    ? designTokensHex.accentWarmAmber
    : designTokensHex.accentHoverCyan;

  const shaderUniforms: StationShaderUniforms = {
    uTime: { value: 0 },
    uHover: { value: 0 },
    uFocus: { value: 0 },
    uColor: { value: new THREE.Color(accentHex) },
    uOutlineThickness: { value: 0 },
  };

  const outlineMaterial = createSilhouetteOutlineMaterial(shaderUniforms);
  const outlineMeshes: THREE.Mesh[] = [];
  const candidateMeshes: THREE.Mesh[] = [];

  const emissiveMaterials: StationRuntimeHandle['emissiveMaterials'] = [];
  const seenMats = new Set<THREE.Material>();

  modelGroup.traverse((child) => {
    child.userData.hobbyId = station.id;
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (mesh.userData.isContactShadow) {
        return;
      }
      mesh.layers.enable(1);

      if (!(mesh as THREE.InstancedMesh).isInstancedMesh) {
        candidateMeshes.push(mesh);
      }

      const mat = mesh.material;
      if (
        mat instanceof THREE.MeshStandardMaterial &&
        !seenMats.has(mat) &&
        mat.emissiveIntensity < 0.8 &&
        !mesh.userData.isMonitorScreen
      ) {
        seenMats.add(mat);
        const cloned = mat.clone();
        injectFresnelRimShader(cloned, shaderUniforms);
        mesh.material = cloned;
        emissiveMaterials.push({
          material: cloned,
          baseEmissiveHex: cloned.emissive.getHex(),
          baseIntensity: cloned.emissiveIntensity,
        });
      }
    }
  });

  const tempSize = new THREE.Vector3();
  for (const mesh of candidateMeshes) {
    if (
      mesh.userData.isMonitorScreen ||
      mesh.userData.isContactShadow ||
      mesh.userData.noOutline
    ) {
      continue;
    }
    const geom = mesh.geometry;
    if (!geom || geom instanceof THREE.PlaneGeometry) continue;
    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if (mat && (mat.transparent || mat.depthWrite === false)) continue;

    if (!geom.boundingBox) {
      geom.computeBoundingBox();
    }
    if (geom.boundingBox) {
      geom.boundingBox.getSize(tempSize);
      const diag = tempSize.length();
      if (diag < 0.024) continue;
      // Skip ultra-thin sheet meshes (e.g. paper sheets or 3mm desk mat) so outlines stay clean
      const minDim = Math.min(tempSize.x, tempSize.y, tempSize.z);
      if (minDim < 0.006) continue;
    }

    const outlineMesh = new THREE.Mesh(geom, outlineMaterial);
    outlineMesh.name = `${mesh.name || 'Part'}_ShaderOutline`;
    outlineMesh.position.copy(mesh.position);
    outlineMesh.rotation.copy(mesh.rotation);
    outlineMesh.scale.copy(mesh.scale);
    outlineMesh.castShadow = false;
    outlineMesh.receiveShadow = false;
    outlineMesh.visible = false;
    outlineMesh.userData.sourceMesh = mesh;
    mesh.userData.outlineMesh = outlineMesh;
    if (mesh.parent) {
      mesh.parent.add(outlineMesh);
      outlineMeshes.push(outlineMesh);
    }
  }

  const updateStationAnimation = rawStationAnimation
    ? (activeTarget: number, dt: number, elapsedSec: number) => {
        rawStationAnimation!(activeTarget, dt, elapsedSec);
        for (const outlineMesh of outlineMeshes) {
          const src = outlineMesh.userData.sourceMesh as THREE.Mesh | undefined;
          if (src) {
            outlineMesh.position.copy(src.position);
            outlineMesh.rotation.copy(src.rotation);
          }
        }
      }
    : undefined;

  const spec = HIT_VOLUME_SPECS[station.id];
  const shaderPad = createSpecialElementPadMesh(
    spec.size[0],
    spec.size[2],
    shaderUniforms,
  );
  shaderPad.position.x = spec.offset[0];
  shaderPad.position.z = spec.offset[2];
  rootGroup.add(shaderPad);

  const hitProxy = new THREE.Mesh(
    new THREE.BoxGeometry(...spec.size),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  hitProxy.position.set(...spec.offset);
  hitProxy.layers.set(1);
  hitProxy.userData.hobbyId = station.id;
  rootGroup.add(hitProxy);

  const anchorWorldPos = new THREE.Vector3(
    station.position[0],
    station.position[1] + spec.labelY,
    station.position[2],
  );

  return {
    station,
    rootGroup,
    hitProxy,
    shaderPad,
    anchorWorldPos,
    baseScale: new THREE.Vector3(...station.scale),
    shaderUniforms,
    outlineMeshes,
    monitorDisplay,
    monitorScreenMesh,
    updateMonitorAspect,
    updateStationAnimation,
    updateEnvelopeAnimation: updateStationAnimation ?? updateEnvelopeAnimation,
    emissiveMaterials,
  };
}
