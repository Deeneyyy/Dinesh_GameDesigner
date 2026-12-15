import * as THREE from 'three';
import gsap from 'gsap';

export type DrawerId = 1 | 2 | 3;

export type DrawerAssetState = {
  loaded: boolean;
  loading: boolean;
  error: boolean;
  group: THREE.Group | null;
};

export type InspectableSubPropMeta = {
  propId: string;
  title: string;
  category: string;
  subtitle: string;
  object: THREE.Object3D;
  drawerId?: DrawerId;
};

export type DrawerRuntimeUnit = {
  id: DrawerId;
  name: string;
  shortTitle: string;
  slidingGroup: THREE.Group;
  frontMesh: THREE.Mesh;
  handleMesh: THREE.Mesh;
  trayGroup: THREE.Group;
  contentsMount: THREE.Group;
  loadingIndicator: THREE.Mesh;
  closedX: number;
  openX: number;
  isOpen: boolean;
};

export type DrawerSystemController = {
  cabinetGroup: THREE.Group;
  drawers: Record<DrawerId, DrawerRuntimeUnit>;
  assetRegistry: Record<DrawerId, DrawerAssetState>;
  openDrawerId: DrawerId | null;
  toggleDrawer: (
    id: DrawerId,
    onPropsRegistered?: (props: InspectableSubPropMeta[]) => void,
  ) => Promise<boolean>;
  closeAllDrawers: () => void;
  update: (elapsedSeconds: number) => void;
  dispose: () => void;
};

/**
 * Generates an authentic procedural CanvasTexture for the
 * "Camel Artist Water Colour Cakes" white cardboard packaging box:
 * - Crisp white cardboard box face
 * - Prominent red "Camel" wordmark + camel emblem silhouette
 * - Gold/mustard secondary typography ("ARTIST WATER COLOUR CAKES")
 * - Colourful watercolour pigment wash along the bottom edge
 * - "24 SHADES" badge
 */
function createCamelWatercolourBoxTexture(): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;

  // 1. Crisp white cardboard background
  ctx.fillStyle = '#FAF8F4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle cardboard edge border
  ctx.strokeStyle = '#E2DDD3';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

  // 2. Top gold/mustard accent rule
  ctx.fillStyle = '#D49B2A';
  ctx.fillRect(26, 22, canvas.width - 52, 5);

  // 3. Prominent Red "Camel" Brand Banner & Wordmark
  ctx.fillStyle = '#C8232C';
  ctx.fillRect(26, 38, 178, 56);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 36px Manrope, sans-serif';
  ctx.fillText('Camel', 42, 78);

  // Small gold camel icon silhouette inside the red badge
  ctx.fillStyle = '#F3C14B';
  ctx.beginPath();
  ctx.arc(178, 64, 11, 0, Math.PI * 2);
  ctx.fill();

  // 4. Gold / Mustard Secondary Typography & Clear Product Title
  ctx.fillStyle = '#B8821E';
  ctx.font = '800 18px sans-serif';
  ctx.fillText('ARTIST QUALITY', 222, 58);

  ctx.fillStyle = '#1E232A';
  ctx.font = '800 24px sans-serif';
  ctx.fillText('WATER COLOUR', 222, 88);

  ctx.fillStyle = '#C8232C';
  ctx.font = '800 20px sans-serif';
  ctx.fillText('CAKES', 222, 114);

  // 5. Shade-count label pill ("24 SHADES · WITH BRUSH")
  ctx.fillStyle = '#D49B2A';
  ctx.fillRect(26, 112, 148, 30);
  ctx.fillStyle = '#1E232A';
  ctx.font = '800 15px sans-serif';
  ctx.fillText('24 SHADES', 42, 132);

  // 6. Colourful Watercolour Pigment Wash along the bottom half
  const pigmentStops = [
    { x: 48, y: 245, r: 68, color: 'rgba(229, 57, 53, 0.85)' }, // Crimson
    { x: 118, y: 258, r: 74, color: 'rgba(251, 140, 0, 0.85)' }, // Cadmium Orange
    { x: 196, y: 242, r: 78, color: 'rgba(253, 216, 53, 0.88)' }, // Lemon Yellow
    { x: 278, y: 256, r: 72, color: 'rgba(67, 160, 71, 0.84)' }, // Viridian Green
    { x: 358, y: 244, r: 76, color: 'rgba(3, 155, 229, 0.86)' }, // Cobalt Blue
    { x: 438, y: 254, r: 70, color: 'rgba(142, 36, 170, 0.82)' }, // Violet
  ];

  for (const blob of pigmentStops) {
    const grad = ctx.createRadialGradient(
      blob.x,
      blob.y,
      8,
      blob.x,
      blob.y,
      blob.r,
    );
    grad.addColorStop(0, blob.color);
    grad.addColorStop(0.65, blob.color.replace('0.8', '0.45'));
    grad.addColorStop(1, 'rgba(250, 248, 244, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(blob.x, blob.y, blob.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp bottom pigment color bar strip
  const swatchColors = [
    '#D32F2F',
    '#F57C00',
    '#FBC02D',
    '#388E3C',
    '#0288D1',
    '#303F9F',
    '#7B1FA2',
    '#5D4037',
  ];
  const swW = (canvas.width - 52) / swatchColors.length;
  swatchColors.forEach((hex, idx) => {
    ctx.fillStyle = hex;
    ctx.fillRect(26 + idx * swW, 304, swW - 3, 16);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a complementary packaging texture for the Artist Oil Colour Box.
 */
function createOilColourBoxTexture(): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#232830';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#C57D59';
  ctx.fillRect(24, 24, canvas.width - 48, 8);

  ctx.fillStyle = '#E7B77E';
  ctx.font = '800 20px sans-serif';
  ctx.fillText('STUDIO FINE ART SERIES', 32, 68);

  ctx.fillStyle = '#F2EBDD';
  ctx.font = '800 38px Manrope, sans-serif';
  ctx.fillText('OIL COLOURS', 32, 118);

  ctx.fillStyle = '#89917A';
  ctx.font = '600 18px "IBM Plex Mono", monospace';
  ctx.fillText('12 ASSORTED HEAVY-BODY TUBES · 20 ML', 32, 152);

  // Impasto brushstroke bands
  const strokes = ['#8B674A', '#B58A55', '#89917A', '#626B52', '#D4C3AB'];
  strokes.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(32 + i * 90, 195, 78, 62);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a restrained packaging texture for the Soft Pastels Box in Drawer 3.
 */
function createPastelBoxTexture(): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F2ECE1';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#3A424D';
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);

  ctx.fillStyle = '#292B28';
  ctx.font = '800 34px Manrope, sans-serif';
  ctx.fillText('SOFT PASTELS', 38, 76);

  ctx.fillStyle = '#C57D59';
  ctx.font = '800 18px sans-serif';
  ctx.fillText('ARTIST CHALK & PIGMENT ASSORTMENT · 36 STICKS', 38, 108);

  const pastelSwatches = [
    '#E57373',
    '#F06292',
    '#FFB74D',
    '#FFF176',
    '#81C784',
    '#4DD0E1',
    '#64B5F6',
    '#9575CD',
    '#A1887F',
    '#90A4AE',
  ];
  const w = (canvas.width - 76) / pastelSwatches.length;
  pastelSwatches.forEach((hex, idx) => {
    ctx.fillStyle = hex;
    ctx.fillRect(38 + idx * w, 145, w - 6, 130);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds Drawer 1 Contents (Lazy-loaded on first open):
 * 4 distinct collectible miniature cars arranged neatly in a 2x2 collector grid:
 * 1. Turquoise GT Sports Car
 * 2. Warm Ochre Compact Hatchback
 * 3. Crimson Open-Wheel Racing Car
 * 4. Sage Classic Vintage Coupe
 */
function buildDrawer1MiniatureCars(): {
  group: THREE.Group;
  subProps: InspectableSubPropMeta[];
} {
  const group = new THREE.Group();
  group.name = 'Drawer1_MiniatureCars';
  const subProps: InspectableSubPropMeta[] = [];

  const wheelGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.008, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x16191f,
    roughness: 0.75,
    metalness: 0.1,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee6,
    roughness: 0.25,
    metalness: 0.88,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x202b38,
    roughness: 0.15,
    metalness: 0.85,
  });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfff4d2 });
  const taillightMat = new THREE.MeshBasicMaterial({ color: 0xe0483e });

  const carConfigs: {
    id: string;
    title: string;
    subtitle: string;
    type: 'sports' | 'hatchback' | 'racer' | 'vintage';
    color: number;
    accent: number;
    pos: [number, number, number];
    rotY: number;
  }[] = [
    {
      id: 'car-sports',
      title: 'Sports Car',
      subtitle: 'Silhouette & Low-Slung Aerodynamic Proportion Study',
      type: 'sports',
      color: 0x68bfc2,
      accent: 0x1d242e,
      pos: [-0.045, 0.006, -0.095],
      rotY: Math.PI * 0.5,
    },
    {
      id: 'car-hatchback',
      title: 'Hatchback',
      subtitle: 'Compact Urban Vehicle Form & Stance Reference',
      type: 'hatchback',
      color: 0xe7b77e,
      accent: 0xf3ede1,
      pos: [0.065, 0.006, -0.095],
      rotY: Math.PI * 0.5,
    },
    {
      id: 'car-racer',
      title: 'Race Car',
      subtitle: 'Aero Wings & Bold Racing Livery Study for Combat-Racing',
      type: 'racer',
      color: 0xc57d59,
      accent: 0xf4d03f,
      pos: [-0.045, 0.006, 0.095],
      rotY: Math.PI * 0.5,
    },
    {
      id: 'car-vintage',
      title: 'Vintage Car',
      subtitle: 'Classic Proportions & Long-Hood Silhouette Reference',
      type: 'vintage',
      color: 0x768b70,
      accent: 0xd4dae2,
      pos: [0.065, 0.006, 0.095],
      rotY: Math.PI * 0.5,
    },
  ];

  // Collector velvet divider mat inside Drawer 1
  const collectorPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.004, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.88 }),
  );
  collectorPad.position.set(0.01, 0.003, 0);
  group.add(collectorPad);

  for (const cfg of carConfigs) {
    const carGroup = new THREE.Group();
    carGroup.name = `MiniCar_${cfg.id}`;
    carGroup.position.set(...cfg.pos);
    carGroup.rotation.y = cfg.rotY;

    const bodyMat = new THREE.MeshStandardMaterial({
      color: cfg.color,
      roughness: 0.26,
      metalness: 0.45,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: cfg.accent,
      roughness: 0.35,
      metalness: 0.5,
    });

    // Lower chassis
    const length = cfg.type === 'hatchback' ? 0.082 : 0.096;
    const width = 0.044;
    const chassisH = cfg.type === 'racer' ? 0.013 : 0.017;

    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(width, chassisH, length),
      bodyMat,
    );
    chassis.position.y = 0.014;
    chassis.castShadow = true;
    carGroup.add(chassis);

    // Cabin / cockpit silhouette by car type
    if (cfg.type === 'sports') {
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.84, 0.014, length * 0.46),
        glassMat,
      );
      cabin.position.set(0, 0.027, -0.004);
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.78, 0.004, length * 0.34),
        bodyMat,
      );
      roof.position.set(0, 0.035, -0.004);
      const spoiler = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.92, 0.004, 0.01),
        accentMat,
      );
      spoiler.position.set(0, 0.028, -length * 0.44);
      carGroup.add(cabin, roof, spoiler);
    } else if (cfg.type === 'hatchback') {
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.86, 0.018, length * 0.62),
        glassMat,
      );
      cabin.position.set(0, 0.029, -0.008);
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.82, 0.005, length * 0.56),
        accentMat,
      );
      roof.position.set(0, 0.039, -0.008);
      carGroup.add(cabin, roof);
    } else if (cfg.type === 'racer') {
      const cockpit = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.52, 0.012, length * 0.36),
        glassMat,
      );
      cockpit.position.set(0, 0.024, -0.004);
      const frontWing = new THREE.Mesh(
        new THREE.BoxGeometry(width * 1.05, 0.004, 0.014),
        accentMat,
      );
      frontWing.position.set(0, 0.009, length * 0.48);
      const rearWing = new THREE.Mesh(
        new THREE.BoxGeometry(width * 1.02, 0.005, 0.016),
        accentMat,
      );
      rearWing.position.set(0, 0.028, -length * 0.44);
      carGroup.add(cockpit, frontWing, rearWing);
    } else {
      // Vintage coupe with long hood & chrome bumpers
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.82, 0.016, length * 0.42),
        glassMat,
      );
      cabin.position.set(0, 0.028, -0.012);
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.78, 0.005, length * 0.38),
        bodyMat,
      );
      roof.position.set(0, 0.037, -0.012);
      const frontBumper = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.96, 0.006, 0.006),
        rimMat,
      );
      frontBumper.position.set(0, 0.011, length * 0.51);
      const rearBumper = frontBumper.clone();
      rearBumper.position.z = -length * 0.51;
      carGroup.add(cabin, roof, frontBumper, rearBumper);
    }

    // 4 Wheels with metallic rims
    const wheelOffsets: [number, number][] = [
      [-width * 0.5, length * 0.3],
      [width * 0.5, length * 0.3],
      [-width * 0.5, -length * 0.3],
      [width * 0.5, -length * 0.3],
    ];
    for (const [wx, wz] of wheelOffsets) {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(wx, 0.011, wz);
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0055, 0.0055, 0.009, 10).rotateZ(
          Math.PI / 2,
        ),
        rimMat,
      );
      hub.position.set(wx, 0.011, wz);
      carGroup.add(wheel, hub);
    }

    // Front headlights & rear taillights
    for (const side of [-1, 1]) {
      const hl = new THREE.Mesh(
        new THREE.BoxGeometry(0.008, 0.005, 0.003),
        headlightMat,
      );
      hl.position.set(side * (width * 0.32), 0.016, length * 0.5 + 0.001);
      const tl = new THREE.Mesh(
        new THREE.BoxGeometry(0.009, 0.005, 0.003),
        taillightMat,
      );
      tl.position.set(side * (width * 0.32), 0.016, -length * 0.5 - 0.001);
      carGroup.add(hl, tl);
    }

    group.add(carGroup);
    subProps.push({
      propId: cfg.id,
      title: cfg.title,
      category: 'DRAWER 1 · MINIATURE CARS',
      subtitle: cfg.subtitle,
      object: carGroup,
      drawerId: 1,
    });
  }

  return { group, subProps };
}

/**
 * Builds Drawer 2 Contents (Lazy-loaded on first open):
 * 1. Authentic Camel Artist Water Colour Cakes packaging box (white box, red Camel wordmark,
 *    gold secondary type, watercolour pigment wash along bottom, 24 shades badge)
 * 2. Open Watercolour Cake Palette Tin with 24 vivid pigment cakes + brush
 * 3. Artist Oil Colour Paint Box
 * 4. Assorted miniature paint tubes & mixing brush
 */
function buildDrawer2PaintingSupplies(): {
  group: THREE.Group;
  subProps: InspectableSubPropMeta[];
} {
  const group = new THREE.Group();
  group.name = 'Drawer2_PaintingSupplies';
  const subProps: InspectableSubPropMeta[] = [];

  // 1. Camel Artist Water Colour Cakes Packaging Box
  const camelBoxGroup = new THREE.Group();
  camelBoxGroup.name = 'CamelWatercolourBox';
  camelBoxGroup.position.set(-0.042, 0.005, -0.088);
  camelBoxGroup.rotation.y = 0.06;

  const camelTopTex = createCamelWatercolourBoxTexture();
  const whiteCardMat = new THREE.MeshStandardMaterial({
    color: 0xf8f5ee,
    roughness: 0.48,
    metalness: 0.02,
  });
  const redSideMat = new THREE.MeshStandardMaterial({
    color: 0xc8232c,
    roughness: 0.5,
  });
  const camelTopMat = new THREE.MeshStandardMaterial({
    color: 0xe2e2e2,
    map: camelTopTex,
    roughness: 0.86,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });

  // BoxGeometry face order: [+X, -X, +Y (top), -Y (bottom), +Z, -Z]
  const camelBoxMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.125, 0.018, 0.168),
    [
      redSideMat,
      redSideMat,
      camelTopMat,
      whiteCardMat,
      whiteCardMat,
      whiteCardMat,
    ],
  );
  camelBoxMesh.position.y = 0.009;
  camelBoxMesh.castShadow = true;
  camelBoxGroup.add(camelBoxMesh);
  group.add(camelBoxGroup);

  subProps.push({
    propId: 'camel-watercolour-box',
    title: 'Watercolour Box',
    category: 'DRAWER 2 · WATERCOLOUR & OIL SUPPLIES',
    subtitle: 'Transparent Watercolour Washes & Environment Colour Keys',
    object: camelBoxGroup,
    drawerId: 2,
  });

  // 2. Open Watercolour Tin Palette with 24 visible colour cakes (3 rows x 8 cols)
  const paletteTinGroup = new THREE.Group();
  paletteTinGroup.name = 'CamelWatercolourTin';
  paletteTinGroup.position.set(0.068, 0.005, -0.085);
  paletteTinGroup.rotation.y = -0.05;

  const tinBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.086, 0.011, 0.156),
    new THREE.MeshStandardMaterial({
      color: 0xe6e2d8,
      roughness: 0.35,
      metalness: 0.35,
    }),
  );
  tinBody.position.y = 0.0055;
  paletteTinGroup.add(tinBody);

  const cakeColors = [
    0xd32f2f, 0xe64a19, 0xf57c00, 0xfbc02d, 0xffeb3b, 0x8bc34a, 0x388e3c,
    0x00796b, 0x0097a7, 0x0288d1, 0x1976d2, 0x303f9f, 0x512da8, 0x7b1fa2,
    0xc2185b, 0x8d6e63, 0x5d4037, 0x455a64, 0x263238, 0xfaf8f5, 0xe57373,
    0x81c784, 0x64b5f6, 0xffb74d,
  ];
  const cakeGeo = new THREE.BoxGeometry(0.018, 0.005, 0.014);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      const idx = r * 8 + c;
      const cake = new THREE.Mesh(
        cakeGeo,
        new THREE.MeshStandardMaterial({
          color: cakeColors[idx % cakeColors.length],
          roughness: 0.55,
        }),
      );
      cake.position.set(
        -0.024 + r * 0.024,
        0.012,
        -0.062 + c * 0.0178,
      );
      paletteTinGroup.add(cake);
    }
  }
  group.add(paletteTinGroup);

  subProps.push({
    propId: 'camel-cake-palette',
    title: 'Watercolour Tray',
    category: 'DRAWER 2 · WATERCOLOUR & OIL SUPPLIES',
    subtitle: 'Mixing Warm & Cool Harmonies for Quick Visual Studies',
    object: paletteTinGroup,
    drawerId: 2,
  });

  // 3. Separate Artist Oil Colour Paint Box
  const oilBoxGroup = new THREE.Group();
  oilBoxGroup.name = 'ArtistOilColourBox';
  oilBoxGroup.position.set(-0.032, 0.005, 0.092);
  oilBoxGroup.rotation.y = -0.08;

  const oilTopTex = createOilColourBoxTexture();
  const darkBoxMat = new THREE.MeshStandardMaterial({
    color: 0x232830,
    roughness: 0.48,
  });
  const oilTopMat = new THREE.MeshStandardMaterial({
    color: 0xe2e2e2,
    map: oilTopTex,
    roughness: 0.86,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });

  const oilBoxMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.136, 0.022, 0.118),
    [darkBoxMat, darkBoxMat, oilTopMat, darkBoxMat, darkBoxMat, darkBoxMat],
  );
  oilBoxMesh.position.y = 0.011;
  oilBoxMesh.castShadow = true;
  oilBoxGroup.add(oilBoxMesh);
  group.add(oilBoxGroup);

  subProps.push({
    propId: 'oil-colour-box',
    title: 'Oil Colours',
    category: 'DRAWER 2 · WATERCOLOUR & OIL SUPPLIES',
    subtitle: 'Slow-Drying Oil Pigments for Portraiture & Glazing Studies',
    object: oilBoxGroup,
    drawerId: 2,
  });

  // 4. Miniature Paint Tubes & Detail Sable Brush
  const tubesGroup = new THREE.Group();
  tubesGroup.name = 'Drawer2_PaintTubesAndBrush';
  tubesGroup.position.set(0.072, 0.005, 0.088);

  const tubeShades = [0xc8232c, 0x0288d1, 0xfbc02d, 0x388e3c];
  for (let t = 0; t < 4; t++) {
    const tUnit = new THREE.Group();
    tUnit.position.set(0, 0.008, -0.045 + t * 0.028);
    tUnit.rotation.y = (t % 2 === 0 ? 1 : -1) * 0.12;

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0075, 0.0055, 0.048, 10).rotateZ(
        Math.PI / 2,
      ),
      new THREE.MeshStandardMaterial({
        color: 0xf4f0e6,
        roughness: 0.38,
        metalness: 0.15,
      }),
    );
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0078, 0.007, 0.018, 10).rotateZ(Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: tubeShades[t], roughness: 0.4 }),
    );
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.008, 8).rotateZ(Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x1e232a, roughness: 0.5 }),
    );
    cap.position.x = -0.027;
    tUnit.add(body, band, cap);
    tubesGroup.add(tUnit);
  }

  // Fine sable watercolour brush beside the tubes
  const brush = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0025, 0.0035, 0.13, 8).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x5c3620, roughness: 0.4 }),
  );
  brush.position.set(-0.026, 0.006, 0);
  tubesGroup.add(brush);

  group.add(tubesGroup);
  subProps.push({
    propId: 'drawer-paint-tubes',
    title: 'Paint Tubes',
    category: 'DRAWER 2 · WATERCOLOUR & OIL SUPPLIES',
    subtitle: 'Split-Primary Pigment Mixing for Canvas & Value Studies',
    object: tubesGroup,
    drawerId: 2,
  });

  return { group, subProps };
}

/**
 * Builds Drawer 3 Contents (Lazy-loaded on first open):
 * 1. Soft Pastel Box with visible colour swatches
 * 2. Organized tray of individual pastel sticks with varied colours & lengths
 * 3. Small sketching paper pad / sheets
 * 4. Blending stump, kneaded eraser, and metallic sharpener
 */
function buildDrawer3PastelSupplies(): {
  group: THREE.Group;
  subProps: InspectableSubPropMeta[];
} {
  const group = new THREE.Group();
  group.name = 'Drawer3_PastelSupplies';
  const subProps: InspectableSubPropMeta[] = [];

  // 1. Soft Pastel Box with visible swatch cover
  const pastelBoxGroup = new THREE.Group();
  pastelBoxGroup.name = 'SoftPastelBox';
  pastelBoxGroup.position.set(-0.042, 0.005, -0.088);
  pastelBoxGroup.rotation.y = 0.04;

  const pastelTex = createPastelBoxTexture();
  const creamMat = new THREE.MeshStandardMaterial({
    color: 0xf2ece1,
    roughness: 0.52,
  });
  const pastelTopMat = new THREE.MeshStandardMaterial({
    color: 0xe2e2e2,
    map: pastelTex,
    roughness: 0.86,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });

  const pastelBoxMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.126, 0.018, 0.155),
    [creamMat, creamMat, pastelTopMat, creamMat, creamMat, creamMat],
  );
  pastelBoxMesh.position.y = 0.009;
  pastelBoxMesh.castShadow = true;
  pastelBoxGroup.add(pastelBoxMesh);
  group.add(pastelBoxGroup);

  subProps.push({
    propId: 'soft-pastel-box',
    title: 'Soft Pastels',
    category: 'DRAWER 3 · PASTEL & DRAWING SUPPLIES',
    subtitle: 'Fast Atmospheric Colour Blocking & Lighting Temperature Tests',
    object: pastelBoxGroup,
    drawerId: 3,
  });

  // 2. Individual Pastel Sticks Tray (varied colours & natural used lengths)
  const sticksTrayGroup = new THREE.Group();
  sticksTrayGroup.name = 'PastelSticksAssortment';
  sticksTrayGroup.position.set(0.068, 0.005, -0.085);

  const foamPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.082, 0.007, 0.148),
    new THREE.MeshStandardMaterial({ color: 0x262c35, roughness: 0.85 }),
  );
  foamPad.position.y = 0.0035;
  sticksTrayGroup.add(foamPad);

  const stickSpecs: { color: number; len: number }[] = [
    { color: 0xe57373, len: 0.058 },
    { color: 0xffb74d, len: 0.052 },
    { color: 0xfff176, len: 0.062 },
    { color: 0x81c784, len: 0.048 },
    { color: 0x4dd0e1, len: 0.061 },
    { color: 0x64b5f6, len: 0.055 },
    { color: 0x9575cd, len: 0.051 },
    { color: 0xd4a373, len: 0.059 },
    { color: 0xf3ede1, len: 0.046 },
  ];

  stickSpecs.forEach((st, idx) => {
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0048, 0.0048, st.len, 10).rotateZ(
        Math.PI / 2,
      ),
      new THREE.MeshStandardMaterial({
        color: st.color,
        roughness: 0.78,
        metalness: 0.0,
      }),
    );
    stick.position.set(
      (idx % 2 === 0 ? -1 : 1) * 0.004,
      0.011,
      -0.056 + idx * 0.014,
    );
    sticksTrayGroup.add(stick);
  });

  group.add(sticksTrayGroup);
  subProps.push({
    propId: 'pastel-sticks-tray',
    title: 'Pastel Sticks',
    category: 'DRAWER 3 · PASTEL & DRAWING SUPPLIES',
    subtitle: 'Broad-Stroke Value Blocking & Expressive Gesture Studies',
    object: sticksTrayGroup,
    drawerId: 3,
  });

  // 3. Textured Sketching Paper Pad
  const paperPadGroup = new THREE.Group();
  paperPadGroup.name = 'PastelSketchPaperPad';
  paperPadGroup.position.set(-0.036, 0.005, 0.092);
  paperPadGroup.rotation.y = -0.05;

  const backingBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.128, 0.008, 0.124),
    new THREE.MeshStandardMaterial({ color: 0x7e654e, roughness: 0.75 }),
  );
  backingBoard.position.y = 0.004;
  const topSheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.122, 0.005, 0.118),
    new THREE.MeshStandardMaterial({ color: 0xf7f2e7, roughness: 0.82 }),
  );
  topSheet.position.set(0.002, 0.01, 0.002);
  const tonedSheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.118, 0.003, 0.114),
    new THREE.MeshStandardMaterial({ color: 0xe6dac6, roughness: 0.82 }),
  );
  tonedSheet.position.set(-0.003, 0.014, -0.002);
  tonedSheet.rotation.y = 0.06;

  paperPadGroup.add(backingBoard, topSheet, tonedSheet);
  group.add(paperPadGroup);

  subProps.push({
    propId: 'sketch-paper-pad',
    title: 'Paper Pad',
    category: 'DRAWER 3 · PASTEL & DRAWING SUPPLIES',
    subtitle: 'Toned Drawing Paper for Mid-Tone Value & Lighting Studies',
    object: paperPadGroup,
    drawerId: 3,
  });

  // 4. Blending Stump, Kneaded Eraser & Brass/Steel Sharpener
  const toolsGroup = new THREE.Group();
  toolsGroup.name = 'PastelBlendingTools';
  toolsGroup.position.set(0.068, 0.005, 0.088);

  // Paper tortillon / blending stump
  const stumpBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0055, 0.0055, 0.082, 10).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xdedad0, roughness: 0.72 }),
  );
  stumpBody.position.set(-0.018, 0.007, 0);
  const stumpTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.0055, 0.022, 10).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xc8c2b4, roughness: 0.75 }),
  );
  stumpTip.position.set(-0.018, 0.007, 0.052);

  // Grey kneaded artist eraser
  const eraser = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.012, 0.024),
    new THREE.MeshStandardMaterial({ color: 0x8c929ac, roughness: 0.68 }),
  );
  eraser.position.set(0.018, 0.007, -0.024);

  // Metallic dual-hole pencil/pastel sharpener
  const sharpener = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.014, 0.028),
    new THREE.MeshStandardMaterial({
      color: 0xd0d7e0,
      roughness: 0.25,
      metalness: 0.88,
    }),
  );
  sharpener.position.set(0.018, 0.008, 0.022);

  toolsGroup.add(stumpBody, stumpTip, eraser, sharpener);
  group.add(toolsGroup);

  subProps.push({
    propId: 'blending-accessories',
    title: 'Blending Tools',
    category: 'DRAWER 3 · PASTEL & DRAWING SUPPLIES',
    subtitle: 'Softening Atmospheric Edges & Lifting Crisp Highlights',
    object: toolsGroup,
    drawerId: 3,
  });

  return { group, subProps };
}

/**
 * Creates the interactive 3-drawer cabinet assembly and lazy-loading controller.
 * - Outer cabinet has hollow drawer bays so closed drawers conceal their trays.
 * - Drawer-face normal is +X in local cabinet space; drawers slide horizontally along +X.
 * - Drawer contents are NEVER instantiated during initial room load.
 */
export function createInteractiveDrawerSystem(): DrawerSystemController {
  const cabinetGroup = new THREE.Group();
  cabinetGroup.name = 'InteractiveDrawerCabinet';
  // Positioned under the left wing of the continuous L-desk
  cabinetGroup.position.set(-1.21, 0, 0.05);

  const cabW = 0.72;
  const cabH = 0.66;
  const cabD = 0.46;
  const wallT = 0.024;

  const cabinetShellMat = new THREE.MeshStandardMaterial({
    color: 0xf4f2ec,
    roughness: 0.74,
    metalness: 0.02,
    envMapIntensity: 0.24,
  });

  const drawerFaceMat = new THREE.MeshStandardMaterial({
    color: 0x168d96,
    roughness: 0.74,
    metalness: 0.02,
    envMapIntensity: 0.24,
  });

  const trayInteriorMat = new THREE.MeshStandardMaterial({
    color: 0xe6e0d4,
    roughness: 0.78,
    metalness: 0.0,
    envMapIntensity: 0.20,
  });

  const handleMat = new THREE.MeshStandardMaterial({
    color: 0xc47234,
    roughness: 0.62,
    metalness: 0.04,
    envMapIntensity: 0.28,
  });

  // 1. Hollow Outer Cabinet Shell (Back wall, Left/Right side walls, Top/Bottom plates, and 2 horizontal dividers)
  // This ensures that when a drawer slides open along +X, there is real visible depth inside the cabinet!
  const backPanel = new THREE.Mesh(
    new THREE.BoxGeometry(wallT, cabH, cabD),
    cabinetShellMat,
  );
  backPanel.position.set(-cabW / 2 + wallT / 2, cabH / 2, 0);
  backPanel.castShadow = true;
  backPanel.receiveShadow = true;

  const topPanel = new THREE.Mesh(
    new THREE.BoxGeometry(cabW, wallT, cabD),
    cabinetShellMat,
  );
  topPanel.position.set(0, cabH - wallT / 2, 0);
  topPanel.castShadow = true;

  const bottomPanel = new THREE.Mesh(
    new THREE.BoxGeometry(cabW, wallT, cabD),
    cabinetShellMat,
  );
  bottomPanel.position.set(0, wallT / 2, 0);

  const leftSidePanel = new THREE.Mesh(
    new THREE.BoxGeometry(cabW, cabH, wallT),
    cabinetShellMat,
  );
  leftSidePanel.position.set(0, cabH / 2, -cabD / 2 + wallT / 2);
  leftSidePanel.castShadow = true;

  const rightSidePanel = new THREE.Mesh(
    new THREE.BoxGeometry(cabW, cabH, wallT),
    cabinetShellMat,
  );
  rightSidePanel.position.set(0, cabH / 2, cabD / 2 - wallT / 2);
  rightSidePanel.castShadow = true;

  cabinetGroup.add(
    backPanel,
    topPanel,
    bottomPanel,
    leftSidePanel,
    rightSidePanel,
  );

  // 2. Construct the 3 sliding drawer units:
  // Drawer 1 (Top: y = 0.53) -> Miniature Cars
  // Drawer 2 (Middle: y = 0.33) -> Watercolour & Oil Painting Supplies
  // Drawer 3 (Bottom: y = 0.13) -> Pastel & Drawing Supplies
  const drawerMetadata: {
    id: DrawerId;
    yCenter: number;
    name: string;
    shortTitle: string;
  }[] = [
    {
      id: 1,
      yCenter: 0.53,
      name: 'Drawer 1',
      shortTitle: 'DRAWER 1 · MINIATURE CARS',
    },
    {
      id: 2,
      yCenter: 0.33,
      name: 'Drawer 2',
      shortTitle: 'DRAWER 2 · ART & CAMEL SUPPLIES',
    },
    {
      id: 3,
      yCenter: 0.13,
      name: 'Drawer 3',
      shortTitle: 'DRAWER 3 · PASTEL SUPPLIES',
    },
  ];

  const drawers = {} as Record<DrawerId, DrawerRuntimeUnit>;
  const assetRegistry: Record<DrawerId, DrawerAssetState> = {
    1: { loaded: false, loading: false, error: false, group: null },
    2: { loaded: false, loading: false, error: false, group: null },
    3: { loaded: false, loading: false, error: false, group: null },
  };
  const loadingPromises = new Map<
    DrawerId,
    Promise<{ group: THREE.Group; subProps: InspectableSubPropMeta[] }>
  >();
  const cachedSubProps = new Map<DrawerId, InspectableSubPropMeta[]>();

  // Calculate opening direction from the drawer-face outward normal (+X in local cabinet space)
  const drawerFaceNormal = new THREE.Vector3(1, 0, 0);
  const slideDistance = 0.35; // Slides outward horizontally by 35cm

  const trayDepthX = 0.36;
  const trayWidthZ = 0.39;
  const trayWallH = 0.085;
  const trayWallT = 0.012;

  for (const meta of drawerMetadata) {
    const slidingGroup = new THREE.Group();
    slidingGroup.name = `SlidingDrawer_${meta.id}`;
    slidingGroup.position.set(0, meta.yCenter, 0);

    // Drawer Front Panel (at local X = +0.365)
    const frontMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.172, 0.416),
      drawerFaceMat.clone(),
    );
    frontMesh.position.set(0.365, 0, 0);
    frontMesh.castShadow = true;
    frontMesh.receiveShadow = true;
    frontMesh.layers.enable(1);
    frontMesh.userData.drawerId = meta.id;
    frontMesh.userData.inspectPropId = `drawer-${meta.id}`;

    // Brushed Brass/Steel Handle (at local X = +0.384)
    const handleMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.026, 0.016, 0.115),
      handleMat.clone(),
    );
    handleMesh.position.set(0.384, 0, 0);
    handleMesh.castShadow = true;
    handleMesh.layers.enable(1);
    handleMesh.userData.drawerId = meta.id;
    handleMesh.userData.inspectPropId = `drawer-${meta.id}`;

    // Inner Sliding Tray (Bottom + Left/Right/Back walls)
    const trayGroup = new THREE.Group();
    trayGroup.name = `DrawerTray_${meta.id}`;
    // Center the tray immediately behind the front face (X from +0.005 to +0.365)
    trayGroup.position.set(0.365 - trayDepthX / 2, -0.055, 0);

    const trayBottom = new THREE.Mesh(
      new THREE.BoxGeometry(trayDepthX, 0.01, trayWidthZ),
      trayInteriorMat,
    );
    trayBottom.receiveShadow = true;

    const trayLeftWall = new THREE.Mesh(
      new THREE.BoxGeometry(trayDepthX, trayWallH, trayWallT),
      trayInteriorMat,
    );
    trayLeftWall.position.set(
      0,
      trayWallH / 2,
      -trayWidthZ / 2 + trayWallT / 2,
    );

    const trayRightWall = new THREE.Mesh(
      new THREE.BoxGeometry(trayDepthX, trayWallH, trayWallT),
      trayInteriorMat,
    );
    trayRightWall.position.set(
      0,
      trayWallH / 2,
      trayWidthZ / 2 - trayWallT / 2,
    );

    const trayBackWall = new THREE.Mesh(
      new THREE.BoxGeometry(trayWallT, trayWallH, trayWidthZ),
      trayInteriorMat,
    );
    trayBackWall.position.set(
      -trayDepthX / 2 + trayWallT / 2,
      trayWallH / 2,
      0,
    );

    trayGroup.add(trayBottom, trayLeftWall, trayRightWall, trayBackWall);

    // Subtle Turquoise Loading Ring inside the drawer (only visible while lazy-loading)
    const loadingIndicator = new THREE.Mesh(
      new THREE.RingGeometry(0.022, 0.03, 24).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: 0x68bfc2,
        side: THREE.DoubleSide,
      }),
    );
    loadingIndicator.position.set(0.02, 0.014, 0);
    loadingIndicator.visible = false;
    trayGroup.add(loadingIndicator);

    // Mount point for lazy-loaded drawer contents (starts completely empty!)
    const contentsMount = new THREE.Group();
    contentsMount.name = `DrawerContentsMount_${meta.id}`;
    contentsMount.position.set(0, 0.005, 0);
    contentsMount.visible = false;
    trayGroup.add(contentsMount);

    // Hide the inner tray when the drawer is fully closed so nothing can ever peek through seams
    trayGroup.visible = false;

    slidingGroup.add(frontMesh, handleMesh, trayGroup);
    cabinetGroup.add(slidingGroup);

    const closedX = 0;
    const openX = closedX + drawerFaceNormal.x * slideDistance;

    drawers[meta.id] = {
      id: meta.id,
      name: meta.name,
      shortTitle: meta.shortTitle,
      slidingGroup,
      frontMesh,
      handleMesh,
      trayGroup,
      contentsMount,
      loadingIndicator,
      closedX,
      openX,
      isOpen: false,
    };
  }

  /**
   * Lazily constructs/loads the contents for a specific drawer on first open
   * and caches the resulting group & inspectable sub-props via a promise cache.
   */
  const loadDrawerContentsLazy = (
    id: DrawerId,
  ): Promise<{ group: THREE.Group; subProps: InspectableSubPropMeta[] }> => {
    const existingPromise = loadingPromises.get(id);
    if (existingPromise) {
      return existingPromise;
    }

    const state = assetRegistry[id];
    state.loading = true;
    drawers[id].loadingIndicator.visible = true;

    const promise = new Promise<{
      group: THREE.Group;
      subProps: InspectableSubPropMeta[];
    }>((resolve) => {
      // Defer instantiation asynchronously so the drawer opening animation starts immediately
      setTimeout(() => {
        try {
          let built: {
            group: THREE.Group;
            subProps: InspectableSubPropMeta[];
          };
          if (id === 1) {
            built = buildDrawer1MiniatureCars();
          } else if (id === 2) {
            built = buildDrawer2PaintingSupplies();
          } else {
            built = buildDrawer3PastelSupplies();
          }

          // Enable raycast layer 1 on all lazy-loaded drawer prop meshes
          for (const sp of built.subProps) {
            sp.object.traverse((child) => {
              child.userData.inspectPropId = sp.propId;
              child.userData.drawerId = id;
              if ((child as THREE.Mesh).isMesh) {
                child.layers.enable(1);
              }
            });
          }

          state.group = built.group;
          state.loaded = true;
          state.loading = false;
          state.error = false;

          const unit = drawers[id];
          unit.loadingIndicator.visible = false;
          unit.contentsMount.add(built.group);
          unit.contentsMount.visible = unit.isOpen;
          cachedSubProps.set(id, built.subProps);

          resolve(built);
        } catch (err) {
          console.error(`Failed to lazy-load contents for Drawer ${id}:`, err);
          state.loading = false;
          state.error = true;
          drawers[id].loadingIndicator.visible = false;
          const fallbackGroup = new THREE.Group();
          state.group = fallbackGroup;
          resolve({ group: fallbackGroup, subProps: [] });
        }
      }, 60);
    });

    loadingPromises.set(id, promise);
    return promise;
  };

  let currentOpenId: DrawerId | null = null;

  const animateDrawerClose = (id: DrawerId) => {
    const unit = drawers[id];
    if (!unit.isOpen && unit.slidingGroup.position.x <= 0.001) return;
    unit.isOpen = false;
    if (currentOpenId === id) {
      currentOpenId = null;
    }

    gsap.killTweensOf(unit.slidingGroup.position);
    gsap.to(unit.slidingGroup.position, {
      x: unit.closedX,
      duration: 0.48,
      ease: 'power3.inOut',
      onComplete: () => {
        if (!unit.isOpen) {
          unit.contentsMount.visible = false;
          unit.trayGroup.visible = false;
        }
      },
    });
  };

  const closeAllDrawers = () => {
    ([1, 2, 3] as DrawerId[]).forEach((id) => {
      animateDrawerClose(id);
    });
  };

  const toggleDrawer = async (
    id: DrawerId,
    onPropsRegistered?: (props: InspectableSubPropMeta[]) => void,
  ): Promise<boolean> => {
    const unit = drawers[id];

    // Clicking an already-open drawer closes it
    if (unit.isOpen) {
      animateDrawerClose(id);
      return false;
    }

    // Close any other currently open drawer gracefully
    ([1, 2, 3] as DrawerId[]).forEach((otherId) => {
      if (otherId !== id && drawers[otherId].isOpen) {
        animateDrawerClose(otherId);
      }
    });

    unit.isOpen = true;
    currentOpenId = id;
    unit.trayGroup.visible = true;

    // If already cached in registry, reveal immediately without reloading
    if (assetRegistry[id].loaded && assetRegistry[id].group) {
      unit.contentsMount.visible = true;
      const existingProps = cachedSubProps.get(id);
      if (existingProps && onPropsRegistered) {
        onPropsRegistered(existingProps);
      }
    } else {
      // First time opening this drawer -> lazy-load its contents
      loadDrawerContentsLazy(id).then(({ subProps }) => {
        if (unit.isOpen) {
          unit.contentsMount.visible = true;
        }
        if (onPropsRegistered) {
          onPropsRegistered(subProps);
        }
      });
    }

    gsap.killTweensOf(unit.slidingGroup.position);
    gsap.to(unit.slidingGroup.position, {
      x: unit.openX,
      duration: 0.56,
      ease: 'power3.out',
    });

    return true;
  };

  const update = (elapsedSeconds: number) => {
    ([1, 2, 3] as DrawerId[]).forEach((id) => {
      const ind = drawers[id].loadingIndicator;
      if (ind.visible) {
        ind.rotation.z = elapsedSeconds * 4.0;
      }
    });
  };

  const dispose = () => {
    ([1, 2, 3] as DrawerId[]).forEach((id) => {
      gsap.killTweensOf(drawers[id].slidingGroup.position);
      const grp = assetRegistry[id].group;
      if (grp) {
        grp.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const m = child as THREE.Mesh;
            m.geometry?.dispose();
            if (Array.isArray(m.material)) {
              m.material.forEach((mat) => mat.dispose());
            } else {
              m.material?.dispose();
            }
          }
        });
      }
    });
  };

  return {
    cabinetGroup,
    drawers,
    assetRegistry,
    get openDrawerId() {
      return currentOpenId;
    },
    toggleDrawer,
    closeAllDrawers,
    update,
    dispose,
  };
}
