export type GalleryCollectionId =
  | 'painting'
  | 'digital-painting'
  | 'photography';

export type AspectPreset =
  | '3:4'
  | '4:3'
  | '1:1'
  | '16:9'
  | '2:3'
  | '5:8'
  | '6:5'
  | '5:7';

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
      url: '/assets/gallery/digital-painting/dark-prince.webp',
      aspect: '4:3',
      widthAt1080p: 1398,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Dark Prince',
    },
    {
      url: '/assets/gallery/digital-painting/still-life-copper-jug.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Still Life · Copper Jug',
    },
    {
      url: '/assets/gallery/digital-painting/c117732b-cafd-4dd4-b037-873e8c314bc6-2.webp',
      aspect: '3:4',
      widthAt1080p: 810,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate on iPad Pro',
      titlePrefix: 'Burger Still Life Study',
    },
    {
      url: '/assets/gallery/digital-painting/camper.webp',
      aspect: '4:3',
      widthAt1080p: 1398,
      discipline: 'Environment & Atmosphere',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Camper',
    },
    {
      url: '/assets/gallery/digital-painting/untitled-1.webp',
      aspect: '5:7',
      widthAt1080p: 764,
      discipline: 'Digital Portraiture & Gesture',
      medium: 'Digital Painting · Color & Value Study',
      titlePrefix: 'Green Saree Portrait Study',
    },
    {
      url: '/assets/gallery/digital-painting/houses.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Environment & Atmosphere',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Houses',
    },
    {
      url: '/assets/gallery/digital-painting/grrunt.webp',
      aspect: '4:3',
      widthAt1080p: 1398,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Grrunt',
    },
    {
      url: '/assets/gallery/digital-painting/half-way-flower.webp',
      aspect: '2:3',
      widthAt1080p: 720,
      discipline: 'Still Life & Botanical Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Half Way Flower',
    },
    {
      url: '/assets/gallery/digital-painting/anirudh-01.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Digital Portraiture & Gesture',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Anirudh Portrait Study',
    },
    {
      url: '/assets/gallery/digital-painting/bullseye.webp',
      aspect: '4:3',
      widthAt1080p: 1398,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Bullseye',
    },
    {
      url: '/assets/gallery/digital-painting/bugsy.webp',
      aspect: '5:8',
      widthAt1080p: 675,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Bugsy',
    },
    {
      url: '/assets/gallery/digital-painting/prac-house-digi-out.webp',
      aspect: '1:1',
      widthAt1080p: 1084,
      discipline: 'Environment & Atmosphere',
      medium: 'Digital Painting · Lighting & Color Study',
      titlePrefix: 'House Exterior Study',
    },
    {
      url: '/assets/gallery/digital-painting/book-rodents1.webp',
      aspect: '4:3',
      widthAt1080p: 1398,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Book Rodents',
    },
    {
      url: '/assets/gallery/digital-painting/logan-poster-vector.webp',
      aspect: '5:7',
      widthAt1080p: 764,
      discipline: 'Poster & Graphic Illustration',
      medium: 'Vector & Digital Illustration',
      titlePrefix: 'Logan Vector Poster',
    },
    {
      url: '/assets/gallery/digital-painting/carnival.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Environment & Atmosphere',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Carnival',
    },
    {
      url: '/assets/gallery/digital-painting/dog-skul-side.webp',
      aspect: '6:5',
      widthAt1080p: 1278,
      discipline: 'Anatomy & Form Studies',
      medium: 'Digital Painting · Value & Form Study',
      titlePrefix: 'Canine Skull Side Study',
    },
    {
      url: '/assets/gallery/digital-painting/untitled-11.webp',
      aspect: '5:7',
      widthAt1080p: 764,
      discipline: 'Digital Portraiture & Gesture',
      medium: 'Digital Painting · Color & Value Study',
      titlePrefix: 'Flat Cap Profile Study',
    },
    {
      url: '/assets/gallery/digital-painting/black-and-white-egg-still-life.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Monochrome Value Study',
      titlePrefix: 'Black & White Egg Still Life',
    },
    {
      url: '/assets/gallery/digital-painting/hairdo-1.webp',
      aspect: '4:3',
      widthAt1080p: 1398,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Hairdo',
    },
    {
      url: '/assets/gallery/digital-painting/cloth-and-green-apple.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Drapery & Light Study',
      titlePrefix: 'Cloth & Green Apple',
    },
    {
      url: '/assets/gallery/digital-painting/money-recovered.webp',
      aspect: '4:3',
      widthAt1080p: 1398,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Money',
    },
    {
      url: '/assets/gallery/digital-painting/peach-and-grapes.webp',
      aspect: '1:1',
      widthAt1080p: 1081,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Color & Texture Study',
      titlePrefix: 'Peach & Grapes',
    },
    {
      url: '/assets/gallery/digital-painting/waffers.webp',
      aspect: '4:3',
      widthAt1080p: 1398,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Wafers',
    },
    {
      url: '/assets/gallery/digital-painting/apple.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Apple',
    },
    {
      url: '/assets/gallery/digital-painting/battle.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Battle',
    },
    {
      url: '/assets/gallery/digital-painting/bread.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Bread',
    },
    {
      url: '/assets/gallery/digital-painting/capcicum.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Capsicum',
    },
    {
      url: '/assets/gallery/digital-painting/capcicums.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Capsicums',
    },
    {
      url: '/assets/gallery/digital-painting/cloud.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Environment & Atmosphere',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Cloud',
    },
    {
      url: '/assets/gallery/digital-painting/cocunut.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Coconut',
    },
    {
      url: '/assets/gallery/digital-painting/cow.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Cow',
    },
    {
      url: '/assets/gallery/digital-painting/crow-knife.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Crow & Knife',
    },
    {
      url: '/assets/gallery/digital-painting/cup-and-saucer.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Cup & Saucer',
    },
    {
      url: '/assets/gallery/digital-painting/cup-knife.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Cup & Knife',
    },
    {
      url: '/assets/gallery/digital-painting/dip.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Dip',
    },
    {
      url: '/assets/gallery/digital-painting/divine.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Divine',
    },
    {
      url: '/assets/gallery/digital-painting/drink.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Drink',
    },
    {
      url: '/assets/gallery/digital-painting/dummy.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Dummy',
    },
    {
      url: '/assets/gallery/digital-painting/elixr.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Elixir',
    },
    {
      url: '/assets/gallery/digital-painting/endure.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Endure',
    },
    {
      url: '/assets/gallery/digital-painting/fisherman.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Fisherman',
    },
    {
      url: '/assets/gallery/digital-painting/golden.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Environment & Atmosphere',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Golden',
    },
    {
      url: '/assets/gallery/digital-painting/howl.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Howl',
    },
    {
      url: '/assets/gallery/digital-painting/knight.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Knight',
    },
    {
      url: '/assets/gallery/digital-painting/lava.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Environment & Atmosphere',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Lava',
    },
    {
      url: '/assets/gallery/digital-painting/light.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Environment & Atmosphere',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Light',
    },
    {
      url: '/assets/gallery/digital-painting/little.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Little',
    },
    {
      url: '/assets/gallery/digital-painting/mara.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Mara',
    },
    {
      url: '/assets/gallery/digital-painting/marky.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Marky',
    },
    {
      url: '/assets/gallery/digital-painting/mountain.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Environment & Atmosphere',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Mountain',
    },
    {
      url: '/assets/gallery/digital-painting/orange-digi.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Orange Study',
    },
    {
      url: '/assets/gallery/digital-painting/peaches-and-bottle.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Peaches & Bottle',
    },
    {
      url: '/assets/gallery/digital-painting/pink-flower-blur.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Botanical Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Pink Flower Study',
    },
    {
      url: '/assets/gallery/digital-painting/planet.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Environment & Atmosphere',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Planet',
    },
    {
      url: '/assets/gallery/digital-painting/poster-petta-01.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Poster & Graphic Illustration',
      medium: 'Digital Illustration · Photoshop',
      titlePrefix: 'Petta Poster Study',
    },
    {
      url: '/assets/gallery/digital-painting/purple-cup.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Purple Cup',
    },
    {
      url: '/assets/gallery/digital-painting/radio.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Radio',
    },
    {
      url: '/assets/gallery/digital-painting/rage.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Rage',
    },
    {
      url: '/assets/gallery/digital-painting/raven.webp',
      aspect: '1:1',
      widthAt1080p: 1079,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Raven',
    },
    {
      url: '/assets/gallery/digital-painting/redeem.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Redeem',
    },
    {
      url: '/assets/gallery/digital-painting/samosa.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Samosa',
    },
    {
      url: '/assets/gallery/digital-painting/sandwiches.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Still Life & Material Studies',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Sandwiches',
    },
    {
      url: '/assets/gallery/digital-painting/skyhigh.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Environment & Atmosphere',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Skyhigh',
    },
    {
      url: '/assets/gallery/digital-painting/spoink.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Spoink',
    },
    {
      url: '/assets/gallery/digital-painting/the-gift.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'The Gift',
    },
    {
      url: '/assets/gallery/digital-painting/trick.webp',
      aspect: '1:1',
      widthAt1080p: 1080,
      discipline: 'Character & Illustration',
      medium: 'Digital Painting · Procreate & Photoshop',
      titlePrefix: 'Trick',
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
  'digital-painting': ['none'],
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
  const isUniquePlates = variantCount === 1;
  const items: VisualArtPlateItem[] = [];
  let idCounter = 1;

  for (let variantIdx = 0; variantIdx < variantCount; variantIdx++) {
    for (let seedIdx = 0; seedIdx < seeds.length; seedIdx++) {
      const seed = seeds[seedIdx];
      const catalogNumber = String(idCounter).padStart(3, '0');
      const cssFilter = isUniquePlates
        ? 'none'
        : filters[(variantIdx + seedIdx * 2) % filters.length];
      const mirrorX = isUniquePlates ? false : variantIdx % 4 === 2;
      const year = String(2025 - ((variantIdx + seedIdx) % 4));

      items.push({
        id: idCounter,
        galleryId,
        catalogNumber,
        title: isUniquePlates
          ? seed.titlePrefix
          : `${seed.titlePrefix} · Plate ${catalogNumber}`,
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
    disciplines: Array.from(
      new Set(
        MASTER_PLATES_BY_GALLERY['digital-painting'].map((s) => s.discipline),
      ),
    ),
    items: buildCatalogForGallery('digital-painting', 1),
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
