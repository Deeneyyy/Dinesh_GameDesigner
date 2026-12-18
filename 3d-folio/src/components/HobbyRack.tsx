import * as THREE from 'three';
import { ROOM_CONSTANTS } from '../config/hobbyStations';
import { educationEntries } from '../content/education';
import { certificationEntries } from '../content/certifications';
import {
  shelfBooks,
  shelfGameCdCollection,
  shelfMangaCollection,
} from '../content/shelfCollection';
import {
  createAcademicCertificateTexture,
  createBookSpineTexture,
  createBrandPlaqueTexture,
  createGameCaseCoverTexture,
  createGameCaseSpineTexture,
  createMangaSpineTexture,
  createWoodTexture,
} from '../utils/materials';

function createCubbyWarmBackGlowTexture(): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(255, 254, 252, 0.52)');
  grad.addColorStop(0.32, 'rgba(250, 248, 244, 0.22)');
  grad.addColorStop(0.72, 'rgba(246, 243, 238, 0.07)');
  grad.addColorStop(1, 'rgba(246, 243, 238, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildHobbyRackGroup(maxAnisotropy = 4): THREE.Group {
  const rackGroup = new THREE.Group();
  rackGroup.name = 'WallHobbyRack';

  const { rackLowerShelfY, rackUpperShelfY } = ROOM_CONSTANTS;

  const shelfWoodTex = createWoodTexture({
    baseHex: '#7A462A',
    grainHex: '#42200E',
    plankLines: false,
    repeatX: 1,
    repeatY: 1,
    maxAnisotropy,
  });

  const shelfMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: shelfWoodTex.map,
    bumpMap: shelfWoodTex.bumpMap,
    bumpScale: 0.002,
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });

  const uprightWoodTex = createWoodTexture({
    baseHex: '#724025',
    grainHex: '#3C1C0C',
    plankLines: false,
    verticalGrain: true,
    repeatX: 1,
    repeatY: 1,
    maxAnisotropy,
  });

  const uprightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: uprightWoodTex.map,
    bumpMap: uprightWoodTex.bumpMap,
    bumpScale: 0.002,
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });

  const bracketMat = new THREE.MeshStandardMaterial({
    color: 0x1d2026,
    roughness: 0.36,
    metalness: 0.8,
  });

  const labelPlateMat = new THREE.MeshStandardMaterial({
    color: 0xd8a662,
    roughness: 0.28,
    metalness: 0.84,
  });

  const walnutFrameMat = new THREE.MeshStandardMaterial({
    color: 0x864c2c,
    roughness: 0.66,
    metalness: 0.02,
    envMapIntensity: 0.28,
  });

  // Continuous wall-mounted 3-bay architectural walnut rack: X in [-1.46, +0.22] (width = 1.68m)
  // Depth = 0.34m (Z from -1.40 to -1.06). Zero Z-fighting, zero protruding brackets or extra trim bars.
  const rackWidth = 1.68;
  const rackDepth = 0.34;
  const shelfThickness = 0.036;
  const outerUprightThick = 0.030;
  const innerDividerThick = 0.026;
  const rackCenterX = -0.62;
  const rackCenterZ = -1.40 + rackDepth / 2;
  const innerShelfWidth = rackWidth - outerUprightThick * 2; // 1.620m, fits strictly between outer uprights

  const topCapY = ROOM_CONSTANTS.rackTopShelfY;
  const rackBottomY = rackLowerShelfY - shelfThickness;
  const outerHeight = topCapY - rackBottomY;

  // 1. Flush Outer Left & Right End Panels framing the full rack height cleanly
  for (const ux of [-1.46 + outerUprightThick / 2, 0.22 - outerUprightThick / 2]) {
    const endPanel = new THREE.Mesh(
      new THREE.BoxGeometry(outerUprightThick, outerHeight, rackDepth),
      uprightMat,
    );
    endPanel.name = 'RackOuterUpright';
    endPanel.position.set(ux, rackBottomY + outerHeight / 2, rackCenterZ);
    endPanel.castShadow = true;
    endPanel.receiveShadow = true;
    rackGroup.add(endPanel);
  }

  // 2. Three Horizontal Shelf Slabs fitted strictly between the outer end panels (zero Z-fighting)
  const lowerShelf = new THREE.Mesh(
    new THREE.BoxGeometry(innerShelfWidth, shelfThickness, rackDepth),
    shelfMat,
  );
  lowerShelf.name = 'RackLowerShelf';
  lowerShelf.position.set(
    rackCenterX,
    rackLowerShelfY - shelfThickness / 2,
    rackCenterZ,
  );
  lowerShelf.castShadow = true;
  lowerShelf.receiveShadow = true;
  rackGroup.add(lowerShelf);

  const upperShelf = new THREE.Mesh(
    new THREE.BoxGeometry(innerShelfWidth, shelfThickness, rackDepth),
    shelfMat,
  );
  upperShelf.name = 'RackUpperShelf';
  upperShelf.position.set(
    rackCenterX,
    rackUpperShelfY - shelfThickness / 2,
    rackCenterZ,
  );
  upperShelf.castShadow = true;
  upperShelf.receiveShadow = true;
  rackGroup.add(upperShelf);

  const topCapShelf = new THREE.Mesh(
    new THREE.BoxGeometry(innerShelfWidth, shelfThickness, rackDepth),
    shelfMat,
  );
  topCapShelf.name = 'RackTopCapShelf';
  topCapShelf.position.set(rackCenterX, topCapY - shelfThickness / 2, rackCenterZ);
  topCapShelf.castShadow = true;
  topCapShelf.receiveShadow = true;
  rackGroup.add(topCapShelf);

  // 3. Two Inner Vertical Bay Dividers split cleanly between shelf slabs (zero overlap, 8mm recessed front shadow line)
  //   Bay 1 (Left):   X in [-1.430, -1.058] -> Upper: Manga Collection | Lower: Game CD & Collector's Cases
  //   Bay 2 (Center): X in [-1.032, -0.538] -> Upper: Mirrorless Camera & Lenses | Lower: Open headroom above Monitor
  //   Bay 3 (Right):  X in [-0.512, +0.190] -> Upper: 3 Framed Certificates & 4 Plaques | Lower: CoreXY 3D Printer & Maquettes
  const lowerBayH = rackUpperShelfY - shelfThickness - rackLowerShelfY;
  const upperBayH = topCapY - shelfThickness - rackUpperShelfY;
  const innerDividerDepth = rackDepth - 0.008;
  const innerDividerZ = -1.40 + innerDividerDepth / 2;

  for (const dx of [-1.045, -0.525]) {
    const lowerDiv = new THREE.Mesh(
      new THREE.BoxGeometry(innerDividerThick, lowerBayH, innerDividerDepth),
      uprightMat,
    );
    lowerDiv.name = 'RackLowerDivider';
    lowerDiv.position.set(dx, rackLowerShelfY + lowerBayH / 2, innerDividerZ);
    lowerDiv.castShadow = true;
    lowerDiv.receiveShadow = true;

    const upperDiv = new THREE.Mesh(
      new THREE.BoxGeometry(innerDividerThick, upperBayH, innerDividerDepth),
      uprightMat,
    );
    upperDiv.name = 'RackUpperDivider';
    upperDiv.position.set(dx, rackUpperShelfY + upperBayH / 2, innerDividerZ);
    upperDiv.castShadow = true;
    upperDiv.receiveShadow = true;

    rackGroup.add(lowerDiv, upperDiv);
  }

  // 4. Crisp Recessed Under-Shelf LED Strips & Subtle Cubby Back-Wall Light Washes
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xf4ffff });
  const baySpans: [number, number][] = [
    [-1.425, -1.062],
    [-1.028, -0.542],
    [-0.508, 0.185],
  ];
  for (const [bx0, bx1] of baySpans) {
    const bw = bx1 - bx0;
    const bcx = (bx0 + bx1) * 0.5;
    for (const shelfY of [rackUpperShelfY, topCapY]) {
      const ledStrip = new THREE.Mesh(
        new THREE.PlaneGeometry(bw - 0.02, 0.020),
        ledMat,
      );
      ledStrip.name = 'RackShelfLedStrip';
      ledStrip.rotation.x = Math.PI / 2;
      ledStrip.position.set(bcx, shelfY - shelfThickness - 0.001, -1.24);
      rackGroup.add(ledStrip);
    }
  }
  const bottomLedStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(innerShelfWidth - 0.04, 0.022),
    ledMat,
  );
  bottomLedStrip.name = 'RackBottomLedStrip';
  bottomLedStrip.rotation.x = Math.PI / 2;
  bottomLedStrip.position.set(rackCenterX, rackLowerShelfY - shelfThickness - 0.001, -1.24);
  rackGroup.add(bottomLedStrip);

  // Subtle back-wall light washes inside each cubby + below lower shelf
  const cubbyGlowTex = createCubbyWarmBackGlowTexture();
  const cubbyGlowMat = new THREE.MeshBasicMaterial({
    map: cubbyGlowTex,
    transparent: true,
    depthWrite: false,
  });

  baySpans.forEach(([bx0, bx1], bayIdx) => {
    const bw = bx1 - bx0;
    const bcx = (bx0 + bx1) * 0.5;
    const upperGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(bw, upperBayH - 0.006),
      cubbyGlowMat,
    );
    upperGlow.name = `RackCubbyWash_Upper_${bayIdx}`;
    upperGlow.position.set(bcx, rackUpperShelfY + upperBayH / 2, -1.392);
    rackGroup.add(upperGlow);

    const lowerGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(bw, lowerBayH - 0.006),
      cubbyGlowMat,
    );
    lowerGlow.name = `RackCubbyWash_Lower_${bayIdx}`;
    lowerGlow.position.set(bcx, rackLowerShelfY + lowerBayH / 2, -1.392);
    rackGroup.add(lowerGlow);
  });

  const underRackWash = new THREE.Mesh(
    new THREE.PlaneGeometry(innerShelfWidth - 0.04, 0.30),
    cubbyGlowMat,
  );
  underRackWash.name = 'RackUnderShelfWash';
  underRackWash.position.set(
    rackCenterX,
    rackLowerShelfY - shelfThickness - 0.15,
    -1.393,
  );
  underRackWash.userData.excludeFromSSAO = true;
  rackGroup.add(underRackWash);

  // Night-Mode-Only warm golden LED strip & upward wall-wash along the top-back edge of the shelf
  const topLedStripMat = new THREE.MeshBasicMaterial({
    color: 0xffd584,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const topLedStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(innerShelfWidth - 0.04, 0.020),
    topLedStripMat,
  );
  topLedStrip.name = 'RackNightLedStrip';
  topLedStrip.rotation.x = -Math.PI / 2;
  topLedStrip.position.set(rackCenterX, topCapY + 0.002, -1.365);
  topLedStrip.visible = false;
  topLedStrip.userData.excludeFromSSAO = true;
  rackGroup.add(topLedStrip);

  const topRackUpWashMat = new THREE.MeshBasicMaterial({
    map: cubbyGlowTex,
    color: 0xffc466,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const topRackUpWash = new THREE.Mesh(
    new THREE.PlaneGeometry(innerShelfWidth + 0.06, 0.32),
    topRackUpWashMat,
  );
  topRackUpWash.name = 'RackNightUpWash';
  topRackUpWash.rotation.z = Math.PI; // flip vertical gradient so brightest edge hugs the top shelf lip
  topRackUpWash.position.set(rackCenterX, topCapY + 0.16, -1.393);
  topRackUpWash.visible = false;
  topRackUpWash.userData.excludeFromSSAO = true;
  rackGroup.add(topRackUpWash);

  const dayLedColor = new THREE.Color(0xf4ffff);
  const nightLedColor = new THREE.Color(0xffd27a);
  const dayWashColor = new THREE.Color(0xffffff);
  const nightWashColor = new THREE.Color(0xffbe5c);

  rackGroup.userData.setNightBlend = (blend: number) => {
    const clamped = THREE.MathUtils.clamp(blend, 0, 1);
    ledMat.color.lerpColors(dayLedColor, nightLedColor, clamped);
    cubbyGlowMat.color.lerpColors(dayWashColor, nightWashColor, clamped);
    cubbyGlowMat.opacity = THREE.MathUtils.lerp(1.0, 0.92, clamped);
    topLedStripMat.opacity = clamped * 0.95;
    topLedStrip.visible = clamped > 0.005;
    topRackUpWashMat.opacity = clamped * 0.78;
    topRackUpWash.visible = clamped > 0.005;
  };

  // ============================================================================
  // 6. TOP OF THE SHELF (Y = topCapY = 2.12):
  //    A) Stacked Cream Archival Storage Boxes (X = -1.18)
  //    B) Game Design Reference Books Row with Matte-Black Bookends (X = -0.98..-0.58)
  // ============================================================================
  const topBoxGroup = new THREE.Group();
  topBoxGroup.name = 'TopShelfArchivalBoxes';
  topBoxGroup.position.set(-1.18, topCapY, -1.21);
  topBoxGroup.rotation.y = 0;

  const creamBoxMat = new THREE.MeshStandardMaterial({
    color: 0xefede8,
    roughness: 0.56,
    metalness: 0.04,
  });
  const creamLidMat = new THREE.MeshStandardMaterial({
    color: 0xf7f6f2,
    roughness: 0.50,
    metalness: 0.04,
  });

  // Lower box (squared flush to shelf)
  const lowerArchBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.072, 0.19),
    creamBoxMat,
  );
  lowerArchBox.position.y = 0.036;
  lowerArchBox.castShadow = true;
  const lowerArchLid = new THREE.Mesh(
    new THREE.BoxGeometry(0.23, 0.016, 0.20),
    creamLidMat,
  );
  lowerArchLid.position.y = 0.080;
  const lowerClasp = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.016, 0.006),
    bracketMat,
  );
  lowerClasp.position.set(0, 0.066, 0.100);

  // Upper box (centered strictly above lower lid with zero yaw skew)
  const upperArchBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.064, 0.17),
    creamBoxMat,
  );
  upperArchBox.position.set(0, 0.120, 0);
  upperArchBox.castShadow = true;
  const upperArchLid = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.015, 0.18),
    creamLidMat,
  );
  upperArchLid.position.set(0, 0.1595, 0);
  const upperClasp = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 0.014, 0.006),
    bracketMat,
  );
  upperClasp.position.set(0, 0.146, 0.090);

  topBoxGroup.add(
    lowerArchBox,
    lowerArchLid,
    lowerClasp,
    upperArchBox,
    upperArchLid,
    upperClasp,
  );
  rackGroup.add(topBoxGroup);

  // B) GAME DESIGN BOOKS ON THE TOP OF THE SHELF (Y = topCapY = 2.10, X = 0.22..0.60)
  const pagePaperMat = new THREE.MeshStandardMaterial({
    color: 0xf4eee2,
    roughness: 0.76,
  });

  const topGameDesignBooksGroup = new THREE.Group();
  topGameDesignBooksGroup.name = 'TopShelfGameDesignBooks';
  rackGroup.add(topGameDesignBooksGroup);

  // Left matte-black L-bookend at X = -0.98
  const leftBookend = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.16, 0.17),
    bracketMat,
  );
  leftBookend.position.set(-0.98, topCapY + 0.08, -1.21);
  leftBookend.castShadow = true;
  topGameDesignBooksGroup.add(leftBookend);

  let topBookCursorX = -0.972;
  shelfBooks.forEach((b) => {
    const spineTex = createBookSpineTexture(
      b.title,
      b.spineColor,
      b.textColor,
      maxAnisotropy,
    );
    const coverMat = new THREE.MeshStandardMaterial({
      color: b.spineColor,
      roughness: 0.54,
      metalness: 0.05,
    });
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0xdcdcdc,
      map: spineTex,
      emissive: 0xffffff,
      emissiveMap: spineTex,
      emissiveIntensity: 0.10,
      roughness: 0.84,
      metalness: 0.0,
      envMapIntensity: 0.14,
    });

    const materials = [
      coverMat,
      coverMat,
      pagePaperMat,
      coverMat,
      spineMat,
      pagePaperMat,
    ];

    const bookMesh = new THREE.Mesh(
      new THREE.BoxGeometry(b.thickness, b.height, b.depth),
      materials,
    );

    const isTilted = b.orientation === 'tilted';
    const xPos = topBookCursorX + b.thickness / 2 + (isTilted ? 0.010 : 0);
    const yPos = topCapY + b.height / 2;
    bookMesh.position.set(xPos, yPos, -1.21);
    if (isTilted) {
      bookMesh.rotation.z = 0.11;
    }
    bookMesh.castShadow = true;
    bookMesh.receiveShadow = true;
    topGameDesignBooksGroup.add(bookMesh);

    topBookCursorX += b.thickness + (isTilted ? 0.018 : 0.003);
  });

  // Right matte-black L-bookend supporting the Game Design book row on top of the shelf
  const rightBookend = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.16, 0.17),
    bracketMat,
  );
  rightBookend.position.set(topBookCursorX + 0.008, topCapY + 0.08, -1.21);
  rightBookend.castShadow = true;
  topGameDesignBooksGroup.add(rightBookend);

  topGameDesignBooksGroup.traverse((child) => {
    child.userData.inspectPropId = 'shelf-books';
    child.userData.propTitle = 'Books';
    child.userData.propCategory = 'TOP SHELF · GAME DESIGN BOOKS';
    child.userData.propSubtitle =
      'The Art of Game Design, Rules of Play, Game Feel, Level Design, Theory of Fun & World Systems.';
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });

  // ============================================================================
  // 7A. UPPER-LEFT CUBBY (Y = rackUpperShelfY = 1.70, X in [-1.38, -1.04]):
  //     MANGA COLLECTION (Attack on Titan, One Piece, Naruto, One Punch Man,
  //     Demon Slayer, Solo Leveling, Jujutsu Kaisen, Chainsaw Man, Death Note)
  // ============================================================================
  const mangaGroup = new THREE.Group();
  mangaGroup.name = 'ShelfMangaLibrary';
  rackGroup.add(mangaGroup);

  let mangaCursorX = -1.422;
  shelfMangaCollection.forEach((m) => {
    if (mangaCursorX + m.thickness > -1.082) return;
    const spineTex = createMangaSpineTexture(
      m.title,
      m.volumeLabel ?? '01',
      m.spineColor,
      m.textColor,
      m.accentColor ?? '#45D6C6',
      maxAnisotropy,
    );
    const coverMat = new THREE.MeshStandardMaterial({
      color: m.spineColor,
      roughness: 0.52,
      metalness: 0.04,
    });
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0xdcdcdc,
      map: spineTex,
      emissive: 0xffffff,
      emissiveMap: spineTex,
      emissiveIntensity: 0.10,
      roughness: 0.84,
      metalness: 0.0,
      envMapIntensity: 0.14,
    });

    const mangaMesh = new THREE.Mesh(
      new THREE.BoxGeometry(m.thickness, m.height, m.depth),
      [coverMat, coverMat, pagePaperMat, coverMat, spineMat, pagePaperMat],
    );
    mangaMesh.position.set(
      mangaCursorX + m.thickness / 2,
      rackUpperShelfY + m.height / 2,
      -1.20,
    );
    mangaMesh.castShadow = true;
    mangaMesh.receiveShadow = true;
    mangaGroup.add(mangaMesh);
    mangaCursorX += m.thickness + 0.0028;
  });

  // Horizontal two-volume stack of manga resting neatly on the right side of the upper-left cubby
  const horizontalMangaSpecs = [
    {
      title: 'SOLO LEVELING',
      vol: '02',
      spineColor: '#131828',
      textColor: '#3CE8DB',
      accent: '#6E44FF',
    },
    {
      title: 'ONE PIECE',
      vol: '105',
      spineColor: '#E03C31',
      textColor: '#FFFDF7',
      accent: '#F7C948',
    },
  ];
  if (mangaCursorX + 0.115 <= -1.078) {
    let stackY = rackUpperShelfY;
    const stackCenterX = (mangaCursorX + -1.082) * 0.5;
    horizontalMangaSpecs.forEach((hm, idx) => {
      const hThick = 0.026;
      const hWidth = Math.min(0.125, -1.084 - mangaCursorX);
      const hDepth = 0.172;
      if (hWidth < 0.075) return;
      const spineTex = createMangaSpineTexture(
        hm.title,
        hm.vol,
        hm.spineColor,
        hm.textColor,
        hm.accent,
        maxAnisotropy,
      );
      const cMat = new THREE.MeshStandardMaterial({
        color: hm.spineColor,
        roughness: 0.52,
      });
      const sMat = new THREE.MeshStandardMaterial({
        color: 0xdcdcdc,
        map: spineTex,
        emissive: 0xffffff,
        emissiveMap: spineTex,
        emissiveIntensity: 0.10,
        roughness: 0.84,
        metalness: 0.0,
        envMapIntensity: 0.14,
      });
      const hMesh = new THREE.Mesh(
        new THREE.BoxGeometry(hWidth, hThick, hDepth),
        [pagePaperMat, pagePaperMat, cMat, cMat, sMat, pagePaperMat],
      );
      hMesh.position.set(stackCenterX, stackY + hThick / 2, -1.20);
      hMesh.rotation.y = (idx % 2 === 0 ? 1 : -1) * 0.03;
      hMesh.castShadow = true;
      mangaGroup.add(hMesh);
      stackY += hThick;
    });
  }

  mangaGroup.traverse((child) => {
    child.userData.inspectPropId = 'shelf-manga';
    child.userData.propTitle = 'Manga';
    child.userData.propCategory = 'UPPER-LEFT CUBBY · MANGA LIBRARY';
    child.userData.propSubtitle =
      'Attack on Titan, One Piece, Naruto, One Punch Man, Demon Slayer, Solo Leveling, Jujutsu Kaisen & Chainsaw Man.';
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });

  // ============================================================================
  // 7B. LOWER-LEFT CUBBY (Y = rackLowerShelfY = 1.28, X in [-1.38, -1.04]):
  //     GAME COLLECTION CASES (Gris, Rainbow Six Siege, Celeste, Hades,
  //     Hollow Knight, Need for Speed, Call of Duty, The Crew, Assassin's Creed)
  // ============================================================================
  const gameCdGroup = new THREE.Group();
  gameCdGroup.name = 'ShelfGameCdCollection';
  rackGroup.add(gameCdGroup);

  let cdCursorX = -1.422;
  shelfGameCdCollection.forEach((g) => {
    const spineTex = createGameCaseSpineTexture(
      g.title,
      g.platformTag,
      g.spineColor,
      g.accentColor,
      g.textColor,
      maxAnisotropy,
    );
    const coverTex = createGameCaseCoverTexture(
      g.title,
      g.spineColor,
      g.accentColor,
      g.platformTag,
      maxAnisotropy,
    );
    const casePlasticMat = new THREE.MeshStandardMaterial({
      color: g.spineColor,
      roughness: 0.44,
      metalness: 0.06,
      envMapIntensity: 0.32,
    });
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0xdcdcdc,
      map: spineTex,
      emissive: 0xffffff,
      emissiveMap: spineTex,
      emissiveIntensity: 0.10,
      roughness: 0.74,
      metalness: 0.0,
      envMapIntensity: 0.16,
    });
    const coverMat = new THREE.MeshStandardMaterial({
      color: 0xdcdcdc,
      map: coverTex,
      emissive: 0xffffff,
      emissiveMap: coverTex,
      emissiveIntensity: 0.10,
      roughness: 0.74,
      metalness: 0.0,
      envMapIntensity: 0.16,
    });

    const caseMesh = new THREE.Mesh(
      new THREE.BoxGeometry(g.thickness, g.height, g.depth),
      [
        coverMat,
        casePlasticMat,
        casePlasticMat,
        casePlasticMat,
        spineMat,
        casePlasticMat,
      ],
    );
    caseMesh.position.set(
      cdCursorX + g.thickness / 2,
      rackLowerShelfY + g.height / 2,
      -1.20,
    );
    caseMesh.castShadow = true;
    caseMesh.receiveShadow = true;
    gameCdGroup.add(caseMesh);
    cdCursorX += g.thickness + 0.003;
  });

  // Matte-black L-bookend supporting the upright game cases row
  const gameBookend = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.15, 0.142),
    bracketMat,
  );
  gameBookend.position.set(cdCursorX + 0.006, rackLowerShelfY + 0.075, -1.20);
  gameBookend.castShadow = true;
  gameCdGroup.add(gameBookend);

  gameCdGroup.traverse((child) => {
    child.userData.inspectPropId = 'shelf-game-cds';
    child.userData.propTitle = 'Games';
    child.userData.propCategory = 'LOWER-LEFT CUBBY · GAME COLLECTION';
    child.userData.propSubtitle =
      "Gris, Rainbow Six Siege, Celeste, Hades, Hollow Knight, Need for Speed, Call of Duty, The Crew & Assassin's Creed.";
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });

  // ============================================================================
  // 8. PART 10 — THREE FRAMED ACADEMIC CERTIFICATES (Upper-Right Shelf: X = 0.70..1.42)
  // ============================================================================
  const certOrder = [
    educationEntries.find((e) => e.id === 'diploma-multimedia')!,
    educationEntries.find((e) => e.id === 'bfa-painting')!,
    educationEntries.find((e) => e.id === 'm-des-game-design')!,
  ];

  const certSpecs: {
    x: number;
    z: number;
    w: number;
    h: number;
    rotY: number;
  }[] = [
    { x: -0.389, z: -1.23, w: 0.204, h: 0.172, rotY: 0 },
    { x: -0.161, z: -1.23, w: 0.204, h: 0.172, rotY: 0 },
    { x: 0.067, z: -1.23, w: 0.204, h: 0.172, rotY: 0 },
  ];

  certOrder.forEach((entry, idx) => {
    const spec = certSpecs[idx];
    const certGroup = new THREE.Group();
    certGroup.name = `AcademicCertificate_${entry.id}`;
    certGroup.position.set(spec.x, rackUpperShelfY, spec.z);
    certGroup.rotation.y = spec.rotY;

    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.x = -0.14;

    // Single crisp walnut gallery frame (no redundant nested double-box frame)
    const frameDepth = 0.014;
    const outerFrame = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w, spec.h, frameDepth),
      walnutFrameMat,
    );
    outerFrame.position.set(0, spec.h / 2, 0);
    outerFrame.castShadow = true;
    outerFrame.receiveShadow = false;
    tiltGroup.add(outerFrame);

    const certTex = createAcademicCertificateTexture(entry, maxAnisotropy);
    const certPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.w - 0.022, spec.h - 0.022),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        map: certTex,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    certPlane.position.set(0, spec.h / 2, frameDepth / 2 + 0.0018);
    certPlane.castShadow = false;
    certPlane.receiveShadow = false;
    tiltGroup.add(certPlane);

    const sealDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.0024, 16),
      labelPlateMat,
    );
    sealDisk.rotation.x = Math.PI / 2;
    sealDisk.position.set(
      spec.w * 0.26,
      spec.h * 0.22,
      frameDepth / 2 + 0.0036,
    );
    sealDisk.castShadow = false;
    sealDisk.receiveShadow = false;
    tiltGroup.add(sealDisk);

    certGroup.add(tiltGroup);

    const supportStrut = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, spec.h * 0.62, 0.010),
      walnutFrameMat,
    );
    supportStrut.position.set(0, spec.h * 0.30, -0.028);
    supportStrut.rotation.x = 0.28;
    certGroup.add(supportStrut);

    certGroup.traverse((child) => {
      child.userData.inspectPropId = `cert-${entry.id}`;
      child.userData.propTitle = entry.qualification;
      child.userData.propCategory = entry.institution;
      child.userData.propSubtitle = `${entry.startDate}–${entry.endDate}${entry.distinction ? ` · ${entry.distinction}` : ''}${entry.result ? ` (${entry.result})` : ''}`;
      if ((child as THREE.Mesh).isMesh) {
        child.layers.enable(1);
      }
    });
    rackGroup.add(certGroup);
  });

  // ============================================================================
  // 9. PART 11 — CERTIFICATION AND AWARD DISPLAY (Unity, Google, Epic Games, Adobe)
  //    Symmetrically spaced across Bay 3 with uniform margins & squared alignment
  // ============================================================================
  const plaquePositions: {
    x: number;
    y: number;
    z: number;
    rotY: number;
  }[] = [
    { x: -0.413, y: rackUpperShelfY, z: -1.11, rotY: 0 },
    { x: -0.245, y: rackUpperShelfY, z: -1.11, rotY: 0 },
    { x: -0.077, y: rackUpperShelfY, z: -1.11, rotY: 0 },
    { x: 0.091, y: rackUpperShelfY, z: -1.11, rotY: 0 },
  ];

  certificationEntries.forEach((cert, idx) => {
    const pos = plaquePositions[idx];
    if (!pos) return;

    const plaqueGroup = new THREE.Group();
    plaqueGroup.name = `CertificationPlaque_${cert.id}`;
    plaqueGroup.position.set(pos.x, pos.y, pos.z);
    plaqueGroup.rotation.y = pos.rotY;

    const pW = 0.12;
    const pH = 0.082;

    const standBase = new THREE.Mesh(
      new THREE.BoxGeometry(pW + 0.01, 0.009, 0.03),
      walnutFrameMat,
    );
    standBase.position.set(0, 0.0045, 0);
    plaqueGroup.add(standBase);

    const plaqueBody = new THREE.Group();
    plaqueBody.position.set(0, 0.008, 0);
    plaqueBody.rotation.x = -0.18;

    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(pW, pH, 0.009),
      bracketMat,
    );
    backing.position.set(0, pH / 2, 0);
    backing.castShadow = true;
    backing.receiveShadow = false;

    const plaqueTex = createBrandPlaqueTexture(cert, maxAnisotropy);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(pW - 0.008, pH - 0.008),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        map: plaqueTex,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    face.position.set(0, pH / 2, 0.0068);
    face.castShadow = false;
    face.receiveShadow = false;

    plaqueBody.add(backing, face);
    plaqueGroup.add(plaqueBody);

    plaqueGroup.traverse((child) => {
      child.userData.inspectPropId = `plaque-${cert.id}`;
      child.userData.propTitle = cert.title;
      child.userData.propCategory = `${cert.brand} · ${cert.issuer}`;
      child.userData.propSubtitle = cert.sculpturalSummary;
      if ((child as THREE.Mesh).isMesh) {
        child.layers.enable(1);
      }
    });
    rackGroup.add(plaqueGroup);
  });

  // 3D-Printed Architectural Maquettes tucked cleanly beside the 3D Printer in Bay 3 (clear of inner divider at -0.512)
  const maquetteGroup = new THREE.Group();
  maquetteGroup.name = 'ShelfPrintedMaquettes';
  maquetteGroup.position.set(-0.465, rackLowerShelfY, -1.12);
  const plaIvoryMat = new THREE.MeshStandardMaterial({
    color: 0xf2ebdd,
    roughness: 0.70,
    metalness: 0.0,
    envMapIntensity: 0.24,
  });
  const plaSageMat = new THREE.MeshStandardMaterial({
    color: 0x89917a,
    roughness: 0.70,
    metalness: 0.0,
    envMapIntensity: 0.24,
  });
  const maqPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.012, 0.06),
    walnutFrameMat,
  );
  maqPlinth.position.y = 0.006;
  const maqArch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.016, 0.09, 12),
    plaIvoryMat,
  );
  maqArch.position.set(-0.012, 0.052, 0);
  maqArch.castShadow = true;
  const maqPoly = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.016, 0),
    plaSageMat,
  );
  maqPoly.position.set(0.014, 0.024, 0.008);
  maqPoly.castShadow = true;
  maquetteGroup.add(maqPlinth, maqArch, maqPoly);
  rackGroup.add(maquetteGroup);

  // ============================================================================
  // 10. TOP-RIGHT POTTED TRAILING POTHOS VINE PLANT (Pot grounded on shelf at Z = -1.14, vines drape in front of Z = -1.06)
  // ============================================================================
  const rightVineGroup = new THREE.Group();
  rightVineGroup.name = 'RightShelfTrailingVinePlant';
  rightVineGroup.position.set(0.11, topCapY, -1.14);

  const potMat = new THREE.MeshStandardMaterial({
    color: 0x222526,
    roughness: 0.56,
  });
  const topPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.038, 0.088, 18),
    potMat,
  );
  topPot.position.y = 0.044;
  topPot.castShadow = true;
  topPot.receiveShadow = true;

  const topPotRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.047, 0.0042, 8, 20),
    potMat,
  );
  topPotRim.rotation.x = Math.PI / 2;
  topPotRim.position.y = 0.088;

  const topPotSoil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.043, 0.042, 0.006, 14),
    new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.85 }),
  );
  topPotSoil.position.y = 0.090;
  rightVineGroup.add(topPot, topPotRim, topPotSoil);

  const vineLeafShape = new THREE.Shape();
  vineLeafShape.moveTo(0, 0);
  vineLeafShape.bezierCurveTo(0.020, 0.010, 0.032, -0.008, 0.024, -0.038);
  vineLeafShape.bezierCurveTo(0.014, -0.058, 0.004, -0.072, 0, -0.082);
  vineLeafShape.bezierCurveTo(-0.004, -0.072, -0.014, -0.058, -0.024, -0.038);
  vineLeafShape.bezierCurveTo(-0.032, -0.008, -0.020, 0.010, 0, 0);
  const vineLeafGeo = new THREE.ExtrudeGeometry(vineLeafShape, {
    depth: 0.002,
    bevelEnabled: false,
    curveSegments: 8,
  });
  // Sculpt natural 3D arch & slight cup into each trailing leaf
  const vPos = vineLeafGeo.attributes.position;
  for (let idx = 0; idx < vPos.count; idx++) {
    const vx = vPos.getX(idx);
    const vy = vPos.getY(idx);
    const vz = vPos.getZ(idx);
    const normLen = Math.min(1, Math.abs(vy) / 0.082);
    const arch = Math.sin(normLen * Math.PI) * 0.008 - normLen * normLen * 0.011;
    const cup = (vx * vx) * 2.2;
    vPos.setZ(idx, vz + arch + cup);
  }
  vineLeafGeo.computeVertexNormals();
  vineLeafGeo.rotateX(Math.PI / 2);

  const leafPalette = [0x6ea838, 0x84bd42, 0x98cc52, 0x568d2a];
  const leafMaterials = leafPalette.map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.66,
        metalness: 0.0,
        envMapIntensity: 0.24,
      }),
  );

  const vineStemMat = new THREE.MeshStandardMaterial({
    color: 0x3f6828,
    roughness: 0.58,
  });

  // Lush radial crown leaves emerging above the pot rim
  for (let c = 0; c < 11; c++) {
    const ang = (c * Math.PI * 2) / 11 + (c % 2) * 0.16;
    const reach = 0.026 + (c % 3) * 0.008;
    const crownH = 0.110 + (c % 3) * 0.014;
    const crownLeaf = new THREE.Mesh(
      vineLeafGeo,
      leafMaterials[c % leafMaterials.length],
    );
    crownLeaf.position.set(
      Math.cos(ang) * reach,
      crownH,
      Math.sin(ang) * reach,
    );
    crownLeaf.rotation.set(
      0.24 + (c % 3) * 0.12,
      -ang - Math.PI / 2,
      ((c % 2) - 0.5) * 0.16,
    );
    crownLeaf.scale.setScalar(0.78 + (c % 3) * 0.07);
    crownLeaf.castShadow = true;
    rightVineGroup.add(crownLeaf);
  }

  // 3 organic sinuous vine strands arching from pot (Z = -1.14) over the shelf front edge (Z = -1.06, local z = +0.08)
  const strands = [
    { xOff: -0.034, zFront: 0.104, len: 0.22, count: 7, sway: -0.014, phase: 0.4 },
    { xOff: 0.006, zFront: 0.110, len: 0.27, count: 9, sway: 0.016, phase: 1.9 },
    { xOff: 0.038, zFront: 0.102, len: 0.19, count: 6, sway: -0.012, phase: 3.3 },
  ];
  strands.forEach((st, sIdx) => {
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(st.xOff * 0.55, 0.092, 0.038),
      new THREE.Vector3(st.xOff, 0.042, st.zFront),
      new THREE.Vector3(
        st.xOff + st.sway,
        0.01 - st.len * 0.38,
        st.zFront + 0.012,
      ),
      new THREE.Vector3(
        st.xOff - st.sway * 0.65,
        0.01 - st.len * 0.74,
        st.zFront + 0.008,
      ),
      new THREE.Vector3(
        st.xOff + st.sway * 0.35,
        0.01 - st.len,
        st.zFront + 0.010,
      ),
    ]);
    const stemTube = new THREE.Mesh(
      new THREE.TubeGeometry(stemCurve, 18, 0.0024, 6, false),
      vineStemMat,
    );
    stemTube.castShadow = true;
    rightVineGroup.add(stemTube);

    for (let i = 0; i < st.count; i++) {
      const t = (i + 0.35) / st.count;
      const pt = stemCurve.getPoint(t);
      const spiralAng = i * 2.25 + st.phase;
      const petioleX = Math.cos(spiralAng) * 0.015;
      const petioleZ = Math.max(0.008, Math.sin(spiralAng) * 0.010 + 0.010);

      const leaf = new THREE.Mesh(
        vineLeafGeo,
        leafMaterials[(i + sIdx) % leafMaterials.length],
      );
      leaf.position.set(
        pt.x + petioleX,
        pt.y,
        Math.max(pt.z + petioleZ, 0.102),
      );
      leaf.rotation.set(
        0.38 + Math.sin(i * 1.5 + sIdx) * 0.22,
        Math.cos(spiralAng) * 0.72 + (sIdx - 1) * 0.15,
        Math.sin(spiralAng) * 0.34,
      );
      const scale = Math.max(0.44, 0.78 - t * 0.26 + (i % 2) * 0.05);
      leaf.scale.setScalar(scale);
      leaf.castShadow = true;
      rightVineGroup.add(leaf);
    }
  });

  rackGroup.add(rightVineGroup);

  return rackGroup;
}
