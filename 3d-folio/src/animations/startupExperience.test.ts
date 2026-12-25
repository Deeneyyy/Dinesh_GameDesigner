import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  ASSEMBLY_BPM,
  BEAT_DURATION_SEC,
  createRoomAssemblyController,
  resolveAssemblyBeatState,
  resolveAssemblyPhaseAtTime,
} from './roomAssembly';
import {
  awaitStartupAssets,
  collectSceneTextureAssetPromises,
} from './assetPreloader';
import {
  buildClothBandPolygonPath,
  buildClothSpinePath,
  createClothSimulation,
  hasClothFallenOffScreen,
  sampleClothPointAt,
  stepClothSimulation,
  triggerClothDrop,
} from './clothPhysics';
import { buildRoomGroup } from '../components/Room';
import { buildFurnitureWithSystems } from '../components/Furniture';
import { buildHobbyRackGroup } from '../components/HobbyRack';
import { createSoftwareDisplayController } from '../components/software-display/SoftwareDisplay';
import { HOBBY_STATIONS } from '../config/hobbyStations';
import { createHobbyStationGroup } from '../components/HobbyStation';

test('120 BPM beat math and 5-phase assembly timing align deterministically', () => {
  assert.equal(ASSEMBLY_BPM, 120);
  assert.equal(BEAT_DURATION_SEC, 0.5);

  const b0 = resolveAssemblyBeatState(0);
  assert.equal(b0.beatIndex, 0);
  assert.equal(b0.beatFraction, 0);
  assert.equal(b0.pulse, 1);

  const bUpbeat = resolveAssemblyBeatState(0.25);
  assert.equal(bUpbeat.beatIndex, 0);
  assert.ok(Math.abs(bUpbeat.beatFraction - 0.5) < 1e-6);
  assert.ok(Math.abs(bUpbeat.pulse - Math.exp(-0.5 * 5.2)) < 1e-6);

  const b4 = resolveAssemblyBeatState(2.0);
  assert.equal(b4.beatIndex, 4);
  assert.equal(b4.beatFraction, 0);
  assert.equal(b4.pulse, 1);

  assert.equal(resolveAssemblyPhaseAtTime(0.0), 'foundation');
  assert.equal(resolveAssemblyPhaseAtTime(0.5), 'architecture');
  assert.equal(resolveAssemblyPhaseAtTime(1.0), 'furniture');
  assert.equal(resolveAssemblyPhaseAtTime(1.5), 'props');
  assert.equal(resolveAssemblyPhaseAtTime(2.25), 'lighting');
});

test('RoomAssemblyController traverses full studio scene non-destructively and restores exact transforms on skipToAssembled', () => {
  const prevDoc = (globalThis as Record<string, unknown>).document;
  if (typeof prevDoc === 'undefined') {
    const gradientStub = { addColorStop: () => {} };
    const ctxStub = new Proxy(
      {
        createLinearGradient: () => gradientStub,
        createRadialGradient: () => gradientStub,
        measureText: () => ({ width: 40 }),
        getImageData: () => ({ data: new Uint8ClampedArray(16) }),
        createImageData: () => ({ data: new Uint8ClampedArray(16) }),
      },
      {
        get(target, prop) {
          if (prop in target) return (target as Record<string | symbol, unknown>)[prop];
          return () => {};
        },
        set() {
          return true;
        },
      },
    );
    (globalThis as Record<string, unknown>).document = {
      createElement: () => ({
        width: 256,
        height: 256,
        getContext: () => ctxStub,
      }),
    };
  }

  try {
    const scene = new THREE.Scene();

    const hemi = new THREE.HemisphereLight(0xfff6ea, 0x7a593d, 0.56);
    const key = new THREE.DirectionalLight(0xfff2dc, 1.88);
    const bayPoint = new THREE.PointLight(0xffa438, 1.65, 1.45, 2.0);
    scene.add(hemi, key, bayPoint);

    const roomGroup = buildRoomGroup(1);
    const softwareDisplay = createSoftwareDisplayController(1);
    const { furnitureGroup } = buildFurnitureWithSystems(1);
    const rackGroup = buildHobbyRackGroup(1);
    scene.add(roomGroup, softwareDisplay.rootGroup, furnitureGroup, rackGroup);

    const stations = HOBBY_STATIONS.map((st) => createHobbyStationGroup(st, 1));
    stations.forEach((h) => scene.add(h.rootGroup));

    const floorMesh = roomGroup.getObjectByName('StudioFloor')!;
    const leftWall = roomGroup.getObjectByName('LeftWall')!;
    const rugMesh = furnitureGroup.getObjectByName('StudioAreaRug')!;
    const chairGroup = furnitureGroup.getObjectByName('ErgonomicChair')!;
    const portraitHalo = roomGroup.getObjectByName('PortraitNightHalo')!;
    assert.ok(floorMesh && leftWall && rugMesh && chairGroup && portraitHalo);

    const authoredFloorY = floorMesh.position.y;
    const authoredWallX = leftWall.position.x;
    const authoredRugScale = rugMesh.scale.clone();
    const authoredChairPos = chairGroup.position.clone();
    const authoredChairRot = chairGroup.rotation.clone();

    let latestProgress = -1;
    let latestLightReveal = -1;
    let latestCamOffset: unknown = 'unset';

    const ctrl = createRoomAssemblyController({
      scene,
      onProgress: (p) => {
        latestProgress = p;
      },
      onInteriorLightRevealUpdate: (r) => {
        latestLightReveal = r;
      },
      onCameraOffsetUpdate: (off) => {
        latestCamOffset = off;
      },
    });

    ctrl.prepareInitialState();
    assert.equal(latestProgress, 0);
    assert.equal(latestLightReveal, 0);
    assert.notEqual(latestCamOffset, null);
    assert.equal(floorMesh.visible, false);
    assert.ok(floorMesh.position.y < authoredFloorY - 1.5);
    assert.ok(leftWall.position.x < authoredWallX - 1.5);
    // Chair sweeps in from right-front with a swivel rotation offset
    assert.ok(chairGroup.position.x > authoredChairPos.x + 0.5);
    assert.ok(Math.abs(chairGroup.rotation.y - authoredChairRot.y) > 0.2);
    assert.equal(bayPoint.intensity, 0);
    assert.equal(hemi.intensity, 0.56);
    assert.equal(key.intensity, 1.88);
    // Ignored night halo stays untouched
    assert.equal(portraitHalo.visible, false);

    ctrl.cancelCameraTween();
    assert.equal(latestCamOffset, null);

    ctrl.skipToAssembled();
    assert.equal(latestProgress, 1);
    assert.equal(latestLightReveal, 1);
    assert.equal(floorMesh.visible, true);
    assert.equal(floorMesh.position.y, authoredFloorY);
    assert.equal(leftWall.position.x, authoredWallX);
    assert.ok(rugMesh.scale.distanceTo(authoredRugScale) < 1e-6);
    assert.ok(chairGroup.position.distanceTo(authoredChairPos) < 1e-6);
    assert.ok(Math.abs(chairGroup.rotation.y - authoredChairRot.y) < 1e-6);
    assert.equal(bayPoint.intensity, 1.65);

    // Replay and skip again to confirm zero drift
    ctrl.replayAssembly();
    ctrl.skipToAssembled();
    assert.equal(floorMesh.position.y, authoredFloorY);
    assert.equal(leftWall.position.x, authoredWallX);
    assert.ok(chairGroup.position.distanceTo(authoredChairPos) < 1e-6);

    ctrl.dispose();
    softwareDisplay.dispose();
  } finally {
    if (typeof prevDoc === 'undefined') {
      delete (globalThis as Record<string, unknown>).document;
    }
  }
});

test('Verlet cloth physics stays taut during swaying and performs progressive adhesive peel-off + drop', () => {
  const topSim = createClothSimulation({
    id: 'top-hazard',
    viewportWidth: 1440,
    viewportHeight: 900,
    tiltDeg: 9.5,
    nodeCount: 23,
    spanRatio: 1.65,
    dropOrder: 'left-first',
    dropDelaySec: 0,
    peelDurationSec: 0.54,
  });

  assert.equal(topSim.nodes.length, 23);
  assert.ok(topSim.nodes[0].x < 0, 'Left endpoint must extend past x < 0');
  assert.ok(
    topSim.nodes[22].x > 1440,
    'Right endpoint must extend past x > viewportWidth',
  );

  // Step during swaying and verify single restrained arch (no wild vertical collapse)
  for (let i = 0; i < 60; i++) {
    stepClothSimulation(topSim, 1 / 60, i / 60, resolveAssemblyBeatState(i / 60));
  }
  const midNode = topSim.nodes[11];
  const archDelta = Math.hypot(
    midNode.x - midNode.anchorX,
    midNode.y - midNode.anchorY,
  );
  assert.ok(archDelta < 15, `Taut tape arch should stay restrained (${archDelta}px)`);

  const sample = sampleClothPointAt(topSim, 0.5);
  assert.ok(Math.abs(Math.hypot(sample.tx, sample.ty) - 1) < 1e-3);
  assert.ok(buildClothSpinePath(topSim).startsWith('M '));
  assert.ok(buildClothBandPolygonPath(topSim, 26).endsWith(' Z'));

  // Trigger peel-off: mid-peel should leave right side adhered while left side droops
  triggerClothDrop(topSim);
  assert.equal(topSim.state, 'falling');
  for (let i = 0; i < 18; i++) {
    // 0.30s into 0.54s peel
    stepClothSimulation(topSim, 1 / 60, 1 + i / 60);
  }
  assert.equal(topSim.nodes[4].adhered, false, 'Left nodes must unstick first');
  assert.equal(topSim.nodes[18].adhered, true, 'Right nodes stay glued mid-peel');
  assert.ok(topSim.nodes[4].y > topSim.nodes[4].anchorY + 15);

  // Finish peel & breakaway drop until offscreen
  for (let i = 0; i < 120; i++) {
    stepClothSimulation(topSim, 1 / 60, 1.3 + i / 60);
  }
  assert.equal(hasClothFallenOffScreen(topSim, 900), true);
  assert.equal(topSim.state, 'settled');
});

test('awaitStartupAssets tracks monotonic readiness, tolerates failed tasks, respects timeoutMs, and collects texture readyPromises', async () => {
  const progressSteps: number[] = [];
  let resolveSlow!: () => void;
  const slowTask = new Promise<void>((r) => {
    resolveSlow = r;
  });
  const failingTask = Promise.reject(new Error('network blip'));

  setTimeout(() => resolveSlow(), 15);
  const summary = await awaitStartupAssets(
    [Promise.resolve(), failingTask, slowTask],
    {
      includeFonts: false,
      timeoutMs: 1000,
      onProgress: (frac) => progressSteps.push(frac),
    },
  );
  assert.equal(summary.totalTasks, 3);
  assert.equal(summary.settledTasks, 3);
  assert.equal(summary.timedOut, false);
  assert.equal(progressSteps[0], 0);
  assert.equal(progressSteps[progressSteps.length - 1], 1);
  for (let i = 1; i < progressSteps.length; i++) {
    assert.ok(progressSteps[i] >= progressSteps[i - 1]);
  }

  // Timeout cap prevents a stalled network asset from deadlocking scene entry
  const neverResolves = new Promise<void>(() => {});
  const capped = await awaitStartupAssets([neverResolves], {
    includeFonts: false,
    timeoutMs: 260,
  });
  assert.equal(capped.timedOut, true);
  assert.ok(capped.elapsedMs >= 200);

  // collectSceneTextureAssetPromises discovers texture userData.readyPromise across scene meshes
  const texScene = new THREE.Scene();
  const readyA = Promise.resolve();
  const readyB = Promise.resolve();
  const texA = new THREE.Texture();
  texA.userData.readyPromise = readyA;
  const texB = new THREE.Texture();
  texB.userData.readyPromise = readyB;
  texScene.add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshStandardMaterial({ map: texA, emissiveMap: texB }),
    ),
  );
  const collected = collectSceneTextureAssetPromises(texScene);
  assert.equal(collected.length, 2);
  assert.ok(collected.includes(readyA) && collected.includes(readyB));
});
