export type GalleryCollectionId =
  | 'painting'
  | 'digital-painting'
  | 'photography';

export type AspectPreset = '3:4' | '4:3' | '1:1' | '16:9';

export interface VisualArtPlateItem {
  id: number;
  galleryId: GalleryCollectionId;
  catalogNumber: string;
  title: string;
  discipline: string;
  medium: string;
  year: string;
  imageUrl: string;
  aspectRatio: AspectPreset;
  widthAt1080p: number;
  heightAt1080p: 1080;
  mirrorX: boolean;
  cssFilter: string;
}

export interface GalleryCollectionMeta {
  id: GalleryCollectionId;
  title: string;
  shortLabel: string;
  sourceObject: string;
  kicker: string;
  subtitle: string;
  accentHex: string;
  disciplines: string[];
  items: VisualArtPlateItem[];
}

interface MasterPlateSeed {
  url: string;
  aspect: AspectPreset;
  widthAt1080p: number;
  discipline: string;
  medium: string;
  titlePrefix: string;
}

/**
 * Master plates adapted from https://github.com/Deeneyyy/SamplePhotoPreviewPage.git
 * and served locally from /assets/gallery/.
 * When custom painting, digital painting, or photography files are added to /public/assets/gallery/,
 * replace or append entries in MASTER_PLATES_BY_GALLERY below.
 */
export const MASTER_PLATES_BY_GALLERY: Record<
  GalleryCollectionId,
  MasterPlateSeed[]
> = {
  painting: [
    {
      url: '/assets/gallery/cinematic_coastal_fog_horizon_1794919026310.jpg',
      aspect: '16:9',
      widthAt1080p: 1920,
      discipline: 'Plein Air & Atmospheric Landscapes',
      medium: 'Acrylic & Oil Glaze on Stretched Linen',
      titlePrefix: 'Coastal Mist & Horizon Study',
    },
    {
      url: '/assets/gallery/still_life_travertine_vessels_1794919024643.jpg',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Tonal Form',
      medium: 'Heavy-Body Acrylic on Primed Cotton',
      titlePrefix: 'Travertine Vessels & Warm Shadow',
    },
    {
      url: '/assets/gallery/portrait_sculptural_light_1794919026383.jpg',
      aspect: '3:4',
      widthAt1080p: 810,
      discipline: 'Figurative & Chiaroscuro',
      medium: 'Oil on Fine-Weave Linen Canvas',
      titlePrefix: 'Chiaroscuro Portrait Study',
    },
    {
      url: '/assets/gallery/editorial_architecture_monolith_1794919021525.jpg',
      aspect: '3:4',
      widthAt1080p: 810,
      discipline: 'Architectural Geometry',
      medium: 'Gouache & Acrylic on Cold-Press Board',
      titlePrefix: 'Monolith & Sunlit Facade',
    },
    {
      url: '/assets/gallery/editorial_fashion_silhouette_1794919023840.jpg',
      aspect: '4:3',
      widthAt1080p: 1440,
      discipline: 'Gesture & Silhouette',
      medium: 'Charcoal & Warm Ochre Wash on Canvas',
      titlePrefix: 'Sculptural Silhouette Key',
    },
  ],
  'digital-painting': [
    {
      url: '/assets/gallery/cinematic_coastal_fog_horizon_1794919026310.jpg',
      aspect: '16:9',
      widthAt1080p: 1920,
      discipline: 'Environment Concept Keyframes',
      medium: 'Procreate on iPad Pro · Custom Impasto Brushes',
      titlePrefix: 'Worldbuilding Horizon Keyframe',
    },
    {
      url: '/assets/gallery/editorial_fashion_silhouette_1794919023840.jpg',
      aspect: '4:3',
      widthAt1080p: 1440,
      discipline: 'Character & Silhouette Design',
      medium: 'Procreate & Photoshop · Value Blockout',
      titlePrefix: 'Character Silhouette & Costume Study',
    },
    {
      url: '/assets/gallery/editorial_architecture_monolith_1794919021525.jpg',
      aspect: '3:4',
      widthAt1080p: 810,
      discipline: 'Level Mood & Lighting Keys',
      medium: 'Digital Painting · Three-Value Colour Script',
      titlePrefix: 'Brutalist Level Lighting Key',
    },
    {
      url: '/assets/gallery/portrait_sculptural_light_1794919026383.jpg',
      aspect: '3:4',
      widthAt1080p: 810,
      discipline: 'Digital Portraiture & Rim Light',
      medium: 'Procreate Apple Pencil Study · Subsurface Glow',
      titlePrefix: 'Sculptural Rim-Light Portrait',
    },
    {
      url: '/assets/gallery/still_life_travertine_vessels_1794919024643.jpg',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Material & Shader Studies',
      medium: 'Digital Gouache & Specular Response Study',
      titlePrefix: 'PBR Surface & Ambient Occlusion Study',
    },
  ],
  photography: [
    {
      url: '/assets/gallery/editorial_architecture_monolith_1794919021525.jpg',
      aspect: '3:4',
      widthAt1080p: 810,
      discipline: 'Architecture',
      medium: '35mm Prime · f/2.8 · ISO 100 · Natural Hard Light',
      titlePrefix: 'Architecture: Monolith Frame',
    },
    {
      url: '/assets/gallery/editorial_fashion_silhouette_1794919023840.jpg',
      aspect: '4:3',
      widthAt1080p: 1440,
      discipline: 'Editorial & Fashion',
      medium: '50mm Prime · f/1.8 · Studio Rim Illumination',
      titlePrefix: 'Editorial: Silhouette & Negative Space',
    },
    {
      url: '/assets/gallery/still_life_travertine_vessels_1794919024643.jpg',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Form',
      medium: '85mm Prime · f/4.0 · Diffused Side Window Light',
      titlePrefix: 'Still Life: Travertine & Shadow Falloff',
    },
    {
      url: '/assets/gallery/cinematic_coastal_fog_horizon_1794919026310.jpg',
      aspect: '16:9',
      widthAt1080p: 1920,
      discipline: 'Landscapes & Fog',
      medium: '24mm Wide Prime · f/5.6 · Dawn Blue Hour',
      titlePrefix: 'Landscape: Coastal Fog & Horizon',
    },
    {
      url: '/assets/gallery/portrait_sculptural_light_1794919026383.jpg',
      aspect: '3:4',
      widthAt1080p: 810,
      discipline: 'Portraiture',
      medium: '85mm Prime · f/1.4 · Silver Gelatin Chiaroscuro',
      titlePrefix: 'Portraiture: Sculptural Key Light',
    },
  ],
};

const GALLERY_FILTERS: Record<GalleryCollectionId, string[]> = {
  painting: [
    'saturate(1.12) contrast(1.05) sepia(0.08)',
    'contrast(1.08) saturate(1.18) brightness(1.02)',
    'sepia(0.18) saturate(1.15) contrast(1.06)',
    'contrast(1.04) saturate(0.95) brightness(1.03)',
    'hue-rotate(-8deg) saturate(1.14) contrast(1.06)',
    'sepia(0.12) contrast(1.10) saturate(1.08)',
  ],
  'digital-painting': [
    'contrast(1.10) saturate(1.22)',
    'hue-rotate(12deg) saturate(1.18) contrast(1.08)',
    'contrast(1.14) saturate(1.08) brightness(1.02)',
    'hue-rotate(-14deg) saturate(1.20) contrast(1.06)',
    'grayscale(0.25) contrast(1.16) saturate(1.15)',
    'contrast(1.08) saturate(1.26) brightness(0.98)',
  ],
  photography: [
    'none',
    'grayscale(1) contrast(1.12)',
    'contrast(1.04) saturate(0.92)',
    'grayscale(0.85) sepia(0.15) contrast(1.06)',
    'contrast(0.97) saturate(0.85) brightness(1.03)',
    'grayscale(1) contrast(1.22) brightness(0.98)',
    'grayscale(0.9) hue-rotate(190deg) saturate(0.28) contrast(1.08)',
    'contrast(1.08) saturate(1.06)',
  ],
};

function buildCatalogForGallery(
  galleryId: GalleryCollectionId,
  variantCount = 6,
): VisualArtPlateItem[] {
  const seeds = MASTER_PLATES_BY_GALLERY[galleryId];
  const filters = GALLERY_FILTERS[galleryId];
  const items: VisualArtPlateItem[] = [];
  let idCounter = 1;

  for (let variantIdx = 0; variantIdx < variantCount; variantIdx++) {
    for (let seedIdx = 0; seedIdx < seeds.length; seedIdx++) {
      const seed = seeds[seedIdx];
      const catalogNumber = String(idCounter).padStart(3, '0');
      const cssFilter =
        filters[(variantIdx + seedIdx * 2) % filters.length];
      const mirrorX = variantIdx % 4 === 2;
      const year = String(2025 - ((variantIdx + seedIdx) % 4));

      items.push({
        id: idCounter,
        galleryId,
        catalogNumber,
        title: `${seed.titlePrefix} · Plate ${catalogNumber}`,
        discipline: seed.discipline,
        medium: seed.medium,
        year,
        imageUrl: seed.url,
        aspectRatio: seed.aspect,
        widthAt1080p: seed.widthAt1080p,
        heightAt1080p: 1080,
        mirrorX,
        cssFilter,
      });
      idCounter++;
    }
  }

  return items;
}

export const GALLERY_COLLECTIONS: Record<
  GalleryCollectionId,
  GalleryCollectionMeta
> = {
  painting: {
    id: 'painting',
    title: 'Painting Gallery',
    shortLabel: 'PAINTING GALLERY',
    sourceObject: 'Canvas on Easel · Left Corner Table',
    kicker: 'FINE ARTS ARCHIVE · STRETCHED CANVAS & LINEN ROLLS',
    subtitle:
      'Traditional acrylic, oil, and gouache studies exploring three-value tonal structure, colour temperature, and brushwork.',
    accentHex: '#C86D51',
    disciplines: MASTER_PLATES_BY_GALLERY.painting.map((s) => s.discipline),
    items: buildCatalogForGallery('painting', 6),
  },
  'digital-painting': {
    id: 'digital-painting',
    title: 'Digital Painting Gallery',
    shortLabel: 'DIGITAL PAINTING',
    sourceObject: 'iPad Pro on Stand · Digital Painting Folio',
    kicker: 'DIGITAL PAINTING FOLIO · IPAD PRO & APPLE PENCIL',
    subtitle:
      'Environment concepts, character design, still-life studies, and lighting exercises painted in Photoshop and Procreate.',
    accentHex: '#0C636A',
    disciplines: MASTER_PLATES_BY_GALLERY['digital-painting'].map(
      (s) => s.discipline,
    ),
    items: buildCatalogForGallery('digital-painting', 6),
  },
  photography: {
    id: 'photography',
    title: 'Photography Gallery',
    shortLabel: 'PHOTOGRAPHY GALLERY',
    sourceObject: 'Mirrorless Camera · Studio Shelf',
    kicker: 'PHOTOGRAPHY & COLOR GRADING · DSLR, MOBILE & LIGHTROOM',
    subtitle:
      'Everyday moments, textures, and compositions captured on DSLR and mobile, then color-graded in Adobe Lightroom to shape the mood.',
    accentHex: '#6E4F37',
    disciplines: MASTER_PLATES_BY_GALLERY.photography.map((s) => s.discipline),
    items: buildCatalogForGallery('photography', 6),
  },
};

export const GALLERY_COLLECTION_LIST: GalleryCollectionMeta[] = [
  GALLERY_COLLECTIONS.painting,
  GALLERY_COLLECTIONS['digital-painting'],
  GALLERY_COLLECTIONS.photography,
];

/**
 * Maps a 3D studio prop or station ID directly to its corresponding Visual Arts Gallery collection.
 * - Canvas / Easel / Palette / Brushes / Rolled Canvas -> 'painting' (Painting Gallery)
 * - iPad Pro on Stand / Apple Pencil -> 'digital-painting' (Digital Painting Gallery)
 * - Mirrorless Camera / Photography Station -> 'photography' (Photography Gallery)
 */
export function resolveGalleryIdForTarget(
  targetId: string | null | undefined,
): GalleryCollectionId | null {
  if (!targetId) return null;
  if (
    targetId === 'painting' ||
    targetId === 'painting-easel' ||
    targetId === 'painting-palette' ||
    targetId === 'painting-brushes' ||
    targetId === 'rolled-canvas'
  ) {
    return 'painting';
  }
  if (
    targetId === 'digitalpainting' ||
    targetId === 'digital-painting' ||
    targetId === 'ipad' ||
    targetId === 'apple-pencil'
  ) {
    return 'digital-painting';
  }
  if (targetId === 'photography') {
    return 'photography';
  }
  return null;
}
