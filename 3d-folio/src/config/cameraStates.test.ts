import test from 'node:test';
import assert from 'node:assert/strict';
import type * as THREE from 'three';
import {
  HOBBY_STATION_MAP,
  HOBBY_STATIONS,
  ROOM_CONSTANTS,
  hobbyLinks,
} from './hobbyStations';
import {
  CAMERA_STATES,
  TOTAL_CAMERA_STATES,
  clampCameraStateIndex,
  getResponsiveCameraFrame,
  interpolateCameraProgress,
} from './cameraStates';
import { featuredProjects, allRepositoryProjects } from '../content/featuredProjects';
import { educationEntries } from '../content/education';
import { certificationEntries } from '../content/certifications';
import { experienceEntries } from '../content/experience';
import { shelfBooks, shelfMediaCollection } from '../content/shelfCollection';
import { resumeSkills, resumeProfile } from '../content/resume';

test('defines all 10 3D room stations and 4 scroll-snapping camera states ordered Overview -> Portfolio -> Software -> Contact', () => {
  assert.equal(HOBBY_STATIONS.length, 10);
  assert.equal(TOTAL_CAMERA_STATES, 4);

  const expectedSnapOrder = [
    'overview',
    'monitor',
    'software',
    'contact',
  ];
  assert.deepEqual(
    CAMERA_STATES.map((s) => s.id),
    expectedSnapOrder,
  );
  assert.equal(
    CAMERA_STATES[CAMERA_STATES.length - 1].id,
    'contact',
    'Contact Telephone must be the last section in the scroll loop',
  );
  assert.equal(
    HOBBY_STATION_MAP.contact.position[1],
    ROOM_CONSTANTS.deskTopY,
    'Contact Telephone must rest on the table surface (deskTopY)',
  );
});

test('places Self-Hosting NAS on the floor under the desk and Arduino/ESP on the hobby rack shelf', () => {
  const selfHosting = HOBBY_STATION_MAP.selfhosting;
  const arduino = HOBBY_STATION_MAP.electronics;

  assert.equal(
    selfHosting.position[1],
    ROOM_CONSTANTS.floorY,
    'Self-Hosting NAS must sit on the floor beneath the desk',
  );
  assert.equal(
    arduino.position[1],
    ROOM_CONSTANTS.rackTopShelfY,
    'Arduino / ESP station must sit on the top hobby rack shelf',
  );
});

test('all interactive stations rest grounded on the floor, L-desk, or hobby rack within room bounds', () => {
  for (const station of HOBBY_STATIONS) {
    const [x, y, z] = station.position;
    assert.ok(
      x >= -ROOM_CONSTANTS.width / 2 && x <= ROOM_CONSTANTS.width / 2,
      `${station.id} X (${x}) must be inside room width`,
    );
    assert.ok(
      z >= -ROOM_CONSTANTS.depth / 2 && z <= ROOM_CONSTANTS.depth / 2,
      `${station.id} Z (${z}) must be inside room depth`,
    );
    assert.ok(
      y === ROOM_CONSTANTS.floorY ||
        y === ROOM_CONSTANTS.deskTopY ||
        y === ROOM_CONSTANTS.rackLowerShelfY ||
        y === ROOM_CONSTANTS.rackUpperShelfY ||
        y === ROOM_CONSTANTS.rackTopShelfY,
      `${station.id} Y (${y}) must rest on floorY, deskTopY, rackLowerShelfY, rackUpperShelfY, or rackTopShelfY`,
    );
    assert.ok(
      station.url.startsWith('https://'),
      `${station.id} must have a verified https portfolio URL`,
    );
    assert.equal(station.url, hobbyLinks[station.id]);
    assert.ok(
      station.objectSide === 'left' || station.objectSide === 'right',
      `${station.id} must define an asymmetric objectSide ('left' or 'right')`,
    );
  }
});

test('camera interpolation and mobile portrait framing shift target downward for split top-3D / bottom-editorial layout', () => {
  assert.equal(clampCameraStateIndex(-3), 0);
  assert.equal(clampCameraStateIndex(99), 3);
  assert.equal(clampCameraStateIndex(2.4), 2);

  const desktopOverview = getResponsiveCameraFrame(CAMERA_STATES[0], 16 / 9);
  const mobileOverview = getResponsiveCameraFrame(CAMERA_STATES[0], 390 / 844);

  assert.ok(
    mobileOverview.fov > desktopOverview.fov,
    'Mobile portrait FOV should widen to keep room readable',
  );
  assert.ok(
    mobileOverview.target[1] < desktopOverview.target[1],
    'Mobile portrait lookAt target Y should shift downward so the 3D studio projects into the top 48vh window',
  );

  const desktopContact = getResponsiveCameraFrame(CAMERA_STATES[3], 16 / 9);
  const mobileContact = getResponsiveCameraFrame(CAMERA_STATES[3], 390 / 844);
  assert.ok(
    mobileContact.target[1] < desktopContact.target[1],
    'Mobile station target Y should shift downward to clear the bottom editorial sheet',
  );

  const mid = interpolateCameraProgress(1.5, 16 / 9);
  assert.equal(mid.activeIndex, 2);
  assert.ok(Number.isFinite(mid.position[0]));
  assert.ok(Number.isFinite(mid.target[0]));
});

test('centralized portfolio and resume content data is complete and verified', () => {
  assert.equal(featuredProjects.length, 4, 'Monitor must feature 4 primary game design projects');
  for (const project of featuredProjects) {
    assert.ok(project.title.length > 0);
    assert.ok(project.url.startsWith('https://deendesigns.in/'));
    assert.ok(project.thumbnail.startsWith('/assets/portfolio/'));
  }

  assert.ok(Object.keys(allRepositoryProjects).length >= 6);
  assert.equal(educationEntries.length, 3, 'Must include all 3 academic certificates');
  assert.ok(
    educationEntries.some(
      (e) =>
        e.institution.includes('Chitkara') ||
        e.alternateQualification?.includes('NID'),
    ),
  );
  assert.ok(educationEntries.some((e) => e.result === '76.3%'));

  assert.equal(
    certificationEntries.length,
    4,
    'Must include Unity, Google, Epic Games, and Adobe certification entries',
  );
  assert.equal(
    experienceEntries.length,
    4,
    'Must include Terrabyte, Eduzo, UPSC, and KVIC experience entries',
  );
  assert.ok(shelfBooks.length >= 6);
  assert.ok(shelfMediaCollection.length >= 5);
  assert.equal(resumeSkills.length, 2);
  assert.equal(resumeProfile.links.portfolioHome, 'https://deendesigns.in');
  assert.equal(resumeProfile.workshopMotto, 'I FIX MY OWN PC');
  assert.equal(resumeProfile.contact.phone, '+91-7448508689');
  assert.equal(resumeProfile.contact.email, 'deen.dinesh.mail@gmail.com');
  assert.ok(resumeProfile.contact.socials.length >= 4);
});

test('shader hover outline weights support initial monitor guidance, hover, and active states', async () => {
  const { computeShaderHoverWeights } = await import('../components/HoverShader');

  const idle = computeShaderHoverWeights(false, false, 0, 0, 0.016, false, 0);
  assert.equal(idle.hover, 0);
  assert.equal(idle.outlineThickness, 0);

  const initialMonitor = computeShaderHoverWeights(false, false, 0, 0.4, 0.05, true, 1.0);
  assert.ok(
    initialMonitor.focus > 0.3,
    'Initial monitor guidance should maintain a subtle warm focus weight',
  );
  assert.ok(initialMonitor.outlineThickness > 0.0004);

  const hovered = computeShaderHoverWeights(true, false, 0.85, 0, 0.05, false, 1.0);
  assert.ok(hovered.hover > 0.85, 'Hover weight should damp toward 1.0');
  assert.ok(
    hovered.outlineThickness > 0.0025,
    'Hovered object should have a clean silhouette outline thickness',
  );
});

test('WASD 3D navigation and camera bounds clamp within FREE_LOOK_LIMITS and avoid desk/cabinet collisions', async () => {
  const {
    EMPTY_FREE_NAV_INPUT,
    FREE_LOOK_LIMITS,
    clampFreeLookOffset,
    clampOutsideDeskAndCabinet,
    computeWasdDisplacement,
  } = await import('../components/CameraController');

  const camPos: [number, number, number] = [0, 1, 1];
  const camTarget: [number, number, number] = [0, 1, 0];

  const fwd = computeWasdDisplacement(
    camPos,
    camTarget,
    { ...EMPTY_FREE_NAV_INPUT, forward: true },
    0.05,
  );
  assert.ok(fwd[2] < -0.02, 'W key should move camera forward along -Z into the scene');

  const clampedStation = clampFreeLookOffset([5, 5, -5], false);
  const stationDist = Math.hypot(clampedStation[0], clampedStation[1], clampedStation[2]);
  assert.ok(
    stationDist <= FREE_LOOK_LIMITS.maxRadiusStation + 1e-6,
    `Station camera offset (${stationDist.toFixed(3)}m) must not exceed ${FREE_LOOK_LIMITS.maxRadiusStation}m`,
  );

  // Verify camera cannot clip inside the under-desk drawer cabinet volume
  const clampedCabinet = clampOutsideDeskAndCabinet([-1.45, 0.45, 0.05]);
  assert.ok(
    clampedCabinet[0] >= -1.16,
    'Camera inside under-desk cabinet footprint must be pushed out to X >= -1.16',
  );
});

test('interactive 3-drawer cabinet enforces strict lazy loading, single-open-drawer rule, and caches loaded contents', async () => {
  const { createInteractiveDrawerSystem } = await import('../components/DrawerSystem');
  const ds = createInteractiveDrawerSystem();

  // 1. Verify strict lazy-loading on initial room load: no drawer contents are instantiated
  for (const id of [1, 2, 3] as const) {
    assert.equal(ds.assetRegistry[id].loaded, false, `Drawer ${id} must not be loaded initially`);
    assert.equal(ds.assetRegistry[id].loading, false);
    assert.equal(ds.assetRegistry[id].group, null, `Drawer ${id} group must be null initially`);
    assert.equal(ds.drawers[id].isOpen, false);
    assert.equal(ds.drawers[id].trayGroup.visible, false);
    assert.ok(
      ds.drawers[id].openX > ds.drawers[id].closedX,
      `Drawer ${id} must slide outward horizontally along +X`,
    );
  }

  // 2. Open Drawer 1 -> lazy-loads 4 miniature collectible cars
  let drawer1Props: string[] = [];
  const opened1 = await ds.toggleDrawer(1, (props) => {
    drawer1Props = props.map((p) => p.propId);
  });
  assert.equal(opened1, true);
  assert.equal(ds.openDrawerId, 1);
  assert.equal(ds.drawers[1].isOpen, true);

  // Wait for the 60ms lazy construction timer
  await new Promise((r) => setTimeout(r, 90));
  assert.equal(ds.assetRegistry[1].loaded, true, 'Drawer 1 should be marked loaded after open');
  assert.ok(ds.assetRegistry[1].group !== null, 'Drawer 1 group should be cached');
  assert.deepEqual(drawer1Props.sort(), [
    'car-hatchback',
    'car-racer',
    'car-sports',
    'car-vintage',
  ]);
  const cachedDrawer1Group = ds.assetRegistry[1].group;

  // 3. Open Drawer 2 -> automatically closes Drawer 1 and lazy-loads Camel watercolour & oil supplies
  let drawer2Props: string[] = [];
  await ds.toggleDrawer(2, (props) => {
    drawer2Props = props.map((p) => p.propId);
  });
  assert.equal(ds.openDrawerId, 2);
  assert.equal(ds.drawers[1].isOpen, false, 'Opening Drawer 2 must close Drawer 1');
  assert.equal(ds.drawers[2].isOpen, true);

  await new Promise((r) => setTimeout(r, 90));
  assert.equal(ds.assetRegistry[2].loaded, true);
  assert.ok(
    drawer2Props.includes('camel-watercolour-box'),
    'Drawer 2 must include the Camel Artist Water Colour Cakes box',
  );
  assert.ok(drawer2Props.includes('oil-colour-box'), 'Drawer 2 must include the Oil Colour box');

  // 4. Open Drawer 3 -> closes Drawer 2 and lazy-loads Soft Pastels & sticks
  let drawer3Props: string[] = [];
  await ds.toggleDrawer(3, (props) => {
    drawer3Props = props.map((p) => p.propId);
  });
  assert.equal(ds.openDrawerId, 3);
  assert.equal(ds.drawers[2].isOpen, false);
  await new Promise((r) => setTimeout(r, 90));
  assert.equal(ds.assetRegistry[3].loaded, true);
  assert.ok(drawer3Props.includes('soft-pastel-box'));
  assert.ok(drawer3Props.includes('pastel-sticks-tray'));

  // 5. Re-open Drawer 1 -> reuses cached group without recreating
  await ds.toggleDrawer(1);
  assert.equal(
    ds.assetRegistry[1].group,
    cachedDrawer1Group,
    'Re-opening Drawer 1 must reuse the cached 3D group',
  );

  ds.dispose();
});

test('workspace props (iPad, Apple Pencil, Rolled Canvas, Standalone GPU, Blog Notebook) and PropInspectionManager state transitions', async () => {
  const {
    buildBlogNotebookProp,
    buildIpadAndPencilDeskProps,
    buildRolledCanvasProp,
    buildStandaloneGpuOnTower,
  } = await import('../components/WorkspaceProps');
  const {
    PropInspectionManager,
    computePropInspectionCameraFrame,
    isStationaryInspectableProp,
  } = await import('../components/PropInspector');

  const ipadAndPencil = buildIpadAndPencilDeskProps();
  const rolledCanvas = buildRolledCanvasProp();
  const gpu = buildStandaloneGpuOnTower(0.48);
  const blogNotebook = buildBlogNotebookProp();

  const inspector = new PropInspectionManager();
  inspector.registerProps(ipadAndPencil.inspectableProps);
  inspector.registerProp(rolledCanvas.inspectableProp);
  inspector.registerProp(gpu.inspectableProp);
  inspector.registerProp(blogNotebook.inspectableProp);

  const ids = inspector.getAllProps().map((p) => p.propId);
  assert.ok(ids.includes('ipad'));
  assert.ok(ids.includes('apple-pencil'));
  assert.ok(ids.includes('rolled-canvas'));
  assert.ok(ids.includes('standalone-gpu'));
  assert.ok(ids.includes('blog-notebook'));

  // Verify ObjectInteractionState transitions ('idle' -> 'hovered' -> 'selected' -> 'idle')
  assert.equal(inspector.getProp('ipad')?.state, 'idle');
  inspector.setHoveredProp('ipad');
  assert.equal(inspector.getProp('ipad')?.state, 'hovered');
  inspector.setSelectedProp('ipad');
  assert.equal(inspector.getProp('ipad')?.state, 'selected');
  inspector.setSelectedProp(null);
  inspector.setHoveredProp(null);
  assert.equal(inspector.getProp('ipad')?.state, 'idle');

  // Verify stationary inspectable props (books, manga, game CDs, notebook)
  assert.ok(isStationaryInspectableProp('shelf-books'));
  assert.ok(isStationaryInspectableProp('shelf-manga'));
  assert.ok(isStationaryInspectableProp('shelf-game-cds'));
  assert.ok(isStationaryInspectableProp('blog-notebook'));

  const notebookInitialPos = blogNotebook.inspectableProp.object.position.clone();
  const notebookInitialRot = blogNotebook.inspectableProp.object.rotation.clone();
  inspector.setHoveredProp('blog-notebook');
  inspector.update(0.016, 2.5);
  assert.equal(blogNotebook.inspectableProp.object.position.x, notebookInitialPos.x);
  assert.equal(blogNotebook.inspectableProp.object.position.y, notebookInitialPos.y);
  assert.equal(blogNotebook.inspectableProp.object.position.z, notebookInitialPos.z);
  assert.equal(blogNotebook.inspectableProp.object.rotation.x, notebookInitialRot.x);
  assert.equal(blogNotebook.inspectableProp.object.rotation.y, notebookInitialRot.y);
  assert.equal(blogNotebook.inspectableProp.object.rotation.z, notebookInitialRot.z);
  inspector.setHoveredProp(null);

  const frame = computePropInspectionCameraFrame(ipadAndPencil.group, 'ipad');
  assert.equal(frame.position.length, 3);
  assert.equal(frame.target.length, 3);
});

test('CameraController implements Unity Scene View Orbit, Flythrough Look, Screen-Space Pan, and Dolly Zoom', async () => {
  const THREE = await import('three');
  const { CameraController } = await import('../components/CameraController');

  const cam = new THREE.PerspectiveCamera(35, 16 / 9, 0.08, 45);
  const ctrl = new CameraController(cam);
  ctrl.snapImmediately(0);

  const initialPos = cam.position.clone();
  assert.equal(ctrl.hasCustomFocus(), false);

  // 1. Unity Orbit (Alt+LMB / LMB Drag): orbits eye around pivot while keeping orbit distance constant
  ctrl.addOrbitRotation(0.35, -0.15);
  assert.equal(ctrl.isFreeLookActive(), true);
  ctrl.update(0, 0.1, 0, 0);
  const orbitedPos = cam.position.clone();
  assert.ok(
    orbitedPos.distanceTo(initialPos) > 0.05,
    'Orbit rotation must revolve camera eye around the target pivot',
  );

  // 2. Unity Flythrough Free-Look (RMB Drag): rotates look target in place without moving camera eye
  ctrl.snapImmediately(0);
  ctrl.resetFreeLook();
  ctrl.update(0, 0.1, 0, 0);
  const beforeLookPos = cam.position.clone();
  const beforeQuat = cam.quaternion.clone();
  ctrl.addLookRotation(-0.4, 0.2);
  ctrl.update(0, 0.25, 0, 0);
  assert.ok(
    cam.position.distanceTo(beforeLookPos) < 0.02,
    'RMB Flythrough Look must keep camera eye fixed in place',
  );
  assert.ok(
    1 - Math.abs(cam.quaternion.dot(beforeQuat)) > 0.001,
    'RMB Flythrough Look must rotate camera orientation',
  );

  // 3. Unity Hand / Screen-Space Pan (MMB / Shift+LMB Drag): translates camera and pivot parallel to screen plane
  ctrl.snapImmediately(0);
  ctrl.resetFreeLook();
  ctrl.update(0, 0.1, 0, 0);
  const beforePanPos = cam.position.clone();
  ctrl.addPanOffset(0.25, 0.18);
  ctrl.update(0, 0.25, 0, 0);
  assert.ok(
    cam.position.distanceTo(beforePanPos) > 0.04,
    'MMB / Shift+LMB Pan must translate camera across the screen plane',
  );

  // 4. Unity Dolly Zoom (Alt+RMB / Scroll): moves eye along view ray toward/away from target pivot
  ctrl.snapImmediately(0);
  ctrl.resetFreeLook();
  ctrl.update(0, 0.1, 0, 0);
  const beforeZoomPos = cam.position.clone();
  ctrl.addZoomDelta(-0.2);
  ctrl.update(0, 0.25, 0, 0);
  assert.ok(
    cam.position.distanceTo(beforeZoomPos) > 0.04,
    'Dolly Zoom must move camera along the view ray',
  );
});

test('all isolated hobby stations project between the left section title rail and right description panel on desktop', async () => {
  const THREE = await import('three');
  const { createHobbyStationGroup } = await import('../components/HobbyStation');

  const aspect = 16 / 9;
  for (const station of HOBBY_STATIONS) {
    if (station.id === 'monitor') continue;
    const stateObj = CAMERA_STATES.find((s) => s.id === station.id);
    if (!stateObj) continue;

    assert.equal(
      station.objectSide,
      'left',
      `${station.id} must have objectSide='left' so it frames to the left of the right description panel`,
    );
    assert.ok(
      (station.panAmplitude ?? 0) > 0,
      `${station.id} must define a positive panAmplitude for slow horizontal camera panning`,
    );

    const handle = createHobbyStationGroup(station, 1);
    handle.rootGroup.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(handle.rootGroup);
    const center = new THREE.Vector3();
    box.getCenter(center);

    const cam = new THREE.PerspectiveCamera(station.fov, aspect, 0.08, 45);
    cam.position.set(...station.cameraPosition);
    cam.lookAt(...station.cameraTarget);
    cam.updateMatrixWorld(true);
    cam.updateProjectionMatrix();

    const ndc = center.clone().project(cam);
    assert.ok(
      ndc.x >= -0.55 && ndc.x <= -0.18,
      `${station.id} desktop projected NDC.x (${ndc.x.toFixed(3)}) must sit between the left section title rail and right description panel`,
    );
    assert.ok(
      ndc.y >= -0.22 && ndc.y <= 0.22,
      `${station.id} desktop projected NDC.y (${ndc.y.toFixed(3)}) must be vertically centered in the viewport`,
    );

    // Verify Mobile Portrait (390x844) framing: horizontally centered and positioned in the upper 3D showcase zone above the bottom card
    const mobileAspect = 390 / 844;
    const mobileFrame = getResponsiveCameraFrame(stateObj, mobileAspect);
    const mobileCam = new THREE.PerspectiveCamera(
      mobileFrame.fov,
      mobileAspect,
      0.08,
      45,
    );
    mobileCam.position.set(...mobileFrame.position);
    mobileCam.lookAt(...mobileFrame.target);
    mobileCam.updateMatrixWorld(true);
    mobileCam.updateProjectionMatrix();

    const mobileNdc = center.clone().project(mobileCam);
    assert.ok(
      mobileNdc.x >= -0.14 && mobileNdc.x <= 0.14,
      `${station.id} mobile portrait projected NDC.x (${mobileNdc.x.toFixed(3)}) must be horizontally centered`,
    );
    assert.ok(
      mobileNdc.y >= 0.14 && mobileNdc.y <= 0.48,
      `${station.id} mobile portrait projected NDC.y (${mobileNdc.y.toFixed(3)}) must sit in the upper 3D showcase zone above the bottom sheet`,
    );
  }
});

test('3D studio environment is tightly packed and utilizes corner, wall, desk, and shelf spaces', async () => {
  if (typeof (globalThis as Record<string, unknown>).document === 'undefined') {
    const gradientStub = { addColorStop: () => {} };
    const ctxStub = new Proxy(
      {
        createLinearGradient: () => gradientStub,
        createRadialGradient: () => gradientStub,
        measureText: () => ({ width: 40 }),
        getImageData: (_x: number, _y: number, w: number, h: number) => ({
          data: new Uint8ClampedArray(w * h * 4),
        }),
      },
      {
        get(target, prop) {
          if (prop in target) return (target as Record<string | symbol, unknown>)[prop];
          return () => {};
        },
        set(target, prop, val) {
          (target as Record<string | symbol, unknown>)[prop] = val;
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

  const { buildRoomGroup } = await import('../components/Room');
  const { buildFurnitureGroup } = await import('../components/Furniture');
  const { buildHobbyRackGroup } = await import('../components/HobbyRack');

  // Verify compacted room footprint
  assert.ok(ROOM_CONSTANTS.width <= 3.25, 'Room width must be tightly packed');
  assert.ok(ROOM_CONSTANTS.depth <= 2.85, 'Room depth must be tightly packed');
  assert.ok(ROOM_CONSTANTS.wallHeight <= 2.52, 'Wall height must be tightly proportioned');

  // Verify stations span a compact horizontal footprint
  const xs = HOBBY_STATIONS.map((s) => s.position[0]);
  const zs = HOBBY_STATIONS.map((s) => s.position[2]);
  const spanX = Math.max(...xs) - Math.min(...xs);
  const spanZ = Math.max(...zs) - Math.min(...zs);
  assert.ok(spanX <= 2.6, `Horizontal station spanX (${spanX.toFixed(2)}) must be tightly packed`);
  assert.ok(spanZ <= 1.95, `Depth station spanZ (${spanZ.toFixed(2)}) must be tightly packed`);

  // Verify newly added studio utilization groups exist in Room, SoftwareDisplay, Furniture, and HobbyRack
  const room = buildRoomGroup();
  assert.ok(
    room.getObjectByName('PersonalWallIdentity_DineshA'),
    'Room must include PersonalWallIdentity_DineshA on the left studio wall',
  );
  const { createSoftwareDisplayController } = await import(
    '../components/software-display/SoftwareDisplay'
  );
  const softwareDisplay = createSoftwareDisplayController(1);
  assert.ok(
    softwareDisplay.rootGroup.name === 'SoftwareToolsDisplayBoard',
    'Studio must include SoftwareToolsDisplayBoard above the back-left desk',
  );
  softwareDisplay.dispose();

  const furniture = buildFurnitureGroup();
  assert.ok(
    furniture.getObjectByName('CornerSketchbookStack'),
    'Furniture must include CornerSketchbookStack in the L-desk corner',
  );
  assert.ok(
    furniture.getObjectByName('StudioHeadphoneStand'),
    'Furniture must include StudioHeadphoneStand on the right desk end',
  );

  const rack = buildHobbyRackGroup();
  assert.ok(
    rack.getObjectByName('ShelfPrintedMaquettes'),
    'HobbyRack must include ShelfPrintedMaquettes beside the 3D printer',
  );
});

test('CameraController.triggerIntroSweep makes the viewer camera fall into place while the room rises from the bottom of the viewport', async () => {
  const THREE = await import('three');
  const { CameraController } = await import('../components/CameraController');

  const cam = new THREE.PerspectiveCamera(35, 16 / 9, 0.08, 45);
  const ctrl = new CameraController(cam);
  ctrl.snapImmediately(0);

  const roomCenter = new THREE.Vector3(-0.12, 0.92, -0.16);
  const settledPosY = cam.position.y;
  cam.updateMatrixWorld(true);
  const ndcSettled = roomCenter.clone().project(cam);

  ctrl.triggerIntroSweep();
  assert.equal(ctrl.isIntroSweeping(), true);
  assert.ok(
    cam.position.y > settledPosY + 1.0,
    'Intro sweep must start with camera elevated above settled position so it falls into place',
  );

  cam.updateMatrixWorld(true);
  const ndcStart = roomCenter.clone().project(cam);
  assert.ok(
    ndcStart.y < ndcSettled.y - 0.35,
    `Room center at start of intro sweep (NDC.y=${ndcStart.y.toFixed(2)}) must sit lower (near the bottom of the viewport) and rise up to ${ndcSettled.y.toFixed(2)}`,
  );

  // Step through the intro sweep and verify camera falls into place
  for (let i = 0; i < 30; i++) {
    ctrl.update(0, 0.08, 0, 0);
  }
  cam.updateMatrixWorld(true);
  const ndcAfter = roomCenter.clone().project(cam);
  assert.ok(
    Math.abs(ndcAfter.y - ndcSettled.y) < 0.02,
    'Room must settle into its intended Home overview location after camera fall completes',
  );
});

test('Monitor station dynamically matches any user screen aspect ratio edge-to-edge when scrolled to section 1', async () => {
  const THREE = await import('three');
  const { createHobbyStationGroup } = await import('../components/HobbyStation');
  const { resolveProjectFromUrl } = await import('../ui/SubpagePopupModal');

  const monitorStation = HOBBY_STATION_MAP.monitor;
  const handle = createHobbyStationGroup(monitorStation, 1);

  for (const aspect of [16 / 9, 16 / 10, 21 / 9, 4 / 3]) {
    handle.updateMonitorAspect?.(aspect, 1.0);
    handle.rootGroup.updateMatrixWorld(true);

    const cam = new THREE.PerspectiveCamera(monitorStation.fov, aspect, 0.08, 45);
    cam.position.set(...monitorStation.cameraPosition);
    cam.lookAt(...monitorStation.cameraTarget);
    cam.updateMatrixWorld(true);
    cam.updateProjectionMatrix();

    assert.ok(handle.monitorScreenMesh, 'Monitor must expose monitorScreenMesh');
    const screenMesh = handle.monitorScreenMesh!;
    screenMesh.updateMatrixWorld(true);

    // Top-right corner in local PlaneGeometry (0.80 x 0.428) is (+0.80/2, +0.428/2, 0)
    const topRightWorld = new THREE.Vector3(0.8 / 2, 0.428 / 2, 0).applyMatrix4(
      screenMesh.matrixWorld,
    );
    const bottomLeftWorld = new THREE.Vector3(-0.8 / 2, -0.428 / 2, 0).applyMatrix4(
      screenMesh.matrixWorld,
    );

    const ndcTR = topRightWorld.project(cam);
    const ndcBL = bottomLeftWorld.project(cam);

    assert.ok(
      Math.abs(ndcTR.x - 1.0) < 0.025 && Math.abs(ndcTR.y - 1.0) < 0.025,
      `Aspect ${aspect.toFixed(2)} top-right corner NDC (${ndcTR.x.toFixed(3)}, ${ndcTR.y.toFixed(3)}) must align edge-to-edge with (+1, +1)`,
    );
    assert.ok(
      Math.abs(ndcBL.x + 1.0) < 0.025 && Math.abs(ndcBL.y + 1.0) < 0.025,
      `Aspect ${aspect.toFixed(2)} bottom-left corner NDC (${ndcBL.x.toFixed(3)}, ${ndcBL.y.toFixed(3)}) must align edge-to-edge with (-1, -1)`,
    );
  }

  // Verify resolveProjectFromUrl maps portfolio URLs to authentic GitHub thumbnail metadata
  const proFootball = resolveProjectFromUrl('https://deendesigns.in/pro-football.html');
  assert.ok(proFootball);
  assert.equal(proFootball?.thumbnail, '/assets/portfolio/pro-football.png');

  const astraVeil = resolveProjectFromUrl('https://deendesigns.in/astra-veil.html');
  assert.ok(astraVeil);
  assert.equal(astraVeil?.thumbnail, '/assets/portfolio/astra-veil.png');
});

test('badminton shuttlecock on left table, top-shelf game design books, manga & game CDs, custom keyboard, monitor hover shader, and zero 3D clipping', async () => {
  const THREE = await import('three');
  const { buildFurnitureWithSystems } = await import('../components/Furniture');
  const { buildHobbyRackGroup } = await import('../components/HobbyRack');
  const { createHobbyStationGroup } = await import('../components/HobbyStation');
  const {
    shelfBooks,
    shelfMangaCollection,
    shelfGameCdCollection,
  } = await import('../content/shelfCollection');

  const scene = new THREE.Scene();
  const { furnitureGroup, inspectableProps } = buildFurnitureWithSystems(1);
  const rackGroup = buildHobbyRackGroup(1);
  scene.add(furnitureGroup, rackGroup);

  const stations = HOBBY_STATIONS.map((s) => {
    const h = createHobbyStationGroup(s, 1);
    scene.add(h.rootGroup);
    return h;
  });
  scene.updateMatrixWorld(true);

  const getSolidBox = (root: THREE.Object3D) => {
    const box = new THREE.Box3();
    root.traverse((c) => {
      const mesh = c as THREE.Mesh;
      if (mesh.isMesh && mesh.geometry && !mesh.userData.isContactShadow) {
        if (mesh.name.endsWith('_ShaderOutline')) return;
        const mat = mesh.material as THREE.Material | THREE.Material[];
        if (!Array.isArray(mat) && mat && mat.depthWrite === false) return;
        box.union(new THREE.Box3().setFromObject(mesh));
      }
    });
    return box;
  };

  // 1. Verify Badminton Shuttlecock is moved to the left of the table (X < -0.80) and rests on deskTopY
  const shuttlecockGroup = furnitureGroup.getObjectByName(
    'StudioBadmintonShuttlecock',
  );
  assert.ok(
    shuttlecockGroup,
    'StudioBadmintonShuttlecock must be mounted on the walnut desk',
  );
  assert.ok(
    shuttlecockGroup!.position.x < -0.80,
    `Badminton shuttlecock X (${shuttlecockGroup!.position.x}) must be on the left section of the table (< -0.80)`,
  );
  assert.ok(
    inspectableProps.some((p) => p.propId === 'badminton-shuttlecock'),
    'badminton-shuttlecock must be registered as an inspectable desk prop',
  );

  const shuttleBox = getSolidBox(shuttlecockGroup!);
  assert.ok(
    Math.abs(shuttleBox.min.y - ROOM_CONSTANTS.deskTopY) < 0.008,
    `Badminton shuttlecock min.y (${shuttleBox.min.y.toFixed(3)}) must rest on deskTopY (${ROOM_CONSTANTS.deskTopY})`,
  );

  // 2. Verify Game Design books are moved to the top of the shelf (Y >= 2.10), Manga is in upper-left cubby, and Game CDs in lower-left cubby
  const topBooksGroup = rackGroup.getObjectByName('TopShelfGameDesignBooks');
  assert.ok(topBooksGroup, 'TopShelfGameDesignBooks must exist on the top of the shelf');
  const topBooksBox = getSolidBox(topBooksGroup!);
  assert.ok(
    Math.abs(topBooksBox.min.y - ROOM_CONSTANTS.rackTopShelfY) < 0.01,
    `TopShelfGameDesignBooks min.y (${topBooksBox.min.y.toFixed(3)}) must sit on top of the shelf (Y = ${ROOM_CONSTANTS.rackTopShelfY})`,
  );
  assert.ok(shelfBooks.length >= 8, 'shelfBooks must contain at least 8 game design volumes');

  const mangaGroup = rackGroup.getObjectByName('ShelfMangaLibrary');
  assert.ok(mangaGroup, 'ShelfMangaLibrary must exist in the upper-left cubby');
  const mangaTitles = shelfMangaCollection.map((m) => m.title.toUpperCase());
  for (const requiredManga of [
    'ATTACK ON TITAN',
    'ONE PIECE',
    'NARUTO',
    'ONE PUNCH MAN',
    'DEMON SLAYER',
    'SOLO LEVELING',
  ]) {
    assert.ok(
      mangaTitles.includes(requiredManga),
      `Manga collection must include ${requiredManga}`,
    );
  }

  const gameCdGroup = rackGroup.getObjectByName('ShelfGameCdCollection');
  assert.ok(gameCdGroup, 'ShelfGameCdCollection must exist in the lower-left cubby');
  const gameTitles = shelfGameCdCollection.map((g) => g.title.toUpperCase());
  for (const requiredGame of [
    'GRIS',
    'RAINBOW SIX SIEGE',
    'CELESTE',
    'HADES',
    'NEED FOR SPEED',
    'CALL OF DUTY',
    'THE CREW',
  ]) {
    assert.ok(
      gameTitles.includes(requiredGame),
      `Game collection must include ${requiredGame}`,
    );
  }
  for (const removedGame of ['SEKIRO', 'DISCO ELYSIUM', 'ELDEN RING']) {
    assert.ok(
      !gameTitles.includes(removedGame),
      `Game collection must not include ${removedGame}`,
    );
  }

  // 3. Verify Custom 75% Mechanical Keyboard model & Monitor Hover Outline sync
  const gamingHandle = stations.find((h) => h.station.id === 'gaming')!;
  const kbGroup = gamingHandle.rootGroup.getObjectByName('CustomMechanicalKeyboard');
  assert.ok(kbGroup, 'CustomMechanicalKeyboard must be present in GamingStation');

  const monitorHandle = stations.find((h) => h.station.id === 'monitor')!;
  monitorHandle.updateMonitorAspect?.(21 / 9, 1.0);
  monitorHandle.rootGroup.updateMatrixWorld(true);
  const monitorPanelGroup = monitorHandle.rootGroup.getObjectByName('MonitorPanelGroup');
  assert.ok(
    monitorPanelGroup && monitorPanelGroup.scale.x > 1.15,
    'MonitorPanelGroup must scale uniformly in X so the bezel and its hover shader outline never split from the screen',
  );

  // Reset monitor aspect to default room overview (16:9, focusBlend = 0) and verify zero mesh-level clipping between Monitor and Gaming stations!
  monitorHandle.updateMonitorAspect?.(16 / 9, 0.0);
  scene.updateMatrixWorld(true);

  const monitorMeshes: THREE.Mesh[] = [];
  monitorHandle.rootGroup.children[0].traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.isMesh && !m.userData.isContactShadow && !m.name.endsWith('_ShaderOutline')) {
      monitorMeshes.push(m);
    }
  });
  const gamingMeshes: THREE.Mesh[] = [];
  gamingHandle.rootGroup.children[0].traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.isMesh && !m.userData.isContactShadow && !m.name.endsWith('_ShaderOutline')) {
      gamingMeshes.push(m);
    }
  });

  for (const mm of monitorMeshes) {
    const mBox = new THREE.Box3().setFromObject(mm);
    for (const gm of gamingMeshes) {
      const gBox = new THREE.Box3().setFromObject(gm);
      if (mBox.intersectsBox(gBox)) {
        const ox = Math.min(mBox.max.x, gBox.max.x) - Math.max(mBox.min.x, gBox.min.x);
        const oy = Math.min(mBox.max.y, gBox.max.y) - Math.max(mBox.min.y, gBox.min.y);
        const oz = Math.min(mBox.max.z, gBox.max.z) - Math.max(mBox.min.z, gBox.min.z);
        assert.ok(
          !(ox > 0.002 && oy > 0.002 && oz > 0.002),
          `Monitor mesh ${mm.name} must not clip Gaming mesh ${gm.name}: dX=${ox.toFixed(3)}, dY=${oy.toFixed(3)}, dZ=${oz.toFixed(3)}`,
        );
      }
    }
  }

  // 4. Verify all station, desk, furniture, and rack groups have zero unintended 3D clipping overlaps
  const getSolidMeshBoxes = (root: THREE.Object3D): THREE.Box3[] => {
    const boxes: THREE.Box3[] = [];
    root.traverse((c) => {
      const m = c as THREE.Mesh;
      if (
        m.isMesh &&
        !c.name.includes('Outline') &&
        !(m.material as THREE.Material)?.transparent
      ) {
        boxes.push(new THREE.Box3().setFromObject(m));
      }
    });
    return boxes;
  };

  const items: { name: string; obj: THREE.Object3D; box: THREE.Box3 }[] = [];
  for (const h of stations) {
    items.push({
      name: `Station:${h.station.id}`,
      obj: h.rootGroup.children[0],
      box: getSolidBox(h.rootGroup.children[0]),
    });
  }
  const deskGroup = furnitureGroup.getObjectByName('ContinuousLDesk')!;
  for (const child of deskGroup.children) {
    if (child.type === 'Group') {
      items.push({
        name: `DeskChild:${child.name}`,
        obj: child,
        box: getSolidBox(child),
      });
    }
  }
  for (const child of furnitureGroup.children) {
    if (child.name !== 'ContinuousLDesk' && child.type === 'Group') {
      items.push({
        name: `Furn:${child.name}@${child.position.x.toFixed(2)},${child.position.z.toFixed(2)}`,
        obj: child,
        box: getSolidBox(child),
      });
    }
  }
  for (const child of rackGroup.children) {
    if (child.type === 'Group') {
      items.push({
        name: `Rack:${child.name}`,
        obj: child,
        box: getSolidBox(child),
      });
    }
  }

  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i];
      const b = items[j];
      if (
        (a.name === 'Station:monitor' && b.name === 'Station:gaming') ||
        (b.name === 'Station:monitor' && a.name === 'Station:gaming')
      ) {
        continue;
      }
      if (a.box.intersectsBox(b.box)) {
        const aMeshes = getSolidMeshBoxes(a.obj);
        const bMeshes = getSolidMeshBoxes(b.obj);
        for (const ma of aMeshes) {
          for (const mb of bMeshes) {
            if (ma.intersectsBox(mb)) {
              const ox =
                Math.min(ma.max.x, mb.max.x) - Math.max(ma.min.x, mb.min.x);
              const oy =
                Math.min(ma.max.y, mb.max.y) - Math.max(ma.min.y, mb.min.y);
              const oz =
                Math.min(ma.max.z, mb.max.z) - Math.max(ma.min.z, mb.min.z);
              assert.ok(
                !(ox > 0.004 && oy > 0.004 && oz > 0.004),
                `Unintended 3D clipping overlap between ${a.name} and ${b.name}: dX=${ox.toFixed(3)}, dY=${oy.toFixed(3)}, dZ=${oz.toFixed(3)}`,
              );
            }
          }
        }
      }
    }
  }
});

test('left-corner canvas easel, rolled canvas behind it, iPad on stand, and Visual Arts Galleries (Painting, Digital Painting, Photography)', async () => {
  const {
    buildIpadAndPencilDeskProps,
    buildRolledCanvasProp,
  } = await import('../components/WorkspaceProps');
  const {
    GALLERY_COLLECTIONS,
    resolveGalleryIdForTarget,
  } = await import('../content/visualArtsGallery');

  const paintingStation = HOBBY_STATIONS.find((s) => s.id === 'painting')!;
  const rolledCanvas = buildRolledCanvasProp();
  const ipadProps = buildIpadAndPencilDeskProps();

  // 1. Canvas Easel is at the left corner of the table (x < -1.0, z > 0.10) and Rolled Canvas is behind it
  assert.ok(
    paintingStation.position[0] < -1.0 && paintingStation.position[2] > 0.10,
    'Painting station (Canvas Easel) must sit at the left corner of the table',
  );
  assert.ok(
    rolledCanvas.group.position.x < paintingStation.position[0] - 0.2,
    'Rolled canvas must sit behind the canvas easel on the left corner of the table',
  );

  // 2. iPad Pro is mounted on an angled drawing stand (IpadDrawingStand + IpadProMountedDisplay)
  const standGroup = ipadProps.ipadGroup.getObjectByName('IpadDrawingStand');
  const mountedDisplay = ipadProps.ipadGroup.getObjectByName(
    'IpadProMountedDisplay',
  );
  assert.ok(standGroup, 'iPad must include a 3D IpadDrawingStand');
  assert.ok(
    mountedDisplay && mountedDisplay.rotation.x > 0.5,
    'iPad display must be elevated and angled on the stand',
  );

  // 3. Canvas -> Painting Gallery, iPad / Digital Painting Station -> Digital Painting Gallery, Camera -> Photography Gallery
  assert.equal(resolveGalleryIdForTarget('painting'), 'painting');
  assert.equal(resolveGalleryIdForTarget('painting-easel'), 'painting');
  assert.equal(resolveGalleryIdForTarget('rolled-canvas'), 'painting');
  assert.equal(resolveGalleryIdForTarget('digitalpainting'), 'digital-painting');
  assert.equal(resolveGalleryIdForTarget('ipad'), 'digital-painting');
  assert.equal(resolveGalleryIdForTarget('apple-pencil'), 'digital-painting');
  assert.equal(resolveGalleryIdForTarget('photography'), 'photography');
  assert.equal(resolveGalleryIdForTarget('photography-camera'), 'photography');
  assert.equal(resolveGalleryIdForTarget('camera-lens'), 'photography');
  assert.equal(resolveGalleryIdForTarget('station-photography'), 'photography');

  const digitalCol = GALLERY_COLLECTIONS['digital-painting'];
  assert.equal(digitalCol.comingSoon, false);
  assert.equal(
    digitalCol.items.length,
    66,
    'digital-painting gallery must expose all 66 WebP artworks',
  );
  assert.ok(
    digitalCol.items.every(
      (it) =>
        it.heightAt1080p === 1080 &&
        it.widthAt1080p >= 600 &&
        it.imageUrl.startsWith('/assets/gallery/digital-painting/'),
    ),
    'digital-painting plates must preserve 1080p aspect ratios and reference local gallery assets',
  );

  const photoCol = GALLERY_COLLECTIONS.photography;
  assert.equal(photoCol.comingSoon, false);
  assert.equal(
    photoCol.items.length,
    68,
    'photography gallery must expose all 68 WebP photographs',
  );
  assert.ok(
    photoCol.items.every(
      (it) =>
        it.heightAt1080p === 1080 &&
        it.widthAt1080p === 1080 &&
        it.imageUrl.startsWith('/assets/gallery/photography/'),
    ),
    'photography plates must be 1080x1080 and reference local photography gallery assets',
  );

  const paintingCol = GALLERY_COLLECTIONS.painting;
  assert.equal(paintingCol.comingSoon, false);
  assert.equal(
    paintingCol.items.length,
    37,
    'painting gallery must expose all 37 WebP artworks',
  );
  assert.ok(
    paintingCol.items.every(
      (it) =>
        it.heightAt1080p === 1080 &&
        it.widthAt1080p === 1080 &&
        it.imageUrl.startsWith('/assets/gallery/painting/'),
    ),
    'painting plates must be 1080x1080 and reference local painting gallery assets',
  );

  // 4. Mobile & 2D Editorial view opens the fullscreen kinetic gallery modal before route fallback
  const fs = await import('node:fs');
  const path = await import('node:path');
  const editorialSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/ui/Editorial2DView.tsx'),
    'utf8',
  );
  const firstGalleryIdx = editorialSource.indexOf('if (galleryId) {\n                            onOpenGallery(galleryId);');
  const firstGalleryCrIdx = editorialSource.indexOf('if (galleryId) {\r\n                            onOpenGallery(galleryId);');
  assert.ok(
    firstGalleryIdx !== -1 || firstGalleryCrIdx !== -1,
    'Editorial2DView must prioritize onOpenGallery(galleryId) so mobile opens the same fullscreen kinetic gallery as PC',
  );
});

test('ContactTelephoneStation renders a vintage number-pad landline desk phone that rests on the desk and lifts its handset when selected', async () => {
  const { createHobbyStationGroup } = await import('../components/HobbyStation');
  const contactStation = HOBBY_STATION_MAP.contact;
  const handle = createHobbyStationGroup(contactStation, 1);

  const phoneRoot = handle.rootGroup.getObjectByName('ContactTelephoneStation');
  const handsetPivot = handle.rootGroup.getObjectByName('PhoneHandsetPivot');
  const keypadGrid = handle.rootGroup.getObjectByName('PhoneKeypadGrid');
  const plungers = handle.rootGroup.getObjectByName('PhoneCradlePlungers');
  const coiledCord = handle.rootGroup.getObjectByName('PhoneCoiledCord');
  const numberPlate = handle.rootGroup.getObjectByName('PhoneNumberPlate');

  assert.ok(phoneRoot, 'Contact station must mount ContactTelephoneStation');
  assert.equal(
    phoneRoot!.userData.inspectPropId,
    'contact-phone',
    'Telephone must tag inspectPropId contact-phone',
  );
  assert.ok(handsetPivot, 'Telephone must include PhoneHandsetPivot');
  assert.ok(keypadGrid, 'Telephone must include 3x4 PhoneKeypadGrid');
  assert.ok(plungers, 'Telephone must include animated PhoneCradlePlungers');
  assert.ok(coiledCord, 'Telephone must include coiled PhoneCoiledCord');
  assert.ok(numberPlate, 'Telephone must include front PhoneNumberPlate');

  // Verify all 12 Touch-Tone number keys exist
  for (const digit of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']) {
    assert.ok(
      handle.rootGroup.getObjectByName(`PhoneKey_${digit}`),
      `Telephone keypad must include key "${digit}"`,
    );
  }

  const restingHandsetY = handsetPivot!.position.y;
  assert.equal(
    plungers!.position.y,
    0,
    'Hook-switch plungers must start depressed while handset rests on cradle',
  );

  // Animate active / lifted handset state
  assert.ok(handle.updateEnvelopeAnimation, 'Contact handle must expose animation updater');
  for (let step = 0; step < 30; step++) {
    handle.updateEnvelopeAnimation!(1.0, 0.08, step * 0.08);
  }

  assert.ok(
    handsetPivot!.position.y > restingHandsetY + 0.04,
    `Handset must lift off cradle when active (y=${handsetPivot!.position.y.toFixed(3)} vs rest=${restingHandsetY.toFixed(3)})`,
  );
  assert.ok(
    plungers!.position.y > 0.005,
    `Cradle plungers must pop upward when handset lifts (y=${plungers!.position.y.toFixed(4)})`,
  );
});

test('HoverLabel pop up is completely disabled in the folio section (activeSection === 1)', async () => {
  const { HoverLabel } = await import('../components/HoverLabel');

  // Verify HoverLabel component exists and is a callable functional component
  assert.equal(typeof HoverLabel, 'function');

  // When in folio section (activeSection === 1), HoverLabel must return null
  const folioResult = HoverLabel({
    hoveredState: {
      id: 'monitor',
      x: 300,
      y: 200,
    },
    activeSection: 1,
  });
  assert.equal(
    folioResult,
    null,
    'HoverLabel must return null in folio section (activeSection === 1)',
  );

  // When explicit disabled prop is true
  const disabledResult = HoverLabel({
    hoveredState: {
      id: 'painting',
      x: 300,
      y: 200,
    },
    disabled: true,
  });
  assert.equal(
    disabledResult,
    null,
    'HoverLabel must return null when disabled=true',
  );

  // In another section with valid hovered state, HoverLabel renders JSX
  const overviewResult = HoverLabel({
    hoveredState: {
      id: 'painting',
      x: 300,
      y: 200,
    },
    activeSection: 0,
    isScrolling: false,
  });
  assert.ok(
    overviewResult !== null,
    'HoverLabel should render outside the folio section when hovered',
  );
});

test('scroll-snapping normalizes DOM_DELTA_LINE / DOM_DELTA_PAGE wheel units and accumulates fine trackpad gestures', async () => {
  const {
    accumulateWheelDelta,
    normalizeWheelDelta,
    shouldYieldWheelToScrollPanel,
  } = await import('../hooks/useScrollCamera');

  // 1. Pixel mode passes through directly
  assert.equal(normalizeWheelDelta(100, 0, 0, 900), 100);
  // 2. Firefox / Linux line-mode wheel (deltaMode === 1, typical deltaY = 3) scales into reliable px delta
  assert.equal(normalizeWheelDelta(3, 0, 1, 900), 84);
  // 3. Page-mode wheel (deltaMode === 2) scales by 85% viewport height
  assert.equal(normalizeWheelDelta(1, 0, 2, 900), 765);

  // 4. Fine trackpad ticks (e.g. 8px each) accumulate to trigger a single snap (+1)
  const acc = { accumulated: 0, lastEventAt: 0 };
  assert.equal(accumulateWheelDelta(acc, 8, 1000, 24, 180), 0);
  assert.equal(accumulateWheelDelta(acc, 8, 1020, 24, 180), 0);
  assert.equal(accumulateWheelDelta(acc, 9, 1040, 24, 180), 1);
  assert.equal(acc.accumulated, 0, 'Accumulator must reset after firing a step');

  // 5. Reversing direction mid-gesture resets prior opposing residual delta
  assert.equal(accumulateWheelDelta(acc, 14, 2000, 24, 180), 0);
  assert.equal(accumulateWheelDelta(acc, -12, 2020, 24, 180), 0);
  assert.equal(accumulateWheelDelta(acc, -14, 2040, 24, 180), -1);

  // 6. Idle gap (> 180ms) discards stale partial delta when explicit 180ms window is passed
  assert.equal(accumulateWheelDelta(acc, 18, 3000, 24, 180), 0);
  assert.equal(accumulateWheelDelta(acc, 10, 3400, 24, 180), 0);

  // 7. Default responsive settings count gentle 10px wheel notches and preserve intent across 300ms pauses
  const responsiveAcc = { accumulated: 0, lastEventAt: 0 };
  assert.equal(accumulateWheelDelta(responsiveAcc, 5, 4000), 0);
  assert.equal(accumulateWheelDelta(responsiveAcc, 5, 4300), 1);
  assert.equal(accumulateWheelDelta(responsiveAcc, 10, 4800), 1);

  // 8. Inner scroll-panel yielding ignores minor subpixel/DPI overflow and respects edge tolerances
  assert.equal(
    shouldYieldWheelToScrollPanel(
      { scrollHeight: 520, clientHeight: 500, scrollTop: 0 },
      40,
      'auto',
    ),
    false,
    'Minor <=24px overflow must not trap section scroll-snapping',
  );
  assert.equal(
    shouldYieldWheelToScrollPanel(
      { scrollHeight: 900, clientHeight: 500, scrollTop: 0 },
      40,
      'hidden',
    ),
    false,
    'Non-scrollable overflow-hidden containers must never trap wheel events',
  );
  assert.equal(
    shouldYieldWheelToScrollPanel(
      { scrollHeight: 900, clientHeight: 500, scrollTop: 120 },
      40,
      'auto',
    ),
    true,
    'Genuinely scrollable panel in the middle of its travel yields downward scroll',
  );
  assert.equal(
    shouldYieldWheelToScrollPanel(
      { scrollHeight: 900, clientHeight: 500, scrollTop: 392 },
      40,
      'auto',
    ),
    false,
    'Panel within 12px DPI tolerance of bottom edge releases scroll to advance section',
  );
  assert.equal(
    shouldYieldWheelToScrollPanel(
      { scrollHeight: 900, clientHeight: 500, scrollTop: 6 },
      -40,
      'auto',
    ),
    false,
    'Panel within 8px DPI tolerance of top edge releases upward scroll to previous section',
  );
});

test('Software & Creative Tools manifest includes 16 verified local SVG tools (with Procreate), keeps Affinity toggleable, excludes Sketchfab, and reports Spline honestly', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    SOFTWARE_CATEGORIES,
    SOFTWARE_INVENTORY,
    getActiveSoftwareTools,
    getSoftwarePropId,
    getSoftwareToolByPropId,
    isSoftwareBadgePropId,
  } = await import('../components/software-display/softwareData');

  assert.equal(SOFTWARE_CATEGORIES.length, 6, 'Must define 6 discipline categories');

  const active = getActiveSoftwareTools();
  assert.equal(
    active.length,
    16,
    `Expected 16 active verified software tools (15 core + Procreate), found ${active.length}`,
  );

  // Procreate must be active & verified
  const procreate = SOFTWARE_INVENTORY.find((t) => t.id === 'procreate');
  assert.ok(procreate && procreate.included && procreate.verificationStatus === 'verified');

  // Affinity must remain in config with verified SVG, toggled off (included: false)
  const affinity = SOFTWARE_INVENTORY.find((t) => t.id === 'affinity');
  assert.ok(
    affinity &&
      affinity.included === false &&
      affinity.verificationStatus === 'verified' &&
      affinity.svgPath === '/assets/software-logos/affinity.svg',
  );

  // Spline must be recorded honestly as unavailable (never fabricated)
  const spline = SOFTWARE_INVENTORY.find((t) => t.id === 'spline');
  assert.ok(
    spline &&
      spline.included === false &&
      spline.verificationStatus === 'unavailable' &&
      spline.svgPath === null,
  );

  // Sketchfab must NOT appear in software inventory
  assert.equal(
    SOFTWARE_INVENTORY.some((t) => t.id.toLowerCase().includes('sketchfab') || t.name.toLowerCase().includes('sketchfab')),
    false,
    'Sketchfab must not be added as a creative software badge',
  );

  // Verify propId helper round-trip
  const blenderPropId = getSoftwarePropId('blender');
  assert.equal(isSoftwareBadgePropId(blenderPropId), true);
  assert.equal(getSoftwareToolByPropId(blenderPropId)?.name, 'Blender');

  // Validate EVERY local SVG file referenced in SOFTWARE_INVENTORY on disk
  for (const item of SOFTWARE_INVENTORY) {
    if (!item.svgPath) continue;
    assert.ok(
      item.svgPath.startsWith('/assets/software-logos/') && item.svgPath.endsWith('.svg'),
      `${item.id} svgPath must live under /assets/software-logos/*.svg`,
    );
    const fullPath = path.join(process.cwd(), 'public', item.svgPath);
    assert.ok(fs.existsSync(fullPath), `Missing local SVG asset for ${item.id} at ${fullPath}`);
    const content = fs.readFileSync(fullPath, 'utf8');
    assert.ok(content.includes('<svg') && content.includes('</svg>'), `${item.id} must be valid SVG XML`);
    assert.ok(/viewBox\s*=\s*["'][^"']+["']/i.test(content), `${item.id} SVG must preserve viewBox`);
    assert.equal(/<image\b/i.test(content), false, `${item.id} SVG must not embed raster <image> tags`);
    assert.equal(/data:image\//i.test(content), false, `${item.id} SVG must not embed base64 raster data`);
    assert.equal(
      /(?:href|src)\s*=\s*["']https?:/i.test(content),
      false,
      `${item.id} SVG must not reference external URLs`,
    );
    assert.ok(
      /<(path|circle|rect|polygon|ellipse|polyline|g)\b/i.test(content),
      `${item.id} SVG must contain vector geometry`,
    );
  }
});

test('3D SoftwareToolsDisplayBoard fits cleanly on the back-left wall with zero clipping and frames perpendicular badge inspection', async () => {
  const THREE = await import('three');
  const { createSoftwareDisplayController } = await import(
    '../components/software-display/SoftwareDisplay'
  );
  const {
    PropInspectionManager,
    computePropInspectionCameraFrame,
    isStationaryInspectableProp,
  } = await import('../components/PropInspector');

  const scene = new THREE.Scene();
  const display = createSoftwareDisplayController(1);
  scene.add(display.rootGroup);
  scene.updateMatrixWorld(true);

  assert.equal(display.badges.length, 16, '3D board must mount all 16 active verified software badges');
  assert.equal(
    display.propMetas.length,
    17,
    '3D board must expose all 16 software badges plus the software-board frame',
  );

  // Verify board bounding box sits cleanly on the back-right wall: clears hobby rack right edge (X=+0.22),
  // back wall right edge (X=+1.60), desk gear below (Y<=1.02), and ceiling cornice (Y=2.40)
  const boardBox = new THREE.Box3().setFromObject(display.rootGroup);
  assert.ok(
    boardBox.min.x > 0.22 + 0.10,
    `Board min.x (${boardBox.min.x.toFixed(3)}) must clear hobby rack right upright (+0.22)`,
  );
  assert.ok(
    boardBox.max.x < ROOM_CONSTANTS.width / 2 - 0.05,
    `Board max.x (${boardBox.max.x.toFixed(3)}) must clear back wall right edge (${ROOM_CONSTANTS.width / 2})`,
  );
  assert.ok(
    boardBox.min.y > 1.28,
    `Board min.y (${boardBox.min.y.toFixed(3)}) must sit cleanly above the desk gear`,
  );
  assert.ok(
    boardBox.max.y < ROOM_CONSTANTS.wallHeight - 0.15,
    `Board max.y (${boardBox.max.y.toFixed(3)}) must clear ceiling cornice`,
  );

  // Register badges with PropInspectionManager and verify stationary lock, hover elevation, and perpendicular inspection framing
  const inspector = new PropInspectionManager();
  inspector.registerProps(display.propMetas);

  const blenderMeta = display.propMetas.find((p) => p.propId === 'software-badge-blender');
  assert.ok(blenderMeta, 'Blender badge must be registered as inspectable prop');
  assert.equal(isStationaryInspectableProp(blenderMeta!.propId), true);

  const frame = computePropInspectionCameraFrame(blenderMeta!.object, blenderMeta!.propId);
  const badgeBox = new THREE.Box3().setFromObject(blenderMeta!.object);
  const badgeCenter = new THREE.Vector3();
  badgeBox.getCenter(badgeCenter);
  assert.ok(
    frame.position[2] > badgeCenter.z + 0.30,
    `Software badge inspection camera Z (${frame.position[2].toFixed(3)}) must sit cleanly in front of wall badge (${badgeCenter.z.toFixed(3)})`,
  );

  // Verify smooth hover elevation on SoftwareDisplay.update without mutating rootGroup X/Y
  const blenderHandle = display.badges.find((b) => b.tool.id === 'blender')!;
  const initialPivotZ = blenderHandle.plaquePivot.position.z;
  for (let i = 0; i < 15; i++) {
    display.update(0.03, blenderHandle.propId, null);
  }
  assert.ok(
    blenderHandle.plaquePivot.position.z > initialPivotZ + 0.008,
    'Hovered software badge must subtly elevate forward along +Z',
  );
  assert.ok(
    blenderHandle.plaquePivot.scale.x > 1.03,
    'Hovered software badge must gently scale up',
  );

  // Verify the Software scroll-snapping camera section frames the full board cleanly on desktop and mobile
  const softwareState = CAMERA_STATES.find((s) => s.id === 'software')!;
  assert.ok(softwareState, 'CAMERA_STATES must include the software snap section');
  const boardCenter = new THREE.Vector3();
  boardBox.getCenter(boardCenter);

  const deskCam = new THREE.PerspectiveCamera(softwareState.fov, 16 / 9, 0.08, 45);
  deskCam.position.set(...softwareState.cameraPosition);
  deskCam.lookAt(...softwareState.cameraTarget);
  deskCam.updateMatrixWorld(true);
  deskCam.updateProjectionMatrix();
  const deskNdc = boardCenter.clone().project(deskCam);
  assert.ok(
    deskNdc.x >= -0.55 && deskNdc.x <= -0.18,
    `Software board desktop projected NDC.x (${deskNdc.x.toFixed(3)}) must sit cleanly left of the right editorial panel`,
  );
  assert.ok(
    deskNdc.y >= -0.22 && deskNdc.y <= 0.22,
    `Software board desktop projected NDC.y (${deskNdc.y.toFixed(3)}) must be vertically centered`,
  );

  const mobAspect = 390 / 844;
  const mobFrame = getResponsiveCameraFrame(softwareState, mobAspect);
  const mobCam = new THREE.PerspectiveCamera(mobFrame.fov, mobAspect, 0.08, 45);
  mobCam.position.set(...mobFrame.position);
  mobCam.lookAt(...mobFrame.target);
  mobCam.updateMatrixWorld(true);
  mobCam.updateProjectionMatrix();
  const mobNdc = boardCenter.clone().project(mobCam);
  assert.ok(
    mobNdc.x >= -0.14 && mobNdc.x <= 0.14,
    `Software board mobile projected NDC.x (${mobNdc.x.toFixed(3)}) must be horizontally centered`,
  );
  assert.ok(
    mobNdc.y >= 0.14 && mobNdc.y <= 0.48,
    `Software board mobile projected NDC.y (${mobNdc.y.toFixed(3)}) must sit in the upper 3D showcase zone`,
  );

  display.dispose();
});

test('3D objects provide rich clickable details, preserve nested sub-prop tags, and frame stations with authored studio poses', async () => {
  const THREE = await import('three');
  const { getRichPropDetails } = await import('../content/propDetails');
  const { buildFurnitureWithSystems } = await import('../components/Furniture');
  const {
    PropInspectionManager,
    computePropInspectionCameraFrame,
    isStationaryInspectableProp,
  } = await import('../components/PropInspector');
  const { HOBBY_STATION_MAP } = await import('./hobbyStations');

  // 1. Non-snap 3D stations resolve full craft details, specs, skills, and authored left-balanced camera framing
  for (const stationId of [
    'gaming',
    'selfhosting',
    'electronics',
    'piano',
    'printing',
  ] as const) {
    const propId = `station-${stationId}`;
    const details = getRichPropDetails({
      propId,
      title: HOBBY_STATION_MAP[stationId].shortLabel,
      category: HOBBY_STATION_MAP[stationId].categoryMeta,
      subtitle: HOBBY_STATION_MAP[stationId].tagline,
      state: 'selected',
    });
    assert.equal(details.title, HOBBY_STATION_MAP[stationId].name);
    assert.ok(details.description.length > 40, `${propId} must have a rich description`);
    assert.ok(details.specs.length >= 2, `${propId} must include specs`);
    assert.ok(details.tags.length >= 2, `${propId} must include discipline tags`);

    const dummyGroup = new THREE.Group();
    const frame = computePropInspectionCameraFrame(dummyGroup, propId);
    assert.deepEqual(frame.position, HOBBY_STATION_MAP[stationId].cameraPosition);
    assert.deepEqual(frame.target, HOBBY_STATION_MAP[stationId].cameraTarget);
    assert.equal(frame.fov, HOBBY_STATION_MAP[stationId].fov);
  }

  // 2. Academic certificates & brand plaques pull verified education/certification details
  const bfaDetails = getRichPropDetails({
    propId: 'cert-bfa-painting',
    title: 'BFA',
    category: 'GCFA',
    subtitle: '',
    state: 'selected',
  });
  assert.ok(bfaDetails.title.includes('Bachelor of Fine Arts'));
  assert.ok(
    bfaDetails.specs.some((s) => s.value.includes('First Class Distinction')),
    'BFA certificate must surface First Class Distinction standing',
  );
  assert.equal(bfaDetails.linkAction?.kind, 'resume');

  const epicDetails = getRichPropDetails({
    propId: 'plaque-cert-epic-unreal',
    title: 'Epic Games',
    category: 'Epic Games',
    subtitle: '',
    state: 'selected',
  });
  assert.ok(
    epicDetails.highlights && epicDetails.highlights.length >= 3,
    'Epic Games plaque must list its 3 completed curriculum courses',
  );

  // 3. New clickable studio props are registered in Furniture.tsx and locked stationary on hover
  const { inspectableProps } = buildFurnitureWithSystems(1);
  const propIds = new Set(inspectableProps.map((p) => p.propId));
  for (const id of [
    'pc-tower',
    'ergonomic-chair',
    'corner-sketchbooks',
    'studio-headphones',
    'standalone-gpu',
    'blog-notebook',
  ]) {
    assert.ok(propIds.has(id), `Expected furniture prop '${id}' to be clickable & registered`);
  }
  for (const id of [
    'pc-tower',
    'ergonomic-chair',
    'corner-sketchbooks',
    'studio-headphones',
    'wall-identity',
  ]) {
    assert.equal(
      isStationaryInspectableProp(id),
      true,
      `Furniture/wall prop '${id}' must remain stationary on hover/select`,
    );
    const rich = getRichPropDetails({
      propId: id,
      title: id,
      category: 'STUDIO',
      subtitle: '',
      state: 'selected',
    });
    assert.ok(rich.description.length > 40, `Expected rich description for '${id}'`);
    assert.ok(rich.specs.length >= 2, `Expected specs for '${id}'`);
  }

  // 4. Registering a parent station wrapper preserves nested sub-prop inspectPropId tags
  const parentGroup = new THREE.Group();
  const childMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.1, 0.1),
    new THREE.MeshStandardMaterial(),
  );
  childMesh.userData.inspectPropId = 'esp32-module';
  parentGroup.add(childMesh);

  const inspector = new PropInspectionManager();
  inspector.registerProp({
    propId: 'esp32-module',
    title: 'ESP32',
    category: 'ELECTRONICS',
    subtitle: 'MCU',
    object: childMesh,
  });
  inspector.registerProp({
    propId: 'station-electronics',
    title: 'Electronics',
    category: 'ELECTRONICS',
    subtitle: 'Bench',
    object: parentGroup,
  });
  assert.equal(
    childMesh.userData.inspectPropId,
    'esp32-module',
    'Parent station registration must never overwrite child sub-prop inspectPropId',
  );
});

test('Studio SSAO preset calibrates balanced architectural depth, excludes transparent overlays from G-buffer, and 3D click router jumps directly to sections or inspects secondary objects', async () => {
  const THREE = await import('three');
  const {
    STUDIO_SSAO_PRESET,
    computeDynamicSSAOIntensity,
    shouldExcludeFromSSAOGBuffer,
  } = await import('../utils/studioSSAO');
  const {
    resolve3DClickRoute,
    resolveHoverActionHint,
    resolvePrimarySectionForTarget,
  } = await import('../utils/studioClickRouter');

  // 1. Balanced architectural SSAO intensity modulates smoothly across room, isolated, and monitor views
  const roomAo = computeDynamicSSAOIntensity(0, false);
  const isolatedAo = computeDynamicSSAOIntensity(0, true);
  const monitorAo = computeDynamicSSAOIntensity(0.8, false);
  assert.equal(roomAo, STUDIO_SSAO_PRESET.roomBlendIntensity);
  assert.ok(roomAo > 0.6 && roomAo <= 0.95, 'Room SSAO should provide balanced architectural depth');
  assert.ok(isolatedAo > 0 && isolatedAo < roomAo, 'Isolated backdrop should soften AO to avoid dark rims');
  assert.equal(monitorAo, 0, 'Monitor OS view must fade SSAO to 0');

  // 2. G-buffer exclusion keeps opaque room geometry while excluding glass, contact shadows, and outlines
  const opaqueDesk = new THREE.Mesh(
    new THREE.BoxGeometry(1, 0.05, 0.6),
    new THREE.MeshStandardMaterial({ roughness: 0.72 }),
  );
  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.4),
    new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.25, depthWrite: false }),
  );
  const contactDecal = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.4),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.45, depthWrite: false }),
  );
  assert.equal(shouldExcludeFromSSAOGBuffer(opaqueDesk), false, 'Opaque desk must cast SSAO');
  assert.equal(shouldExcludeFromSSAOGBuffer(glassPane), true, 'Glass enclosure pane must be excluded from AO depth pass');
  assert.equal(shouldExcludeFromSSAOGBuffer(contactDecal), true, 'Contact shadow decal must be excluded from AO depth pass');

  // 3. Clicking any primary-section object or sub-prop jumps straight to its section
  // Order: 0 overview -> 1 monitor -> 2 software -> 3 contact
  const monitorRoute = resolve3DClickRoute({
    propId: null,
    hobbyId: 'monitor',
    drawerId: null,
    monitorUvHit: null,
    activeSection: 0,
  });
  assert.equal(monitorRoute.kind, 'section');
  assert.equal(monitorRoute.sectionId, 'monitor');
  assert.equal(monitorRoute.sectionIndex, 1);

  const softwareBoardRoute = resolve3DClickRoute({
    propId: 'software-board',
    hobbyId: null,
    drawerId: null,
    monitorUvHit: null,
    activeSection: 0,
  });
  assert.equal(softwareBoardRoute.kind, 'section');
  assert.equal(softwareBoardRoute.sectionId, 'software');
  assert.equal(softwareBoardRoute.sectionIndex, 2);

  const softwareBadgeRoute = resolve3DClickRoute({
    propId: 'software-badge-blender',
    hobbyId: null,
    drawerId: null,
    monitorUvHit: null,
    activeSection: 2,
  });
  assert.equal(softwareBadgeRoute.kind, 'prop');
  assert.equal(softwareBadgeRoute.propId, 'software-badge-blender');

  const contactRoute = resolve3DClickRoute({
    propId: 'contact-phone',
    hobbyId: null,
    drawerId: null,
    monitorUvHit: null,
    activeSection: 0,
  });
  assert.equal(contactRoute.kind, 'section');
  assert.equal(contactRoute.sectionId, 'contact');
  assert.equal(contactRoute.sectionIndex, 3);

  // 4. Clicking secondary studio stations & props zooms in for 3D detail inspection
  // (Digital Painting, Painting & Photography are non-snapping studio props that open their respective galleries)
  const ipadRoute = resolve3DClickRoute({
    propId: 'ipad',
    hobbyId: null,
    drawerId: null,
    monitorUvHit: null,
    activeSection: 0,
  });
  assert.equal(ipadRoute.kind, 'prop');
  assert.equal(ipadRoute.propId, 'ipad');
  assert.equal(ipadRoute.galleryId, 'digital-painting');
  const easelRoute = resolve3DClickRoute({
    propId: 'painting-easel',
    hobbyId: null,
    drawerId: null,
    monitorUvHit: null,
    activeSection: 0,
  });
  assert.equal(easelRoute.kind, 'prop');
  assert.equal(easelRoute.propId, 'painting-easel');
  assert.equal(easelRoute.galleryId, 'painting');

  const rolledCanvasRoute = resolve3DClickRoute({
    propId: 'rolled-canvas',
    hobbyId: null,
    drawerId: null,
    monitorUvHit: null,
    activeSection: 0,
  });
  assert.equal(rolledCanvasRoute.kind, 'prop');
  assert.equal(rolledCanvasRoute.propId, 'rolled-canvas');
  assert.equal(rolledCanvasRoute.galleryId, 'painting');

  const cameraRoute = resolve3DClickRoute({
    propId: null,
    hobbyId: 'photography',
    drawerId: null,
    monitorUvHit: null,
    activeSection: 0,
  });
  assert.equal(cameraRoute.kind, 'prop');
  assert.equal(cameraRoute.propId, 'station-photography');
  assert.equal(cameraRoute.galleryId, 'photography');

  const printerRoute = resolve3DClickRoute({
    propId: 'station-printing',
    hobbyId: 'printing',
    drawerId: null,
    monitorUvHit: null,
    activeSection: 0,
  });
  assert.equal(printerRoute.kind, 'prop');
  assert.equal(printerRoute.propId, 'station-printing');

  const pianoRoute = resolve3DClickRoute({
    propId: null,
    hobbyId: 'piano',
    drawerId: null,
    monitorUvHit: null,
    activeSection: 0,
  });
  assert.equal(pianoRoute.kind, 'prop');
  assert.equal(pianoRoute.propId, 'station-piano');

  const drawerRoute = resolve3DClickRoute({
    propId: 'drawer-1',
    hobbyId: null,
    drawerId: 1,
    monitorUvHit: null,
    activeSection: 0,
  });
  assert.equal(drawerRoute.kind, 'drawer');
  assert.equal(drawerRoute.drawerId, 1);

  // 5. Hover hints reflect the exact click outcome
  assert.equal(resolveHoverActionHint('painting-easel', null, false), 'Inspect');
  assert.equal(resolveHoverActionHint(null, 'photography', false), 'Inspect');
  assert.equal(resolveHoverActionHint('ipad', null, false), 'Inspect');
  assert.equal(resolveHoverActionHint('software-board', null, false), 'View Section');
  assert.equal(resolveHoverActionHint('software-badge-blender', null, false), 'Inspect');
  assert.equal(resolveHoverActionHint('station-printing', 'printing', false), 'Inspect');
  assert.equal(resolveHoverActionHint('drawer-2', null, true), 'Open Drawer');
  assert.equal(resolvePrimarySectionForTarget('station-piano', 'piano'), null);
});

test('Left wall uses stacked portrait-above-typography identity paired with the vertical backlit Behance Showcase display', async () => {
  const THREE = await import('three');
  const { buildRoomGroup } = await import('../components/Room');
  const {
    BEHANCE_DISPLAY_PROP_ID,
    BEHANCE_GLOW_MESH_NAME,
    BEHANCE_SCREEN_MESH_NAME,
  } = await import('../components/BehanceWallDisplay');
  const {
    BEHANCE_PROFILE_URL,
    BEHANCE_SHOWCASE_PROJECTS,
    resolveBehanceScreenUV,
  } = await import('../content/behanceProjects');
  const {
    computePropInspectionCameraFrame,
    isStationaryInspectableProp,
  } = await import('../components/PropInspector');
  const { resolveHoverActionHint } = await import('../utils/studioClickRouter');

  const room = buildRoomGroup(1);
  room.updateMatrixWorld(true);

  const identity = room.getObjectByName('PersonalWallIdentity_DineshA');
  const logoCard = room.getObjectByName('DeenWallLogoCard');
  const nameCard = room.getObjectByName('DineshAWallTypography');
  const behanceGroup = room.getObjectByName('BehanceShowcaseDisplay');
  const behanceScreen = room.getObjectByName(BEHANCE_SCREEN_MESH_NAME);
  const behanceGlow = room.getObjectByName(BEHANCE_GLOW_MESH_NAME);

  assert.ok(identity, 'Stacked wall identity group must exist');
  assert.ok(logoCard, 'Circular Deen portrait logo must exist');
  assert.ok(nameCard, 'DINESH A typography badge must exist');
  assert.ok(behanceGroup, 'BehanceShowcaseDisplay must exist on the left wall');
  assert.ok(behanceScreen, 'BehanceShowcaseScreen mesh must exist');
  assert.ok(behanceGlow, 'BehanceBacklightHalo mesh must exist');

  // 1. Portrait logo is stacked directly above DINESH A typography on the left half of the left wall
  const logoWorld = new THREE.Vector3();
  const nameWorld = new THREE.Vector3();
  logoCard.getWorldPosition(logoWorld);
  nameCard.getWorldPosition(nameWorld);
  assert.ok(
    logoWorld.y > nameWorld.y + 0.35,
    `Circular portrait Y (${logoWorld.y.toFixed(2)}) must sit cleanly above DINESH A typography Y (${nameWorld.y.toFixed(2)})`,
  );
  assert.ok(
    Math.abs(logoWorld.z - nameWorld.z) < 0.02,
    'Circular portrait and DINESH A typography must be vertically centered on the same Z axis',
  );

  // 2. Behance display sits on the front-left half of the left wall (more positive Z) with clean alabaster gap from inner identity
  const identityBox = new THREE.Box3().setFromObject(identity);
  const behanceBox = new THREE.Box3().setFromObject(behanceScreen);
  assert.ok(
    behanceBox.min.z > identityBox.max.z + 0.15,
    `Behance display (minZ=${behanceBox.min.z.toFixed(2)}) must leave clean wall gap from stacked identity (maxZ=${identityBox.max.z.toFixed(2)})`,
  );
  assert.ok(
    behanceBox.max.z < ROOM_CONSTANTS.depth / 2 - 0.12,
    'Behance display must stay cleanly clear of the front-left wall edge',
  );
  assert.ok(
    identityBox.min.z > -ROOM_CONSTANTS.depth / 2 + 0.12,
    'Stacked wall identity must stay cleanly clear of the back-left corner',
  );
  assert.ok(
    behanceBox.min.y > 1.12 && behanceBox.max.y < ROOM_CONSTANTS.wallHeight - 0.12,
    `Behance display vertical span [${behanceBox.min.y.toFixed(2)}, ${behanceBox.max.y.toFixed(2)}] must clear desk props below and cornice above`,
  );

  // 3. Backlight halo and transparent wall identity decals must be excluded from SSAO G-buffer and depthWrite
  const { shouldExcludeFromSSAOGBuffer } = await import('../utils/studioSSAO');
  assert.equal(behanceGlow.userData.excludeFromSSAO, true);
  assert.equal(
    ((behanceGlow as THREE.Mesh).material as THREE.MeshBasicMaterial).depthWrite,
    false,
  );
  assert.equal(
    shouldExcludeFromSSAOGBuffer(logoCard),
    true,
    'DeenWallLogoCard must be excluded from SSAO G-buffer to prevent rectangular quad shadows',
  );
  assert.equal(
    shouldExcludeFromSSAOGBuffer(nameCard),
    true,
    'DineshAWallTypography must be excluded from SSAO G-buffer to prevent rectangular quad shadows',
  );

  // 4. Behance display is stationary on hover, has Preview Projects cue, and valid perpendicular inspection camera
  assert.equal(isStationaryInspectableProp(BEHANCE_DISPLAY_PROP_ID), true);
  assert.equal(
    resolveHoverActionHint(BEHANCE_DISPLAY_PROP_ID, null, false),
    'Open Behance',
  );
  const frame = computePropInspectionCameraFrame(
    behanceGroup,
    BEHANCE_DISPLAY_PROP_ID,
  );
  assert.ok(
    frame.position[0] > -0.2 && frame.target[0] < -1.4,
    'Behance inspection camera must view the left-wall display perpendicularly from inside the room',
  );

  // 5. All 21 Behance showcase items have official Behance gallery URLs, local Behance thumbnails,
  //    smooth scrolling animation, hover deceleration, and accurate scrolled UV hit-testing
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    BEHANCE_BASE_SCROLL_SPEED,
    BEHANCE_HOVER_SCROLL_SPEED,
  } = await import('../components/BehanceWallDisplay');
  const {
    BEHANCE_CANVAS_H,
    BEHANCE_CANVAS_W,
    BEHANCE_FEED_LAYOUT,
  } = await import('../content/behanceProjects');

  assert.equal(BEHANCE_SHOWCASE_PROJECTS.length, 24);
  for (const p of BEHANCE_SHOWCASE_PROJECTS) {
    assert.ok(
      p.behanceUrl.startsWith('https://www.behance.net/gallery/') ||
        p.behanceUrl.startsWith('/double-stats/') ||
        p.behanceUrl.startsWith('/digital-game-design/') ||
        p.behanceUrl.startsWith('/co-stargaze/') ||
        p.behanceUrl.startsWith('/skygrid/'),
      `Project ${p.title} must link directly to its showcase or Behance gallery URL`,
    );
    const localFile = path.join(process.cwd(), 'public', p.imagePath);
    assert.ok(
      fs.existsSync(localFile),
      `Downloaded Behance thumbnail must exist at ${localFile}`,
    );
  }

  // Test animated scrolling & hover slow-down on the Behance controller
  const ctrl = room.userData.behanceController as {
    update: (dt: number, visible?: boolean) => void;
    setDisplayHovered: (h: boolean) => void;
    getScrollOffsetPx: () => number;
    getCurrentSpeedPx: () => number;
    dispose: () => void;
  };
  assert.ok(ctrl, 'roomGroup must expose behanceController');

  const initialOffset = ctrl.getScrollOffsetPx();
  for (let s = 0; s < 10; s++) ctrl.update(0.05, true);
  const afterNormalScroll = ctrl.getScrollOffsetPx();
  assert.ok(
    afterNormalScroll > initialOffset + BEHANCE_BASE_SCROLL_SPEED * 0.35,
    'Behance display must scroll smoothly forward when idle',
  );

  // Hovering engages smooth deceleration toward BEHANCE_HOVER_SCROLL_SPEED
  ctrl.setDisplayHovered(true);
  for (let s = 0; s < 20; s++) ctrl.update(0.05, true);
  assert.ok(
    ctrl.getCurrentSpeedPx() < BEHANCE_BASE_SCROLL_SPEED * 0.4 &&
      ctrl.getCurrentSpeedPx() >= BEHANCE_HOVER_SCROLL_SPEED - 0.5,
    `Hovering must slow scroll speed (${ctrl.getCurrentSpeedPx().toFixed(1)} px/s) down toward ${BEHANCE_HOVER_SCROLL_SPEED} px/s`,
  );

  // Dynamic UV picking matches every tile in the scrolling layout when scrolled to bring it into view
  for (const tile of BEHANCE_FEED_LAYOUT.tiles) {
    const scrollToBringTop = Math.max(0, tile.y - 40);
    const visibleY = tile.y - scrollToBringTop + tile.h * 0.5;
    const u = (tile.x + tile.w * 0.5) / BEHANCE_CANVAS_W;
    const v = 1 - visibleY / BEHANCE_CANVAS_H;
    const hit = resolveBehanceScreenUV(u, v, scrollToBringTop);
    assert.ok(hit && hit.type === 'project', `Tile ${tile.project.title} must resolve via scrolled UV`);
    assert.equal(hit.index, tile.index);
    assert.equal(hit.project.id, tile.project.id);
  }
  const footerHit = resolveBehanceScreenUV(0.5, 0.06, afterNormalScroll);
  assert.ok(footerHit && footerHit.type === 'footer' && footerHit.url === BEHANCE_PROFILE_URL);

  ctrl.dispose();
});

test('3D scroll-snapping ignores hidden 2D scroll overlay and inactive Editorial2DView never intercepts 3D wheel or clicks', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { isVisibleScrollContainer, shouldYieldWheelToScrollPanel } =
    await import('../hooks/useScrollCamera');

  // 1. editorial-2d-scroll-container must NEVER be treated as a visible 3D scroll panel
  assert.equal(
    isVisibleScrollContainer(
      {
        dataset: { testid: 'editorial-2d-scroll-container' },
        clientHeight: 900,
        clientWidth: 1440,
      },
      { display: 'block', visibility: 'visible', opacity: '1', pointerEvents: 'auto' },
    ),
    false,
  );

  // 2. Hidden / opacity-0 / pointer-events-none / collapsed panels must be ignored
  assert.equal(
    isVisibleScrollContainer(
      { dataset: {}, clientHeight: 600, clientWidth: 420 },
      { display: 'none', visibility: 'visible', opacity: '1', pointerEvents: 'auto' },
    ),
    false,
  );
  assert.equal(
    isVisibleScrollContainer(
      { dataset: {}, clientHeight: 600, clientWidth: 420 },
      { display: 'block', visibility: 'hidden', opacity: '1', pointerEvents: 'auto' },
    ),
    false,
  );
  assert.equal(
    isVisibleScrollContainer(
      { dataset: {}, clientHeight: 600, clientWidth: 420 },
      { display: 'block', visibility: 'visible', opacity: '0', pointerEvents: 'auto' },
    ),
    false,
  );
  assert.equal(
    isVisibleScrollContainer(
      { dataset: {}, clientHeight: 0, clientWidth: 420 },
      { display: 'block', visibility: 'visible', opacity: '1', pointerEvents: 'auto' },
    ),
    false,
  );

  // 3. Visible scrollable inner side panel (e.g. BehanceShowcasePanel list) still yields while it has travel room
  const visiblePanel = {
    dataset: {},
    clientHeight: 500,
    clientWidth: 440,
    scrollHeight: 1800,
    scrollTop: 0,
  };
  assert.equal(
    isVisibleScrollContainer(visiblePanel, {
      display: 'block',
      visibility: 'visible',
      opacity: '1',
      pointerEvents: 'auto',
    }),
    true,
  );
  assert.equal(shouldYieldWheelToScrollPanel(visiblePanel, 60, 'auto'), true);
  assert.equal(shouldYieldWheelToScrollPanel(visiblePanel, -60, 'auto'), false);

  // 4. Static regression guard: Editorial2DView hides its root container with 'hidden' when !isActive
  const editorialSource = fs.readFileSync(
    path.join(process.cwd(), 'src/ui/Editorial2DView.tsx'),
    'utf8',
  );
  assert.ok(
    editorialSource.includes("'hidden opacity-0 pointer-events-none'"),
    'Editorial2DView must apply display:none (hidden) when inactive in 3D mode so descendants cannot intercept 3D scroll or clicks',
  );
});

test('list-based 3D objects expose curated collection items and relevant external website links for close-up inspection sections', async () => {
  const { getRichPropDetails } = await import('../content/propDetails');

  for (const propId of ['shelf-books', 'shelf-manga', 'shelf-game-cds', 'blog-notebook'] as const) {
    const details = getRichPropDetails({
      propId,
      title: propId,
      category: 'Collection',
      subtitle: '',
      state: 'selected',
    });
    assert.ok(
      details.collectionItems && details.collectionItems.length >= 3,
      `${propId} must include a populated collectionItems list`,
    );
    for (const item of details.collectionItems) {
      assert.ok(
        item.url.startsWith('https://'),
        `${propId} item "${item.title}" must have a valid https:// URL`,
      );
    }
  }

  for (const propId of [
    'wall-identity',
    'station-gaming',
    'station-selfhosting',
    'station-electronics',
    'station-printing',
    'plaque-cert-epic-unreal',
  ] as const) {
    const details = getRichPropDetails({
      propId,
      title: propId,
      category: 'Studio',
      subtitle: '',
      state: 'selected',
    });
    assert.ok(
      details.relevantWebsites && details.relevantWebsites.length >= 1,
      `${propId} must include relevantWebsites links for its close-up section`,
    );
    for (const site of details.relevantWebsites) {
      assert.ok(
        site.url.startsWith('https://'),
        `${propId} website "${site.label}" must have a valid https:// URL`,
      );
    }
  }
});

test('architectural alignment: single-frame software board, grounded 2-drawer cabinet, squared rack elements, and unobstructed chair placement', async () => {
  const THREE = await import('three');
  const { buildFurnitureWithSystems } = await import('../components/Furniture');
  const { buildHobbyRackGroup } = await import('../components/HobbyRack');
  const { buildSoftwareBoard } = await import(
    '../components/software-display/SoftwareBoard'
  );

  // 1. Software board uses a single clean walnut frame (0.96m x 0.68m) with no extra outer slats or bronze frame overhangs
  const boardRes = buildSoftwareBoard(1);
  boardRes.boardGroup.updateMatrixWorld(true);
  const boardBox = new THREE.Box3().setFromObject(boardRes.boardGroup);
  const boardSize = new THREE.Vector3();
  boardBox.getSize(boardSize);
  assert.ok(
    boardSize.x <= 0.97 && boardSize.y <= 0.69,
    `Software board must stay strictly within its single walnut frame (got ${boardSize.x.toFixed(3)}m x ${boardSize.y.toFixed(3)}m)`,
  );
  boardRes.dispose();

  // 2. Under-desk 2-drawer cabinet rests flush on the floor (Y = 0.0) with zero air gap
  const { furnitureGroup } = buildFurnitureWithSystems(1);
  furnitureGroup.updateMatrixWorld(true);
  const twoDrawerCab = furnitureGroup.getObjectByName(
    'UnderDeskTwoDrawerCabinet',
  );
  assert.ok(twoDrawerCab, 'UnderDeskTwoDrawerCabinet must exist');
  const cabBox = new THREE.Box3().setFromObject(twoDrawerCab!);
  assert.ok(
    Math.abs(cabBox.min.y) < 0.005,
    `UnderDeskTwoDrawerCabinet min.y (${cabBox.min.y.toFixed(4)}) must rest flush on floor Y = 0`,
  );

  // 3. Ergonomic chair sits unobstructed from the Overview camera sightlines to key desk & under-desk stations
  const chair = furnitureGroup.getObjectByName('ErgonomicChair');
  assert.ok(chair, 'ErgonomicChair must exist');
  assert.ok(
    chair!.position.x > 0.20 && chair!.position.z > 0.15,
    `Chair (${chair!.position.x.toFixed(2)}, ${chair!.position.z.toFixed(2)}) must sit in the open floor pocket clear of desk stations`,
  );
  const chairBox = new THREE.Box3();
  chair!.traverse((child) => {
    const m = child as THREE.Mesh;
    if (m.isMesh && !m.userData.isContactShadow) {
      chairBox.union(new THREE.Box3().setFromObject(m));
    }
  });
  const overviewFrame = getResponsiveCameraFrame(CAMERA_STATES[0], 16 / 9);
  const overviewCamPos = new THREE.Vector3(...overviewFrame.position);
  const keyTargets: [string, [number, number, number]][] = [
    ['3-Drawer Cabinet', [-0.95, 0.35, 0.05]],
    ['iPad Station', [-1.11, 0.88, -0.37]],
    ['Painting Easel', [-1.18, 0.95, 0.17]],
    ['Contact Telephone', [-0.98, 0.82, 0.70]],
    ['Monitor & Keyboard', [-0.56, 0.85, -0.80]],
    ['2-Drawer Teal Cabinet', [0.34, 0.25, -0.74]],
    ['PC Tower', [0.88, 0.25, -0.98]],
    ['Floor Plant', [1.08, 0.16, -0.34]],
  ];
  const hitPt = new THREE.Vector3();
  for (const [label, pt] of keyTargets) {
    const targetVec = new THREE.Vector3(...pt);
    const dir = targetVec.clone().sub(overviewCamPos);
    const dist = dir.length();
    const ray = new THREE.Ray(overviewCamPos, dir.normalize());
    const hit = ray.intersectBox(chairBox, hitPt);
    const blocked = hit !== null && hit.distanceTo(overviewCamPos) < dist - 0.01;
    assert.equal(
      blocked,
      false,
      `ErgonomicChair must not block overview camera sightline to ${label}`,
    );
  }

  // 4. Hobby rack top archival boxes and Bay 3 certificates/plaques are squared up (rotation.y === 0)
  const rack = buildHobbyRackGroup(1);
  const archivalBoxes = rack.getObjectByName('TopShelfArchivalBoxes');
  assert.ok(archivalBoxes && archivalBoxes.rotation.y === 0);
  for (const child of rack.children) {
    if (
      child.name.startsWith('AcademicCertificate_') ||
      child.name.startsWith('CertificationPlaque_')
    ) {
      assert.equal(
        child.rotation.y,
        0,
        `${child.name} must be squared up with rotation.y === 0`,
      );
    }
  }
});

test('wheel snap gate detects laptop trackpad vs mouse wheel and locks one gesture to a single section snap', async () => {
  const {
    createWheelSnapGateState,
    detectWheelInputDevice,
    processWheelSnapGesture,
  } = await import('../hooks/useScrollCamera');

  // 1. Device classification
  assert.equal(
    detectWheelInputDevice({ deltaY: 100, deltaX: 0, deltaMode: 0, wheelDeltaY: -120 }),
    'mouse',
    'Discrete 100px pixel wheel with wheelDeltaY multiple of 120 classifies as mouse',
  );
  assert.equal(
    detectWheelInputDevice({ deltaY: 3, deltaX: 0, deltaMode: 1 }),
    'mouse',
    'Line-mode wheel (Firefox/Linux) classifies as mouse',
  );
  assert.equal(
    detectWheelInputDevice({ deltaY: 14, deltaX: 1, deltaMode: 0, wheelDeltaY: -42 }),
    'trackpad',
    'Fine pixel delta with horizontal drift and non-120 wheelDeltaY classifies as trackpad',
  );
  assert.equal(
    detectWheelInputDevice({ deltaY: 18.5, deltaX: 0, deltaMode: 0 }),
    'trackpad',
    'Fractional pixel delta classifies as trackpad',
  );
  assert.equal(
    detectWheelInputDevice({ deltaY: 120, deltaX: 0, deltaMode: 0 }, 16, 'trackpad'),
    'trackpad',
    'Peak velocity frame during an active trackpad stream stays classified as trackpad',
  );

  // 2. Single hard laptop trackpad fling (~1.8s OS inertial momentum) must snap ONLY ONCE
  const trackpadGate = createWheelSnapGateState();
  const flingDeltas = [
    6, 14, 28, 52, 84, 110, 96, 82, 70, 58, 48, 40, 34, 28, 24, 20, 17, 15,
    13, 11, 10, 9, 8, 7, 6, 6, 5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
  ];
  const flingSteps: number[] = [];
  let t = 1000;
  for (const dy of flingDeltas) {
    const dir = processWheelSnapGesture(
      trackpadGate,
      { deltaY: dy, deltaX: dy > 10 ? 1 : 0, deltaMode: 0, wheelDeltaY: -dy * 3 },
      t,
    );
    if (dir !== 0) flingSteps.push(dir);
    t += 16;
  }
  assert.deepEqual(
    flingSteps,
    [1],
    'A single hard trackpad fling with 1.8s of OS momentum must snap strictly ONCE',
  );
  assert.equal(trackpadGate.device, 'trackpad');

  // 3. After momentum stops (idle gap >= 165ms), the next swipe snaps cleanly once
  t += 220;
  assert.equal(
    processWheelSnapGesture(
      trackpadGate,
      { deltaY: 16, deltaX: 0, deltaMode: 0, wheelDeltaY: -48 },
      t,
    ),
    0,
  );
  t += 16;
  assert.equal(
    processWheelSnapGesture(
      trackpadGate,
      { deltaY: 16, deltaX: 0, deltaMode: 0, wheelDeltaY: -48 },
      t,
    ),
    1,
    'Fresh trackpad swipe after idle release advances cleanly to the next section',
  );

  // 4. Deliberate second swipe during tiny near-zero tail (after >=780ms cooldown + decay) snaps once
  const tailGate = createWheelSnapGateState();
  let t2 = 5000;
  const tailCurve = [
    15, 22, 40, 34, 28, 22, 18, 14, 11, 9, 7, 6, 5, 4, 4, 3, 3, 2, 2, 2, 2,
    2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
  ];
  let tailSnaps = 0;
  for (const dy of tailCurve) {
    if (
      processWheelSnapGesture(
        tailGate,
        { deltaY: dy, deltaX: 0, deltaMode: 0, wheelDeltaY: -dy * 3 },
        t2,
      ) === 1
    ) {
      tailSnaps += 1;
    }
    t2 += 16;
  }
  assert.equal(tailSnaps, 1, 'Decaying momentum tail alone must snap only once');
  // User starts a deliberate fresh swipe (delta jumps from 1px -> 32px) after ~880ms
  assert.equal(
    processWheelSnapGesture(
      tailGate,
      { deltaY: 32, deltaX: 1, deltaMode: 0, wheelDeltaY: -96 },
      t2,
    ),
    1,
    'Deliberate fresh swipe with sharp re-acceleration after settle cooldown snaps cleanly',
  );

  // 5. Intentional reverse swipe unlocks cleanly after reverse cooldown
  t2 += 450;
  assert.equal(
    processWheelSnapGesture(
      tailGate,
      { deltaY: -30, deltaX: 0, deltaMode: 0, wheelDeltaY: 90 },
      t2,
    ),
    -1,
    'Intentional opposite-direction swipe snaps back cleanly',
  );

  // 6. Mouse wheel: rapid 5-notch spin snaps strictly ONCE, spaced clicks snap once each
  const mouseGate = createWheelSnapGateState();
  const spinSteps: number[] = [];
  for (let i = 0; i < 5; i++) {
    const dir = processWheelSnapGesture(
      mouseGate,
      { deltaY: 100, deltaX: 0, deltaMode: 0, wheelDeltaY: -120 },
      10000 + i * 35,
    );
    if (dir !== 0) spinSteps.push(dir);
  }
  assert.deepEqual(
    spinSteps,
    [1],
    'Rapid multi-notch mouse wheel spin must snap strictly ONCE',
  );
  assert.equal(mouseGate.device, 'mouse');

  // After cooldown + idle pause (520ms later), next discrete click snaps cleanly
  assert.equal(
    processWheelSnapGesture(
      mouseGate,
      { deltaY: 100, deltaX: 0, deltaMode: 0, wheelDeltaY: -120 },
      10550,
    ),
    1,
    'Next deliberate mouse wheel click after cooldown advances one section',
  );

  // 7. Free-spinning mouse wheel (continuous 16ms stream for 1.2s) snaps strictly ONCE
  const freeSpinGate = createWheelSnapGateState();
  let freeSpinSnaps = 0;
  for (let i = 0; i < 75; i++) {
    const dir = processWheelSnapGesture(
      freeSpinGate,
      { deltaY: 100, deltaX: 0, deltaMode: 0, wheelDeltaY: -120 },
      20000 + i * 16,
    );
    if (dir !== 0) freeSpinSnaps += 1;
  }
  assert.equal(
    freeSpinSnaps,
    1,
    'Continuous free-spinning mouse wheel must snap strictly ONCE per spin',
  );
});

test('botanical pull-chain night lamp sits behind the right side of the piano, toggles night mode on click, and animates pull physics', async () => {
  const THREE = await import('three');
  const { buildFurnitureWithSystems } = await import('../components/Furniture');
  const { NIGHT_MODE_LAMP_PROP_ID } = await import('../components/NightModeLamp');
  const { isStationaryInspectableProp } = await import('../components/PropInspector');
  const { resolve3DClickRoute, resolveHoverActionHint } = await import(
    '../utils/studioClickRouter'
  );
  const { HOBBY_STATION_MAP, ROOM_CONSTANTS } = await import('./hobbyStations');

  const { furnitureGroup, inspectableProps, nightModeLamp } =
    buildFurnitureWithSystems(1);

  const lampObj = furnitureGroup.getObjectByName('BotanicalNightModeLamp');
  assert.ok(lampObj, 'Furniture must include BotanicalNightModeLamp');

  // Verify grounded on desk behind the right side of the piano keyboard with clean margins
  const pianoPos = HOBBY_STATION_MAP.piano.position;
  assert.ok(
    Math.abs(lampObj.position.y - ROOM_CONSTANTS.deskTopY) < 0.002,
    'Night lamp must sit flush on the desk surface',
  );
  assert.ok(
    lampObj.position.x > pianoPos[0] + 0.25 && lampObj.position.x < 1.42,
    'Night lamp must sit on the right side of the desk inside desk bounds',
  );
  assert.ok(
    lampObj.position.z < pianoPos[2] - 0.25 && lampObj.position.z > -1.36,
    'Night lamp must sit cleanly behind the piano keyboard without clipping the back wall',
  );

  // Verify lamp stays below the Software Board bottom edge and has zero overlap with Headphone Stand
  furnitureGroup.updateMatrixWorld(true);
  const lampBox = new THREE.Box3().setFromObject(lampObj);
  assert.ok(
    lampBox.max.y < 1.28,
    `Night lamp top (${lampBox.max.y.toFixed(3)}) must stay below the Software Board`,
  );
  const hpStand = furnitureGroup.getObjectByName('StudioHeadphoneStand');
  assert.ok(hpStand, 'StudioHeadphoneStand must remain present behind piano');
  const hpBox = new THREE.Box3().setFromObject(hpStand);
  assert.equal(
    lampBox.intersectsBox(hpBox),
    false,
    'Night lamp must not overlap StudioHeadphoneStand',
  );

  // Verify registered as inspectable prop & strictly stationary on hover
  assert.ok(
    inspectableProps.some((p) => p.propId === NIGHT_MODE_LAMP_PROP_ID),
    'Night lamp must be registered for raycast hover & click',
  );
  assert.equal(
    isStationaryInspectableProp(NIGHT_MODE_LAMP_PROP_ID),
    true,
    'Night lamp must remain stationary on hover',
  );

  // Verify click routing & dynamic Day/Night hover cues
  assert.deepEqual(
    resolve3DClickRoute({
      propId: NIGHT_MODE_LAMP_PROP_ID,
      hobbyId: null,
      drawerId: null,
      monitorUvHit: null,
      activeSection: 0,
    }),
    { kind: 'night-mode-toggle' },
    'Clicking the night lamp pull-chain must route to night-mode-toggle',
  );
  assert.equal(
    resolveHoverActionHint(NIGHT_MODE_LAMP_PROP_ID, null, false, false),
    'Pull for Night Mode',
  );
  assert.equal(
    resolveHoverActionHint(NIGHT_MODE_LAMP_PROP_ID, null, false, true),
    'Pull for Day Mode',
  );

  // Verify spring pull-chain animation moves the brass cord downward on triggerPull
  const pullCord = lampObj.getObjectByName('NightModePullChainCord');
  assert.ok(pullCord, 'Lamp must include interactive NightModePullChainCord');
  assert.equal(pullCord.position.y, 0);
  nightModeLamp.triggerPull(true);
  nightModeLamp.update(0.032, 1.0, 1.0);
  assert.ok(
    pullCord.position.y < -0.01,
    `Pull chain must tug downward when pulled (got y=${pullCord.position.y})`,
  );
});

test('mobile workspace camera tour glides around all studio wings safely on mobile while leaving desktop static', async () => {
  const THREE = await import('three');
  const { computeMobileWorkspaceTour } = await import('./cameraStates');
  const { CameraController, EMPTY_FREE_NAV_INPUT } = await import(
    '../components/CameraController'
  );

  // 1. Neutral identity at t <= 0
  const neutral = computeMobileWorkspaceTour(0);
  assert.equal(neutral.yawOffset, 0);
  assert.equal(neutral.elevationOffset, 0);
  assert.equal(neutral.distanceScale, 1);
  assert.deepEqual(neutral.targetOffset, [0, 0, 0]);

  // 2. Full 22-second mobile portrait sweep stays inside open +X/+Z cutaway and visits both wings
  const mobileCam = new THREE.PerspectiveCamera(35, 390 / 844, 0.1, 100);
  const mobileCtrl = new CameraController(mobileCam);
  mobileCtrl.snapImmediately(0);

  let minYaw = Infinity;
  let maxYaw = -Infinity;
  let minTargetX = Infinity;
  let maxTargetX = -Infinity;
  let minCamX = Infinity;
  let minCamZ = Infinity;
  let minCamY = Infinity;

  for (let t = 0.5; t <= 22.0; t += 0.5) {
    const pose = computeMobileWorkspaceTour(t);
    minYaw = Math.min(minYaw, pose.yawOffset);
    maxYaw = Math.max(maxYaw, pose.yawOffset);
    minTargetX = Math.min(minTargetX, pose.targetOffset[0]);
    maxTargetX = Math.max(maxTargetX, pose.targetOffset[0]);

    // Step controller forward so camera settles near desired tour pose
    for (let s = 0; s < 10; s += 1) {
      mobileCtrl.update(0, 0.05, 0, 0, EMPTY_FREE_NAV_INPUT, t);
    }
    minCamX = Math.min(minCamX, mobileCam.position.x);
    minCamZ = Math.min(minCamZ, mobileCam.position.z);
    minCamY = Math.min(minCamY, mobileCam.position.y);
  }

  assert.ok(
    minYaw < -0.35 && maxYaw > 0.35,
    `Mobile tour must sweep across both left and right wings (yaw range [${minYaw.toFixed(2)}, ${maxYaw.toFixed(2)}])`,
  );
  assert.ok(
    minTargetX < -0.3 && maxTargetX > 0.3,
    `Mobile tour target must pan across art corner and piano/lamp wing (targetX range [${minTargetX.toFixed(2)}, ${maxTargetX.toFixed(2)}])`,
  );
  assert.ok(
    minCamX > 0.5 && minCamZ > 0.5 && minCamY > 0.9,
    `Mobile tour camera must stay strictly inside open +X/+Z cutaway (min pos: [${minCamX.toFixed(2)}, ${minCamY.toFixed(2)}, ${minCamZ.toFixed(2)}])`,
  );

  // 3. Desktop aspect remains unaffected by the mobile tour
  const desktopCam = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 100);
  const desktopCtrl = new CameraController(desktopCam);
  desktopCtrl.snapImmediately(0);
  const desktopStart = desktopCam.position.clone();
  for (let s = 0; s < 12; s += 1) {
    desktopCtrl.update(0, 0.05, 0, 0, EMPTY_FREE_NAV_INPUT, 5.5);
  }
  assert.ok(
    desktopCam.position.distanceTo(desktopStart) < 1e-4,
    'Desktop overview camera must remain stationary without mobile tour drift',
  );
});

test('adaptive featured grid scales all 4 featured thumbnails proportionally to fit any screen without cropping or overflow', async () => {
  const {
    FEATURED_THUMBNAIL_ASPECT,
    computeFeaturedGridMetrics,
  } = await import('../ui/AdaptiveFeaturedGrid');

  const viewports = [
    { name: 'mobile portrait', w: 320, h: 520, expectedCols: 2 },
    { name: 'compact laptop', w: 1050, h: 470, expectedCols: 2 },
    { name: 'standard desktop', w: 1160, h: 620, expectedCols: 2 },
    { name: 'full HD monitor', w: 1780, h: 860, expectedCols: 2 },
    { name: 'short mobile landscape', w: 720, h: 220, expectedCols: 4 },
    { name: 'ultrawide short banner', w: 2200, h: 540, expectedCols: 4 },
  ];

  for (const vp of viewports) {
    const m = computeFeaturedGridMetrics(vp.w, vp.h, { maxGridWidth: 1280 });
    assert.equal(
      m.columns,
      vp.expectedCols,
      `${vp.name} (${vp.w}x${vp.h}) should pick ${vp.expectedCols} columns`,
    );
    assert.equal(
      m.columns * m.rows,
      4,
      `${vp.name} must accommodate all 4 featured thumbnails simultaneously`,
    );
    assert.ok(
      m.gridWidth <= vp.w,
      `${vp.name}: gridWidth (${m.gridWidth}) must fit within container width (${vp.w})`,
    );
    assert.ok(
      m.gridHeight <= vp.h,
      `${vp.name}: gridHeight (${m.gridHeight}) must fit within container height (${vp.h})`,
    );
    const renderedRatio = m.cardWidth / m.imageHeight;
    assert.ok(
      Math.abs(renderedRatio - FEATURED_THUMBNAIL_ASPECT) < 0.03,
      `${vp.name}: thumbnail aspect ratio (${renderedRatio.toFixed(3)}) must preserve 23:18 uncropped geometry`,
    );
  }
});



