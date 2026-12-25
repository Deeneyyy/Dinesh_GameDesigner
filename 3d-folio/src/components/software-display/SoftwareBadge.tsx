import * as THREE from 'three';
import {
  BadgeShapeVariant,
  CategoryMaterialSpec,
  SoftwareToolItem,
  getSoftwarePropId,
} from './softwareData';

export type SoftwareBadgeHandle = {
  tool: SoftwareToolItem;
  propId: string;
  rootGroup: THREE.Group;
  plaquePivot: THREE.Group;
  shadowMaterial: THREE.MeshBasicMaterial | null;
  baseZ: number;
  hoverBlend: number;
  selectBlend: number;
  rimMaterial: THREE.MeshStandardMaterial;
  rimBaseEmissiveHex: number;
  readyPromise: Promise<void>;
  dispose: () => void;
};

/**
 * Shared SVG-to-CanvasTexture cache so each locally hosted official brand SVG
 * is fetched and rasterized at 512x512 crisp resolution at most once.
 */
const svgTextureCache = new Map<
  string,
  { texture: THREE.CanvasTexture; ready: Promise<void> }
>();

let sharedSoftShadowTexture: THREE.CanvasTexture | null = null;

function getSharedSoftShadowTexture(): THREE.CanvasTexture | null {
  if (sharedSoftShadowTexture) return sharedSoftShadowTexture;
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(64, 68, 12, 64, 64, 60);
  grad.addColorStop(0, 'rgba(12, 9, 6, 0.44)');
  grad.addColorStop(0.55, 'rgba(12, 9, 6, 0.20)');
  grad.addColorStop(1, 'rgba(12, 9, 6, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  sharedSoftShadowTexture = tex;
  return tex;
}

/**
 * Shared lightweight 3D badge geometries pooled by silhouette shape
 * to keep memory footprint and draw setup minimal.
 */
type BadgeGeometrySet = {
  bodyGeo: THREE.ExtrudeGeometry;
  rimGeo: THREE.ExtrudeGeometry;
  faceGeo: THREE.ShapeGeometry;
  pinGeo: THREE.CylinderGeometry;
  shadowGeo: THREE.PlaneGeometry;
};

const sharedBadgeGeometryCache = new Map<BadgeShapeVariant, BadgeGeometrySet>();

function createRoundedSquareShape(
  halfW: number,
  halfH: number,
  radius: number,
): THREE.Shape {
  const s = new THREE.Shape();
  const r = Math.min(radius, halfW * 0.45, halfH * 0.45);
  s.moveTo(-halfW + r, -halfH);
  s.lineTo(halfW - r, -halfH);
  s.quadraticCurveTo(halfW, -halfH, halfW, -halfH + r);
  s.lineTo(halfW, halfH - r);
  s.quadraticCurveTo(halfW, halfH, halfW - r, halfH);
  s.lineTo(-halfW + r, halfH);
  s.quadraticCurveTo(-halfW, halfH, -halfW, halfH - r);
  s.lineTo(-halfW, -halfH + r);
  s.quadraticCurveTo(-halfW, -halfH, -halfW + r, -halfH);
  return s;
}

function createCircleShape(radius: number): THREE.Shape {
  const s = new THREE.Shape();
  s.absarc(0, 0, radius, 0, Math.PI * 2, false);
  return s;
}

function createChamferedHexShape(radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const sides = 6;
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = Math.PI / 6 + (i * Math.PI * 2) / sides;
    pts.push({
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    });
  }
  // Gently soften every hex vertex with a subtle chamfer curve so it feels machined, not sharp
  const fillet = 0.14;
  for (let i = 0; i < sides; i++) {
    const prev = pts[(i + sides - 1) % sides];
    const curr = pts[i];
    const next = pts[(i + 1) % sides];
    const sx = curr.x + (prev.x - curr.x) * fillet;
    const sy = curr.y + (prev.y - curr.y) * fillet;
    const ex = curr.x + (next.x - curr.x) * fillet;
    const ey = curr.y + (next.y - curr.y) * fillet;
    if (i === 0) s.moveTo(sx, sy);
    else s.lineTo(sx, sy);
    s.quadraticCurveTo(curr.x, curr.y, ex, ey);
  }
  s.closePath();
  return s;
}

function normalizeShapeUVs(geo: THREE.ShapeGeometry, halfSpan: number): void {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  if (!pos || !uv) return;
  const span = Math.max(0.0001, halfSpan * 2);
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) + halfSpan) / span;
    const v = (pos.getY(i) + halfSpan) / span;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
}

function getSharedBadgeGeometries(
  shapeVariant: BadgeShapeVariant,
): BadgeGeometrySet {
  const cached = sharedBadgeGeometryCache.get(shapeVariant);
  if (cached) return cached;

  // Compact museum-grade collector plaque (~7.1cm outer dimension, ~1.25cm physical depth)
  const half = 0.0335;
  const rimOuterHalf = 0.0358;
  const faceHalf = 0.0302;

  let bodyShape: THREE.Shape;
  let rimShape: THREE.Shape;
  let faceShape: THREE.Shape;
  let uvHalfSpan = faceHalf;

  if (shapeVariant === 'circle') {
    bodyShape = createCircleShape(half);
    rimShape = createCircleShape(rimOuterHalf);
    faceShape = createCircleShape(faceHalf);
    uvHalfSpan = faceHalf;
  } else if (shapeVariant === 'chamfered-hex') {
    bodyShape = createChamferedHexShape(half * 1.07);
    rimShape = createChamferedHexShape(rimOuterHalf * 1.07);
    faceShape = createChamferedHexShape(faceHalf * 1.04);
    uvHalfSpan = faceHalf * 1.04;
  } else {
    bodyShape = createRoundedSquareShape(half, half, 0.0098);
    rimShape = createRoundedSquareShape(rimOuterHalf, rimOuterHalf, 0.0114);
    faceShape = createRoundedSquareShape(faceHalf, faceHalf, 0.0076);
    uvHalfSpan = faceHalf;
  }

  const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
    depth: 0.0078,
    bevelEnabled: true,
    bevelThickness: 0.0020,
    bevelSize: 0.0016,
    bevelSegments: 4,
    curveSegments: 24,
  });

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.0098,
    bevelEnabled: true,
    bevelThickness: 0.0016,
    bevelSize: 0.0012,
    bevelSegments: 3,
    curveSegments: 24,
  });

  const faceGeo = new THREE.ShapeGeometry(faceShape, 24);
  normalizeShapeUVs(faceGeo, uvHalfSpan);

  // Machined brass standoff pin anchoring the plaque cleanly to the linen board
  const pinGeo = new THREE.CylinderGeometry(0.0055, 0.0072, 0.009, 14);
  pinGeo.rotateX(Math.PI / 2);

  // Soft baked wall-contact shadow disc directly behind each mounted badge
  const shadowGeo = new THREE.PlaneGeometry(0.094, 0.094);

  const set: BadgeGeometrySet = { bodyGeo, rimGeo, faceGeo, pinGeo, shadowGeo };
  sharedBadgeGeometryCache.set(shapeVariant, set);
  return set;
}

/**
 * Renders a crisp, borderless transparent-backed typographic caption beneath each badge
 * (no extra brass frame box or rivets cluttering the board).
 */
function createEngravedNameplateTexture(
  label: string,
  maxAnisotropy: number,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Bold, razor-sharp champagne-ivory uppercase lettering directly over the matte charcoal backing
  ctx.fillStyle = '#F2EDE3';
  ctx.font =
    '700 42px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    label.toUpperCase(),
    canvas.width / 2,
    canvas.height / 2 + 1,
    canvas.width - 28,
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Loads a locally hosted authentic SVG logo once and composites it onto a crisp 512x512
 * sRGB CanvasTexture preserving exact viewBox aspect ratio, brand colors, and
 * category-appropriate enamel/brushed-metal/ceramic surface craftsmanship.
 */
function getOrLoadSvgBadgeTexture(
  tool: SoftwareToolItem,
  category: CategoryMaterialSpec,
  maxAnisotropy: number,
): { texture: THREE.CanvasTexture; ready: Promise<void> } {
  const effectiveBackdropHex =
    tool.faceBackdropHexOverride ?? category.faceBackdropHex;
  const effectiveIsDarkFace = tool.isDarkFaceOverride ?? category.isDarkFace;

  const cacheKey = `${tool.svgPath ?? tool.id}::${effectiveBackdropHex}::${tool.badgeShape}::${tool.useLightMonochromeVariant ? 'light' : 'native'}`;
  const existing = svgTextureCache.get(cacheKey);
  if (existing) {
    return existing;
  }

  if (typeof document === 'undefined') {
    const dummyTex = new THREE.CanvasTexture(
      { width: 2, height: 2 } as unknown as HTMLCanvasElement,
    );
    return { texture: dummyTex, ready: Promise.resolve() };
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const drawBackdrop = () => {
    // 1. Calibrated gallery porcelain / anodized metal / obsidian gradient (never washes out bright marks)
    const grad = ctx.createRadialGradient(
      size * 0.42,
      size * 0.30,
      size * 0.06,
      size * 0.5,
      size * 0.5,
      size * 0.74,
    );
    grad.addColorStop(0, effectiveBackdropHex);
    grad.addColorStop(
      0.76,
      effectiveIsDarkFace ? '#14181E' : '#E7E5DF',
    );
    grad.addColorStop(
      1,
      effectiveIsDarkFace ? '#0E1116' : '#D9D6CE',
    );
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // 2. Subtle directional brushed-metal striations on aluminium & graphite metal plaques
    if (category.bodyMetalness > 0.5) {
      ctx.save();
      ctx.strokeStyle = effectiveIsDarkFace
        ? 'rgba(255, 255, 255, 0.032)'
        : 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1.5;
      for (let y = 0; y < size; y += 5) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(size, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Minimal depth vignette around perimeter (no harsh white corner washout)
    if (effectiveIsDarkFace) {
      const sheen = ctx.createLinearGradient(0, 0, size * 0.85, size * 0.85);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.055)');
      sheen.addColorStop(0.42, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(1, 'rgba(0, 0, 0, 0.08)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, size, size);
    }

    // Clean single-frame face: the physical 3D extruded metallic rim & beveled body already frames the icon
  };

  drawBackdrop();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;

  const ready = (async () => {
    if (!tool.svgPath || typeof fetch === 'undefined') return;
    try {
      const response = await fetch(tool.svgPath);
      if (!response.ok) return;
      let svgText = await response.text();
      if (!svgText.includes('<svg')) return;

      // For official monochrome brand marks (Unity, Unreal Engine) mounted on dark graphite plaques,
      // apply the official light monochrome fill (#F6F1E8) without altering any geometry or proportions.
      if (tool.useLightMonochromeVariant) {
        svgText = svgText.replace(
          /<svg\b([^>]*)>/i,
          (_match, attrs: string) =>
            attrs.includes('fill=')
              ? `<svg${attrs}>`
              : `<svg${attrs} fill="#F6F1E8">`,
        );
      }

      const viewBoxMatch = svgText.match(/viewBox\s*=\s*["']([^"']+)["']/i);
      let vbW = 128;
      let vbH = 128;
      if (viewBoxMatch) {
        const parts = viewBoxMatch[1].trim().split(/[\s,]+/).map(Number);
        if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
          vbW = parts[2];
          vbH = parts[3];
        }
      }

      const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);

      await new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          const drawLogoOnCanvas = () => {
            drawBackdrop();
            const aspect = vbW / vbH;
            const logoFillRatio =
              aspect > 2.2
                ? 0.84
                : tool.badgeShape === 'rounded-square'
                  ? 0.72
                  : 0.64;
            const maxLogoBox = size * logoFillRatio;
            let drawW = maxLogoBox;
            let drawH = maxLogoBox;
            if (aspect > 1) {
              drawH = maxLogoBox / aspect;
            } else if (aspect < 1) {
              drawW = maxLogoBox * aspect;
            }
            const dx = (size - drawW) * 0.5;
            const dy = (size - drawH) * 0.5;

            ctx.save();
            ctx.shadowColor = effectiveIsDarkFace
              ? 'rgba(0, 0, 0, 0.48)'
              : 'rgba(18, 20, 24, 0.16)';
            ctx.shadowBlur = aspect > 2.2 ? 4 : 10;
            ctx.shadowOffsetY = aspect > 2.2 ? 2 : 3;
            ctx.drawImage(img, dx, dy, drawW, drawH);
            ctx.restore();

            texture.needsUpdate = true;
            URL.revokeObjectURL(blobUrl);
            resolve();
          };
          if (typeof img.decode === 'function') {
            void img.decode().catch(() => undefined).then(drawLogoOnCanvas);
          } else {
            drawLogoOnCanvas();
          }
        };
        img.onerror = () => {
          URL.revokeObjectURL(blobUrl);
          resolve();
        };
        img.src = blobUrl;
      });
    } catch {
      // Keep clean backdrop if offline/test environment cannot fetch
    }
  })();

  const entry = { texture, ready };
  svgTextureCache.set(cacheKey, entry);
  return entry;
}

/**
 * Builds a single physical 3D collectible software plaque with sculpted bevelled silhouette,
 * category-coded PBR ceramic/metal/enamel body, satin metallic rim, soft wall-contact shadow,
 * standoff pin, authentic locally-hosted 512px SVG logo face, and engraved micro-nameplate.
 */
export function buildSoftwareBadge(
  tool: SoftwareToolItem,
  category: CategoryMaterialSpec,
  sharedBodyMaterial: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial,
  maxAnisotropy = 4,
): SoftwareBadgeHandle {
  const propId = getSoftwarePropId(tool.id);
  const rootGroup = new THREE.Group();
  rootGroup.name = `SoftwareBadge_${tool.id}`;

  const geos = getSharedBadgeGeometries(tool.badgeShape);
  const rimMaterial = new THREE.MeshStandardMaterial({
    color: category.rimColor,
    roughness: category.rimRoughness,
    metalness: category.rimMetalness,
    envMapIntensity: 1.45,
  });

  // Soft baked wall-contact shadow anchored directly on the ribbed dark backing behind the badge
  let shadowMaterial: THREE.MeshBasicMaterial | null = null;
  const shadowTex = getSharedSoftShadowTexture();
  if (shadowTex) {
    shadowMaterial = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(geos.shadowGeo, shadowMaterial);
    shadowDisc.position.set(0.0025, -0.004, 0.0012);
    shadowDisc.userData.isContactShadow = true;
    rootGroup.add(shadowDisc);
  }

  // Brass standoff mounting pin anchored to the board
  const pinMesh = new THREE.Mesh(geos.pinGeo, rimMaterial);
  pinMesh.position.set(0, 0, 0.0045);
  pinMesh.castShadow = true;
  rootGroup.add(pinMesh);

  // Moving plaque pivot (smoothly elevates along +Z, tilts subtly to catch gallery light, and scales on hover/select)
  const plaquePivot = new THREE.Group();
  plaquePivot.name = `SoftwareBadgePivot_${tool.id}`;
  const baseZ = 0.0055;
  plaquePivot.position.set(0, 0, baseZ);

  const rimMesh = new THREE.Mesh(geos.rimGeo, rimMaterial);
  rimMesh.castShadow = true;
  rimMesh.receiveShadow = false;
  plaquePivot.add(rimMesh);

  const bodyMesh = new THREE.Mesh(geos.bodyGeo, sharedBodyMaterial);
  bodyMesh.position.set(0, 0, 0.0015);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = false;
  plaquePivot.add(bodyMesh);

  // Authentic official 512px brand SVG logo face calibrated with a glare-free matte-satin finish:
  // metallic/ceramic specular sparkle comes from the sculpted 3D bevel rim & body around the badge,
  // while the artwork face itself stays crisp, vivid, and 100% free of specular hotspot blowout.
  const effectiveIsDarkFace = tool.isDarkFaceOverride ?? category.isDarkFace;
  const { texture: logoTex, ready: readyPromise } = getOrLoadSvgBadgeTexture(
    tool,
    category,
    maxAnisotropy,
  );
  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xd6d6d6,
    map: logoTex,
    emissive: 0xffffff,
    emissiveMap: logoTex,
    emissiveIntensity: effectiveIsDarkFace ? 0.14 : 0.06,
    roughness: 0.84,
    metalness: 0.0,
    envMapIntensity: 0.14,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const faceMesh = new THREE.Mesh(geos.faceGeo, faceMat);
  faceMesh.position.set(0, 0, 0.0131);
  faceMesh.receiveShadow = false;
  plaquePivot.add(faceMesh);

  rootGroup.add(plaquePivot);

  // Clean flush borderless typographic caption beneath each badge (no extra brass box frame)
  const nameplateTex = createEngravedNameplateTexture(
    tool.shortLabel,
    maxAnisotropy,
  );
  const nameplateGeo = new THREE.PlaneGeometry(0.084, 0.0155);
  const nameplateFaceMat = new THREE.MeshStandardMaterial({
    color: 0xd8d8d8,
    map: nameplateTex ?? undefined,
    emissive: 0xffffff,
    emissiveMap: nameplateTex ?? undefined,
    emissiveIntensity: 0.20,
    transparent: true,
    alphaTest: 0.02,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const nameplateMesh = new THREE.Mesh(nameplateGeo, nameplateFaceMat);
  nameplateMesh.position.set(0, -0.049, 0.0018);
  rootGroup.add(nameplateMesh);

  // Tag all child meshes for Layer 1 raycasting and PropInspectionManager
  rootGroup.traverse((child) => {
    child.userData.inspectPropId = propId;
    child.userData.softwareToolId = tool.id;
    child.userData.propTitle = tool.name;
    child.userData.propCategory = tool.categoryLabel;
    child.userData.propSubtitle = tool.workflowSummary;
    if ((child as THREE.Mesh).isMesh && !child.userData.isContactShadow) {
      child.layers.enable(1);
    }
  });

  const rimBaseEmissiveHex = rimMaterial.emissive.getHex();

  return {
    tool,
    propId,
    rootGroup,
    plaquePivot,
    shadowMaterial,
    baseZ,
    hoverBlend: 0,
    selectBlend: 0,
    rimMaterial,
    rimBaseEmissiveHex,
    readyPromise,
    dispose: () => {
      rimMaterial.dispose();
      faceMat.dispose();
      shadowMaterial?.dispose();
      nameplateGeo.dispose();
      nameplateFaceMat.dispose();
      nameplateTex?.dispose();
    },
  };
}
