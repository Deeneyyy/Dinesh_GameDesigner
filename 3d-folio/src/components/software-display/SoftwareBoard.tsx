import * as THREE from 'three';
import { ROOM_CONSTANTS } from '../../config/hobbyStations';
import { createWoodTexture } from '../../utils/materials';
import {
  CategoryMaterialSpec,
  SOFTWARE_CATEGORIES,
  getSoftwareToolsByCategory,
} from './softwareData';
import { SoftwareBadgeHandle, buildSoftwareBadge } from './SoftwareBadge';

export type SoftwareBoardBuildResult = {
  boardGroup: THREE.Group;
  badges: SoftwareBadgeHandle[];
  readyPromise: Promise<void>;
  dispose: () => void;
};

/**
 * Generates a crisp architectural horizontal micro-ribbed matte obsidian-charcoal
 * backing CanvasTexture with soft neutral-white overhead gallery falloff (zero warm/yellow cast)
 * so every light porcelain and dark obsidian badge pops cleanly against the board.
 */
function createRibbedCharcoalBackingTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Deep rich architectural matte obsidian-charcoal base
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, '#161716');
  baseGrad.addColorStop(0.55, '#111211');
  baseGrad.addColorStop(1, '#0D0E0D');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Fine horizontal architectural micro-fluting lines (crisp gallery texture)
  for (let y = 0; y < h; y += 3) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.032)';
    ctx.fillRect(0, y, w, 1);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fillRect(0, y + 1, w, 1);
  }

  // Subtle neutral overhead gallery gradient without washing out the charcoal depth
  const lampGrad = ctx.createRadialGradient(
    w * 0.5,
    h * 0.12,
    18,
    w * 0.5,
    h * 0.44,
    w * 0.62,
  );
  lampGrad.addColorStop(0, 'rgba(255, 255, 255, 0.065)');
  lampGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.02)');
  lampGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = lampGrad;
  ctx.fillRect(0, 0, w, h);

  // Recessed inner shadow-box edge vignette
  const edgeGrad = ctx.createRadialGradient(
    w * 0.5,
    h * 0.5,
    w * 0.28,
    w * 0.5,
    h * 0.5,
    w * 0.64,
  );
  edgeGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  edgeGrad.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Renders a crisp transparent-backed typographic discipline header
 * (`01  |  DESIGN & VISUAL ART`) with a champagne-brass underline rule.
 */
function createCategoryHeaderTexture(
  indexNumber: string,
  title: string,
  maxAnisotropy: number,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 84;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Satin champagne-gold index numeral
  ctx.fillStyle = '#DFC086';
  ctx.font =
    '700 30px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(indexNumber, 6, 36);

  // Hairline vertical brass separator tick
  ctx.fillStyle = 'rgba(223, 192, 134, 0.60)';
  ctx.fillRect(62, 20, 3, 30);

  // Crisp bright champagne-ivory uppercase category title
  ctx.fillStyle = '#F3ECE0';
  ctx.font =
    '700 31px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(title, 82, 36);

  // Hairline tapered satin-brass rule across the full bay width
  const ruleGrad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  ruleGrad.addColorStop(0, 'rgba(223, 192, 134, 0.85)');
  ruleGrad.addColorStop(0.78, 'rgba(223, 192, 134, 0.36)');
  ruleGrad.addColorStop(1, 'rgba(223, 192, 134, 0.08)');
  ctx.fillStyle = ruleGrad;
  ctx.fillRect(0, canvas.height - 9, canvas.width, 3.5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Renders a crisp borderless typographic collection header (`SOFTWARE & CREATIVE TOOLS`)
 * with a clean hairline underline — zero redundant box border or corner rivets.
 */
function createBoardTitlePlaqueTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 84;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle decorative hairline rules flanking the centered title
  ctx.fillStyle = 'rgba(223, 192, 134, 0.58)';
  ctx.fillRect(64, canvas.height / 2 - 2, 118, 2.5);
  ctx.fillRect(canvas.width - 182, canvas.height / 2 - 2, 118, 2.5);

  ctx.fillStyle = '#F7F1E6';
  ctx.font =
    '700 32px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    'SOFTWARE  &  CREATIVE  TOOLS',
    canvas.width / 2,
    canvas.height / 2,
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function createCategoryBodyMaterial(
  spec: CategoryMaterialSpec,
): THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial {
  if (spec.bodyClearcoat && spec.bodyClearcoat > 0) {
    return new THREE.MeshPhysicalMaterial({
      color: spec.bodyColor,
      roughness: spec.bodyRoughness,
      metalness: spec.bodyMetalness,
      clearcoat: spec.bodyClearcoat,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.25,
    });
  }
  return new THREE.MeshStandardMaterial({
    color: spec.bodyColor,
    roughness: spec.bodyRoughness,
    metalness: spec.bodyMetalness,
    envMapIntensity: 1.25,
  });
}

/**
 * Builds the clean architectural Software & Creative Tools collector shadow-box
 * mounted on the back-right wall above the MIDI piano & NAS (`X = +0.98, Y = 1.72, Z = -1.384`).
 *
 * Clearances verified against studio room architecture (`ROOM_CONSTANTS`: width=3.2, depth=2.8, wallHeight=2.48):
 * - Hobby rack right upright: X = +0.30 -> Board + slat left edge at X = +0.446 (0.146m clear)
 * - Back wall right edge: X = +1.60     -> Board + slat right edge at X = +1.514 (0.086m clear)
 * - Desk gear below: Y <= 1.02          -> Board bottom edge at Y = 1.36 (0.34m clear)
 * - Back wall crown cornice: Y = 2.40   -> Board top edge at Y = 2.08 (0.32m clear)
 */
export function buildSoftwareBoard(
  maxAnisotropy = 4,
): SoftwareBoardBuildResult {
  const boardGroup = new THREE.Group();
  boardGroup.name = 'SoftwareToolsDisplayBoard';

  // Mounted flush to the back-right wall centered cleanly between the HobbyRack (+0.22) and right wall edge (+1.60)
  const wallZ = -ROOM_CONSTANTS.depth / 2 + 0.002;
  boardGroup.position.set(0.92, 1.75, wallZ);

  const boardW = 0.96;
  const boardH = 0.68;
  const frameDepth = 0.022;
  const frameBorder = 0.022;

  const disposableMaterials: THREE.Material[] = [];
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableTextures: THREE.Texture[] = [];

  // 1. Single Clean Oiled Dark Walnut Architectural Frame (zero extra outer slats, bronze backs, or inner brass borders)
  const walnutTextures = createWoodTexture({
    baseHex: '#5E341C',
    grainHex: '#2E1508',
    plankLines: false,
    repeatX: 1,
    repeatY: 1,
    maxAnisotropy,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: walnutTextures.map,
    bumpMap: walnutTextures.bumpMap,
    bumpScale: 0.0022,
    roughness: 0.66,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });
  disposableMaterials.push(walnutMat);
  disposableTextures.push(walnutTextures.map, walnutTextures.bumpMap);

  const walnutVertTextures = createWoodTexture({
    baseHex: '#562E18',
    grainHex: '#291206',
    plankLines: false,
    verticalGrain: true,
    repeatX: 1,
    repeatY: 1,
    maxAnisotropy,
  });
  const walnutVertMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: walnutVertTextures.map,
    bumpMap: walnutVertTextures.bumpMap,
    bumpScale: 0.0022,
    roughness: 0.66,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });
  disposableMaterials.push(walnutVertMat);
  disposableTextures.push(walnutVertTextures.map, walnutVertTextures.bumpMap);

  const ribbedTex = createRibbedCharcoalBackingTexture(maxAnisotropy);
  if (ribbedTex) disposableTextures.push(ribbedTex);
  const recessedBackMat = new THREE.MeshStandardMaterial({
    color: 0xd8d8d8,
    map: ribbedTex ?? undefined,
    roughness: 0.95,
    metalness: 0.02,
    envMapIntensity: 0.10,
  });
  disposableMaterials.push(recessedBackMat);

  const centerHairlineMat = new THREE.MeshStandardMaterial({
    color: 0x3a3731,
    roughness: 0.62,
    metalness: 0.24,
  });
  disposableMaterials.push(centerHairlineMat);

  // Recessed micro-ribbed charcoal backing panel fitted strictly inside the single walnut frame
  const innerW = boardW - frameBorder * 2;
  const innerH = boardH - frameBorder * 2;
  const backPlateThickness = 0.010;
  const backPlateGeo = new THREE.BoxGeometry(innerW, innerH, backPlateThickness);
  disposableGeometries.push(backPlateGeo);
  const backPlate = new THREE.Mesh(backPlateGeo, recessedBackMat);
  backPlate.name = 'SoftwareBoardBackPlate';
  backPlate.position.set(0, 0, backPlateThickness / 2);
  backPlate.receiveShadow = true;
  boardGroup.add(backPlate);

  // Clean flush single-piece outer walnut rails (butt-jointed with zero Z-fighting; castShadow off on top/left rails)
  const horizRailGeo = new THREE.BoxGeometry(boardW, frameBorder, frameDepth);
  const vertRailGeo = new THREE.BoxGeometry(frameBorder, innerH, frameDepth);
  disposableGeometries.push(horizRailGeo, vertRailGeo);

  const topRail = new THREE.Mesh(horizRailGeo, walnutMat);
  topRail.name = 'SoftwareBoardTopRail';
  topRail.position.set(0, boardH / 2 - frameBorder / 2, frameDepth / 2);
  topRail.castShadow = false;
  topRail.receiveShadow = true;

  const bottomRail = new THREE.Mesh(horizRailGeo, walnutMat);
  bottomRail.name = 'SoftwareBoardBottomRail';
  bottomRail.position.set(0, -boardH / 2 + frameBorder / 2, frameDepth / 2);
  bottomRail.castShadow = true;
  bottomRail.receiveShadow = true;

  const leftRail = new THREE.Mesh(vertRailGeo, walnutVertMat);
  leftRail.name = 'SoftwareBoardLeftRail';
  leftRail.position.set(-boardW / 2 + frameBorder / 2, 0, frameDepth / 2);
  leftRail.castShadow = false;
  leftRail.receiveShadow = true;

  const rightRail = new THREE.Mesh(vertRailGeo, walnutVertMat);
  rightRail.name = 'SoftwareBoardRightRail';
  rightRail.position.set(boardW / 2 - frameBorder / 2, 0, frameDepth / 2);
  rightRail.castShadow = true;
  rightRail.receiveShadow = true;

  boardGroup.add(topRail, bottomRail, leftRail, rightRail);

  // Single ultra-slim recessed charcoal center divider separating the two badge columns cleanly
  const centerDivGeo = new THREE.BoxGeometry(0.0022, innerH - 0.068, 0.002);
  disposableGeometries.push(centerDivGeo);
  const centerDiv = new THREE.Mesh(centerDivGeo, centerHairlineMat);
  centerDiv.name = 'SoftwareBoardCenterDivider';
  centerDiv.position.set(0, -0.022, backPlateThickness + 0.001);
  boardGroup.add(centerDiv);

  // 2. Clean Flush Borderless Collection Title ("SOFTWARE & CREATIVE TOOLS")
  const titleTex = createBoardTitlePlaqueTexture(maxAnisotropy);
  if (titleTex) disposableTextures.push(titleTex);
  const titleGeo = new THREE.PlaneGeometry(0.46, 0.030);
  disposableGeometries.push(titleGeo);
  const titleFaceMat = new THREE.MeshStandardMaterial({
    color: 0xd8d8d8,
    map: titleTex ?? undefined,
    emissive: 0xffffff,
    emissiveMap: titleTex ?? undefined,
    emissiveIntensity: 0.22,
    transparent: true,
    alphaTest: 0.02,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  disposableMaterials.push(titleFaceMat);
  const titlePlaque = new THREE.Mesh(titleGeo, titleFaceMat);
  titlePlaque.name = 'SoftwareBoardTitle';
  titlePlaque.position.set(
    0,
    boardH / 2 - frameBorder - 0.026,
    backPlateThickness + 0.0018,
  );
  boardGroup.add(titlePlaque);

  // 3. Shared Category Body PBR Materials & 2-Column x 3-Row Collector Bays
  const categoryMaterialPool = new Map<
    string,
    THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial
  >();
  for (const cat of SOFTWARE_CATEGORIES) {
    const mat = createCategoryBodyMaterial(cat);
    categoryMaterialPool.set(cat.id, mat);
    disposableMaterials.push(mat);
  }

  const colCentersX = [-0.222, 0.222];
  const bayWidth = 0.412;
  const rowHeaderY = [0.226, 0.038, -0.150];
  const rowBadgeY = [0.156, -0.032, -0.220];
  const boardMountZ = backPlateThickness + 0.0005;

  const headerGeo = new THREE.PlaneGeometry(bayWidth - 0.018, 0.026);
  disposableGeometries.push(headerGeo);

  const badges: SoftwareBadgeHandle[] = [];

  SOFTWARE_CATEGORIES.forEach((category, categoryIdx) => {
    const tools = getSoftwareToolsByCategory(category.id);
    const colX = colCentersX[category.column];
    const headerY = rowHeaderY[category.row];
    const badgeY = rowBadgeY[category.row];

    // Minimalist numbered typographic header directly on the ribbed charcoal backing (true-color lit)
    const headerTex = createCategoryHeaderTexture(
      String(categoryIdx + 1).padStart(2, '0'),
      category.shortHeader,
      maxAnisotropy,
    );
    if (headerTex) disposableTextures.push(headerTex);
    const headerMat = new THREE.MeshStandardMaterial({
      color: 0xd8d8d8,
      map: headerTex ?? undefined,
      emissive: 0xffffff,
      emissiveMap: headerTex ?? undefined,
      emissiveIntensity: 0.18,
      transparent: true,
      alphaTest: 0.02,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    disposableMaterials.push(headerMat);

    const headerStrip = new THREE.Mesh(headerGeo, headerMat);
    headerStrip.name = `SoftwareBoardCategoryHeader_${category.id}`;
    headerStrip.position.set(colX, headerY, boardMountZ + 0.0014);
    boardGroup.add(headerStrip);

    // Mount each active software badge cleanly spaced across the bay width
    const count = tools.length;
    if (count === 0) return;

    const maxPitch = count <= 2 ? 0.118 : count === 3 ? 0.110 : 0.098;
    const totalSpan = (count - 1) * maxPitch;
    const startX = colX - totalSpan * 0.5;
    const sharedBodyMat = categoryMaterialPool.get(category.id)!;

    tools.forEach((tool, idx) => {
      const badgeHandle = buildSoftwareBadge(
        tool,
        category,
        sharedBodyMat,
        maxAnisotropy,
      );
      badgeHandle.rootGroup.scale.setScalar(0.94);
      badgeHandle.rootGroup.position.set(
        startX + idx * maxPitch,
        badgeY,
        boardMountZ,
      );
      boardGroup.add(badgeHandle.rootGroup);
      badges.push(badgeHandle);
    });
  });

  const readyPromise = Promise.all(badges.map((b) => b.readyPromise)).then(
    () => undefined,
  );

  return {
    boardGroup,
    badges,
    readyPromise,
    dispose: () => {
      badges.forEach((b) => b.dispose());
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      disposableTextures.forEach((t) => t.dispose());
    },
  };
}
