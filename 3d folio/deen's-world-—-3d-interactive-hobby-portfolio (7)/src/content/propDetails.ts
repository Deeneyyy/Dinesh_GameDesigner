import { InspectedPropInfo } from '../components/PropInspector';
import { HOBBY_STATION_MAP, HobbyId } from '../config/hobbyStations';
import { certificationEntries } from './certifications';
import { educationEntries } from './education';
import {
  PORTFOLIO_BASE_URL,
  PORTFOLIO_GAME_DESIGN_URL,
  PORTFOLIO_GITHUB_REPO_URL,
  PORTFOLIO_VISUAL_DESIGN_URL,
} from './featuredProjects';
import { resumeProfile } from './resume';

import { BEHANCE_PROFILE_URL } from './behanceProjects';
import {
  shelfBooks,
  shelfGameCdCollection,
  shelfMangaCollection,
} from './shelfCollection';

export type PropDetailSpec = {
  label: string;
  value: string;
};

export type PropCollectionItem = {
  title: string;
  subtitle?: string;
  badge?: string;
  url: string;
  accentHex?: string;
};

export type PropWebsiteLink = {
  label: string;
  domain: string;
  url: string;
};

export type PropDetailLinkAction =
  | {
      kind: 'subpage';
      label: string;
      url: string;
      title: string;
      subtitle?: string;
    }
  | {
      kind: 'resume';
      label: string;
    };

export type RelatedPropShortcut = {
  propId: string;
  label: string;
};

export type RichPropDetails = {
  propId: string;
  eyebrow: string;
  title: string;
  headline: string;
  description: string;
  studioNoteLabel?: string;
  studioNote?: string;
  specs: PropDetailSpec[];
  highlights?: string[];
  /** Curated clickable item list (books, manga, games, projects, drawer contents) with relevant external URLs */
  collectionTitle?: string;
  collectionItems?: PropCollectionItem[];
  /** Relevant official external websites opening in a new tab */
  relevantWebsites?: PropWebsiteLink[];
  tags: string[];
  linkAction?: PropDetailLinkAction;
  relatedProps: RelatedPropShortcut[];
};

const BOOK_METADATA_MAP: Record<string, { author: string; url: string }> = {
  'ART OF GAME DESIGN': {
    author: 'Jesse Schell · A Book of Lenses',
    url: 'https://www.schellgames.com/art-of-game-design',
  },
  'LEVEL DESIGN': {
    author: 'Christopher W. Totten · Architectural Approach',
    url: 'https://www.routledge.com/An-Architectural-Approach-to-Level-Design/Totten/p/book/9780815361367',
  },
  'GAME FEEL': {
    author: 'Steve Swink · Virtual Sensation',
    url: 'https://www.routledge.com/Game-Feel-A-Game-Designers-Guide-to-Virtual-Sensation/Swink/p/book/9780123743282',
  },
  'RULES OF PLAY': {
    author: 'Katie Salen & Eric Zimmerman · MIT Press',
    url: 'https://mitpress.mit.edu/9780262240451/rules-of-play/',
  },
  'THEORY OF FUN': {
    author: 'Raph Koster · Game Design Theory',
    url: 'https://www.theoryoffun.com/',
  },
  'VISUAL STORYTELLING': {
    author: 'Bruce Block · Visual Structure & Film',
    url: 'https://www.routledge.com/The-Visual-Story-Creating-the-Visual-Structure-of-Film-TV-and-Digital/Block/p/book/9781138014152',
  },
  'WORLD SYSTEMS': {
    author: 'Game Systems & Worldbuilding Reference',
    url: 'https://www.gamedeveloper.com/design',
  },
  'COLOUR & LIGHT': {
    author: 'James Gurney · Guide for the Realist Painter',
    url: 'https://jamesgurney.com/products/color-and-light-a-guide-for-the-realist-painter',
  },
};

const MANGA_METADATA_MAP: Record<string, { author: string; url: string }> = {
  'ATTACK ON TITAN': {
    author: 'Hajime Isayama · Kodansha',
    url: 'https://kodansha.us/series/attack-on-titan/',
  },
  'ONE PIECE': {
    author: 'Eiichiro Oda · VIZ Media',
    url: 'https://www.viz.com/one-piece',
  },
  NARUTO: {
    author: 'Masashi Kishimoto · VIZ Media',
    url: 'https://www.viz.com/naruto',
  },
  'ONE PUNCH MAN': {
    author: 'ONE & Yusuke Murata · VIZ Media',
    url: 'https://www.viz.com/one-punch-man',
  },
  'DEMON SLAYER': {
    author: 'Koyoharu Gotouge · VIZ Media',
    url: 'https://www.viz.com/demon-slayer-kimetsu-no-yaiba',
  },
  'SOLO LEVELING': {
    author: 'Chugong & DUBU · Yen Press',
    url: 'https://yenpress.com/series/solo-leveling-comic',
  },
  'JUJUTSU KAISEN': {
    author: 'Gege Akutami · VIZ Media',
    url: 'https://www.viz.com/jujutsu-kaisen',
  },
  'CHAINSAW MAN': {
    author: 'Tatsuki Fujimoto · VIZ Media',
    url: 'https://www.viz.com/chainsaw-man',
  },
  'DEATH NOTE': {
    author: 'Tsugumi Ohba & Takeshi Obata · VIZ Media',
    url: 'https://www.viz.com/death-note',
  },
};

const GAME_CD_METADATA_MAP: Record<string, { studio: string; url: string }> = {
  GRIS: {
    studio: 'Nomada Studio · Artful Platformer',
    url: 'https://store.steampowered.com/app/683320/GRIS/',
  },
  'RAINBOW SIX SIEGE': {
    studio: 'Ubisoft Montreal · Tactical FPS',
    url: 'https://www.ubisoft.com/en-us/game/rainbow-six/siege',
  },
  CELESTE: {
    studio: 'Maddy Makes Games · Precision Platformer',
    url: 'https://www.celestegame.com/',
  },
  HADES: {
    studio: 'Supergiant Games · Action Roguelike',
    url: 'https://www.supergiantgames.com/games/hades/',
  },
  'HOLLOW KNIGHT': {
    studio: 'Team Cherry · Hand-Drawn Metroidvania',
    url: 'https://www.hollowknight.com/',
  },
  'NEED FOR SPEED': {
    studio: 'Electronic Arts · Arcade Street Racing',
    url: 'https://www.ea.com/games/need-for-speed',
  },
  'CALL OF DUTY': {
    studio: 'Activision · Action Shooter',
    url: 'https://www.callofduty.com/',
  },
  'THE CREW': {
    studio: 'Ubisoft Ivory Tower · Open-World Racing',
    url: 'https://www.ubisoft.com/en-us/game/the-crew/motorfest',
  },
  "ASSASSIN'S CREED": {
    studio: 'Ubisoft · Historical Action Stealth',
    url: 'https://www.ubisoft.com/en-us/game/assassins-creed',
  },
};

function toTitleCase(input: string): string {
  return input
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .replace(/'S\b/g, "'s");
}

const SHELF_BOOK_ITEMS: PropCollectionItem[] = shelfBooks.map((book) => {
  const meta = BOOK_METADATA_MAP[book.title];
  return {
    title: toTitleCase(book.title),
    subtitle: meta?.author ?? book.category,
    badge: book.category,
    url: meta?.url ?? 'https://www.gamedeveloper.com/design',
    accentHex: book.spineColor,
  };
});

const SHELF_MANGA_ITEMS: PropCollectionItem[] = Array.from(
  new Map(
    shelfMangaCollection.map((entry) => [
      entry.title,
      {
        title: toTitleCase(entry.title),
        subtitle: MANGA_METADATA_MAP[entry.title]?.author ?? 'Manga Series',
        badge: entry.volumeLabel ? `Vol. ${entry.volumeLabel}` : 'Manga',
        url: MANGA_METADATA_MAP[entry.title]?.url ?? 'https://www.viz.com/',
        accentHex: entry.spineColor,
      },
    ]),
  ).values(),
);

const SHELF_GAME_CD_ITEMS: PropCollectionItem[] = shelfGameCdCollection.map(
  (game) => {
    const meta = GAME_CD_METADATA_MAP[game.title];
    return {
      title: toTitleCase(game.title),
      subtitle: meta?.studio ?? game.platformTag,
      badge: game.platformTag,
      url: meta?.url ?? 'https://store.steampowered.com/',
      accentHex: game.spineColor,
    };
  },
);

const STATIC_PROP_DETAILS: Record<
  string,
  Omit<RichPropDetails, 'propId'>
> = {
  'wall-identity': {
    eyebrow: 'STUDIO IDENTITY · DINESH A',
    title: 'Dinesh A | Designer & Visual Artist',
    headline: resumeProfile.headline,
    description:
      'Game Designer and Visual Artist bridging traditional fine art training from the Government College of Fine Arts, Chennai with a Master of Design in Game Design. This interactive studio brings together shipped game systems, paintings, hardware builds, and everyday creative tools in one room.',
    studioNoteLabel: 'Background',
    studioNote:
      'Recently worked as a Game Designer Intern at Terrabyte Technologies (Bengaluru), designing connected football match systems, combat-racing balancing, enemy AI state diagrams, and reactive match audio.',
    specs: [
      { label: 'Focus', value: 'Game Design · Level Design · Visual Arts' },
      { label: 'Location', value: resumeProfile.contact.location },
      { label: 'Education', value: 'M.Des Game Design · BFA Painting' },
      { label: 'Studio Motto', value: resumeProfile.workshopMotto },
    ],
    tags: [
      'Game Systems',
      'Level Design',
      'Visual Direction',
      'Unity & Unreal',
      'Fine Arts',
    ],
    relevantWebsites: [
      {
        label: 'Deen Designs Portfolio',
        domain: 'deendesigns.in',
        url: PORTFOLIO_BASE_URL,
      },
      {
        label: 'Behance Portfolio',
        domain: 'behance.net/deendinesh',
        url: BEHANCE_PROFILE_URL,
      },
      {
        label: 'GitHub Projects',
        domain: 'github.com/deeneyyy',
        url: PORTFOLIO_GITHUB_REPO_URL,
      },
      {
        label: 'Itch.io Games',
        domain: 'deendinesh.itch.io',
        url: 'https://deendinesh.itch.io',
      },
    ],
    linkAction: {
      kind: 'resume',
      label: 'Open Full Resume & Bio',
    },
    relatedProps: [
      { propId: 'behance-showcase', label: 'Behance Showcase' },
      { propId: 'cert-m-des-game-design', label: 'M.Des Degree' },
      { propId: 'cert-bfa-painting', label: 'BFA Painting' },
    ],
  },

  'behance-showcase': {
    eyebrow: 'BEHANCE · @deendinesh',
    title: 'Behance Showcase',
    headline: 'My published case studies across game design, concept art, and UI/UX.',
    description:
      'I use Behance to share full visual breakdowns of my projects, from game design documents and UI/UX explorations to concept art and visual identity work. Browse the reel or open any project to see the full process.',
    studioNoteLabel: 'Portfolio Archive',
    studioNote:
      'All 21 previews link directly to the live case studies on my Behance profile.',
    specs: [
      { label: 'Profile', value: 'behance.net/deendinesh' },
      { label: 'Published Works', value: '21 Behance Projects' },
      { label: 'Focus', value: 'Game Design · Concept Art · UI/UX' },
    ],
    tags: ['Behance', 'Game Design', 'UI/UX', 'Visual Arts'],
    relatedProps: [
      { propId: 'wall-identity', label: 'Studio Identity' },
      { propId: 'blog-notebook', label: 'Design Notebook' },
    ],
  },

  'standalone-gpu': {
    eyebrow: 'WORKSTATION PIPELINE · REAL-TIME GRAPHICS',
    title: 'Real-Time Rendering & Look-Dev',
    headline: 'Hardware power behind my 3D scenes, lighting bakes, and playable prototypes.',
    description:
      'Most of my heavy visual work runs locally: baking lighting in Unreal Engine, testing shaders in Unity, sculpting high-poly geometry in Blender, Maya, and ZBrush, and experimenting with AI look-dev workflows. Understanding my own graphics hardware helps me keep real-time scenes lean and responsive.',
    studioNoteLabel: 'Workshop Ethos',
    studioNote:
      'Building and servicing my own GPU setup keeps frame times predictable when I profile shaders, lighting, and dense 3D scenes.',
    specs: [
      { label: 'Workloads', value: 'Unity · Unreal · Blender · Maya · ZBrush' },
      { label: 'Focus', value: 'Real-Time Lighting · Viewport Shading' },
      { label: 'Approach', value: 'Hands-On Profiling & Hardware Care' },
    ],
    tags: ['Real-Time Rendering', 'Shader Profiling', '3D Pipeline', 'PC Building'],
    relatedProps: [
      { propId: 'pc-tower', label: 'PC Tower' },
      { propId: 'pc-screwdriver', label: 'Screwdriver' },
      { propId: 'pc-tool-mat', label: 'Tool Mat' },
      { propId: 'station-selfhosting', label: '4-Bay NAS' },
    ],
  },

  'pc-tower': {
    eyebrow: 'PRODUCTION WORKSTATION · END-TO-END PIPELINE',
    title: 'Main Development Workstation',
    headline: 'Where game engines, 3D modeling, visual art, and editing all come together.',
    description:
      'I built and maintain this workstation myself to run my full multidisciplinary pipeline without friction. On any given day it handles Unity and Unreal Engine builds, 3D sculpting in Blender, Maya, and ZBrush, illustration in Photoshop, UI/UX in Figma, and video edits in DaVinci Resolve.',
    studioNoteLabel: 'I Fix My Own PC',
    studioNote:
      'Maintaining my own rig, from upgrading NVMe storage to tuning cooling and diagnosing bottlenecks, keeps me comfortable digging into technical problems across any pipeline.',
    specs: [
      { label: 'Engines & 3D', value: 'Unity · Unreal · Blender · Maya · ZBrush' },
      { label: 'Design & Edit', value: 'Photoshop · Figma · DaVinci Resolve' },
      { label: 'Ethos', value: 'Self-Built & Self-Maintained Rig' },
    ],
    tags: ['Game Dev Pipeline', '3D Production', 'Workstation', 'Self-Built'],
    relatedProps: [
      { propId: 'standalone-gpu', label: 'Graphics Card' },
      { propId: 'pc-screwdriver', label: 'Screwdriver' },
      { propId: 'pc-tool-mat', label: 'Tool Mat' },
    ],
  },

  'pc-screwdriver': {
    eyebrow: 'WORKSHOP ETHOS · HANDS-ON TROUBLESHOOTING',
    title: 'Hands-On Hardware Tinkering',
    headline: 'The "I Fix My Own PC" mindset behind my technical workflow.',
    description:
      'I prefer knowing how the tools I rely on actually work under the hood. Whether swapping drives, refreshing thermal paste, or troubleshooting a stubborn hardware issue, fixing my own setup keeps me self-reliant when production deadlines get tight.',
    specs: [
      { label: 'Mindset', value: 'Diagnose, Upgrade & Maintain Firsthand' },
      { label: 'Used For', value: 'Workstation Upgrades & Prototype Enclosures' },
    ],
    tags: ['PC Maintenance', 'Problem Solving', 'DIY'],
    relatedProps: [
      { propId: 'pc-tool-mat', label: 'Tool Mat' },
      { propId: 'standalone-gpu', label: 'Graphics Card' },
      { propId: 'pc-tower', label: 'PC Tower' },
    ],
  },

  'pc-tool-mat': {
    eyebrow: 'WORKSHOP ETHOS · REPAIR & PROTOTYPING',
    title: 'Hardware & Electronics Bench Kit',
    headline: 'Keeping small parts and tools ready for PC upkeep and hardware experiments.',
    description:
      'Between upgrading my development rig and assembling ESP32 or 3D-printed prototypes, I regularly work with tiny fasteners and delicate components. Keeping a dedicated repair kit on hand makes hardware iteration just as approachable as tweaking software.',
    specs: [
      { label: 'Used For', value: 'PC Servicing · Microcontroller Builds' },
      { label: 'Focus', value: 'Clean Assembly & Rapid Hardware Tweaks' },
    ],
    tags: ['Hardware Care', 'Electronics', 'Prototyping', 'PC Hardware'],
    relatedProps: [
      { propId: 'pc-screwdriver', label: 'Screwdriver' },
      { propId: 'pc-tower', label: 'PC Tower' },
      { propId: 'esp32-module', label: 'ESP32 Module' },
    ],
  },

  'blog-notebook': {
    eyebrow: 'DESIGN PROCESS · NOTES & REVIEWS',
    title: 'Projects & Reviews Notebook',
    headline: 'Where I map combat loops, level layouts, and playtest notes before opening an engine.',
    description:
      'I start most game design problems on paper, sketching level sightlines, AI state flows, pacing curves, and quick game critiques before building anything in Unity. Putting rough thoughts down in ink lets me test ideas fast and catch weak mechanics early.',
    studioNoteLabel: 'Design Habit',
    studioNote:
      'Working on paper slows early problem-solving just enough to spot flaws in progression, encounter flow, and player incentives before writing engine code.',
    specs: [
      { label: 'Process', value: 'Paper Prototyping & Systems Sketching' },
      { label: 'Contents', value: 'Level Layouts · AI Diagrams · Game Reviews' },
    ],
    tags: ['Game Design Docs', 'Level Sketching', 'Playtest Notes', 'Critique'],
    collectionTitle: 'Featured Design Links & Notes',
    collectionItems: [
      {
        title: 'Game Design Portfolio & Case Studies',
        subtitle: 'Combat systems, AI diagrams & prototypes',
        badge: 'Portfolio',
        url: PORTFOLIO_GAME_DESIGN_URL,
        accentHex: '#095C63',
      },
      {
        title: 'Behance Visual & Game Showcase',
        subtitle: '21 published design & visual art projects',
        badge: 'Behance',
        url: BEHANCE_PROFILE_URL,
        accentHex: '#1769FF',
      },
      {
        title: 'GitHub Prototypes & Source',
        subtitle: 'Open repositories, shaders & tools',
        badge: 'GitHub',
        url: PORTFOLIO_GITHUB_REPO_URL,
        accentHex: '#24292E',
      },
    ],
    linkAction: {
      kind: 'subpage',
      label: 'Read Projects & Reviews',
      url: PORTFOLIO_BASE_URL,
      title: 'Projects & Reviews | deendesigns.in',
      subtitle: 'Game Design Case Studies & Notes',
    },
    relatedProps: [
      { propId: 'station-gaming', label: 'Gaming Desk' },
      { propId: 'shelf-books', label: 'Design Books' },
      { propId: 'corner-sketchbooks', label: 'Sketchbooks' },
    ],
  },

  'rolled-canvas': {
    eyebrow: 'FINE ARTS · PAINTING PRACTICE',
    title: 'Canvas Studies & Visual Archive',
    headline: 'Traditional painting studies that anchor my eye for color, value, and mood.',
    description:
      'My BFA in Painting taught me to build images from strong value structure and intentional color temperature. Returning to physical canvas for acrylic and oil studies keeps my brushwork honest and directly informs how I light environments and frame storytelling in digital work.',
    specs: [
      { label: 'Mediums', value: 'Acrylic & Oil on Stretched and Unstretched Canvas' },
      { label: 'Focus', value: 'Colour Theory · Composition · Visual Storytelling' },
    ],
    tags: ['Traditional Painting', 'Acrylic & Oil', 'Colour Theory', 'BFA Studio'],
    relatedProps: [
      { propId: 'drawer-2', label: 'Drawer 2: Paints' },
      { propId: 'drawer-3', label: 'Drawer 3: Pastels' },
      { propId: 'corner-sketchbooks', label: 'Sketchbooks' },
    ],
  },

  'corner-sketchbooks': {
    eyebrow: 'VISUAL DEVELOPMENT · SKETCHBOOKS',
    title: 'Visual Development Sketchbooks',
    headline: 'Daily thumbnails, character silhouettes, and early UI ideas in ink and graphite.',
    description:
      'I fill these sketchbooks with quick gesture drawings, character thumbnails, environment compositions, and rough UI wireframes. Working loose on paper lets me explore ten visual directions in minutes before committing to polished work in Procreate, Photoshop, or Figma.',
    specs: [
      { label: 'Mediums', value: 'Graphite · Ink · Quick Value Washes' },
      { label: 'Focus', value: 'Thumbnails · Character Silhouettes · UI Wireframes' },
    ],
    tags: ['Visual Development', 'Thumbnails', 'Character Design', 'Concept Art'],
    relatedProps: [
      { propId: 'rolled-canvas', label: 'Rolled Canvas' },
      { propId: 'blog-notebook', label: 'Design Notebook' },
      { propId: 'drawer-3', label: 'Pastel & Paper Drawer' },
    ],
  },

  'badminton-shuttlecock': {
    eyebrow: 'OFF-SCREEN · REFLEX & RHYTHM',
    title: 'Badminton & Spatial Timing',
    headline: 'Stepping away from the screen to stay sharp on rhythm, reading space, and reflexes.',
    description:
      'Badminton is my favorite reset outside design work. Reading an opponent’s spacing, timing a split-second rally, and feeling physical momentum on court keeps my instincts sharp, giving me the same sense of anticipation and pacing I look for when tuning responsive game mechanics.',
    specs: [
      { label: 'Off-Screen Play', value: 'Singles & Doubles Court Sessions' },
      { label: 'Carryover', value: 'Timing · Spatial Reading · Responsive Feel' },
    ],
    tags: ['Sports & Reflexes', 'Pacing', 'Game Feel'],
    relatedProps: [
      { propId: 'station-gaming', label: 'Gaming Systems' },
      { propId: 'drawer-1', label: 'Hot Wheels Drawer' },
    ],
  },

  'studio-headphones': {
    eyebrow: 'AUDIO & FOCUS · SOUND WORKFLOW',
    title: 'Audio Monitoring & Deep Focus',
    headline: 'Checking game sound cues, piano sketches, and pacing edits with zero distractions.',
    description:
      'I rely on headphones when layering game sound effects, sketching melodies on the MIDI keyboard, and cutting gameplay reels in DaVinci Resolve. Hearing subtle transitions clearly helps me balance audio feedback so every interaction feels intentional.',
    specs: [
      { label: 'Workflow', value: 'Game SFX · MIDI Sketches · Edit Timing' },
      { label: 'Focus', value: 'Dynamic Mix Balance & Cue Clarity' },
    ],
    tags: ['Sound Design', 'Audio Monitoring', 'MIDI Workflow'],
    relatedProps: [
      { propId: 'station-piano', label: 'MIDI Keyboard' },
      { propId: 'station-gaming', label: 'Studio Speakers' },
    ],
  },

  'ergonomic-chair': {
    eyebrow: 'MULTIDISCIPLINARY PRACTICE · WORKFLOW',
    title: 'My Multidisciplinary Hub',
    headline: 'Moving fluidly between fine arts, concept illustration, game design, and UI/UX.',
    description:
      'My projects rarely stay inside a single discipline. In one session I might block out a value study on canvas, paint concept art in Photoshop and Procreate, prototype a level in Unity, refine a HUD flow in Figma, and sketch sound cues on the keyboard.',
    specs: [
      { label: 'Disciplines', value: 'Game Design · Concept Art · Painting · UI/UX' },
      { label: 'Workflow', value: 'Traditional Art → 3D & Engines → Audio' },
    ],
    tags: ['Multidisciplinary', 'Game Design', 'Visual Arts', 'UI/UX'],
    relatedProps: [
      { propId: 'station-gaming', label: 'Main Workstation' },
      { propId: 'wall-identity', label: 'Studio Profile' },
    ],
  },

  'shelf-books': {
    eyebrow: 'REFERENCE LIBRARY · CRAFT FOUNDATIONS',
    title: 'Game Design & Visual Theory Books',
    headline: 'The eight core references I keep returning to for systems, space, and light.',
    description:
      'I keep these books within arm’s reach whenever I am untangling a tricky level layout, rethinking a core loop, or planning a lighting key. They anchor how I connect game systems, architectural space, and color theory in my own work.',
    specs: [
      { label: 'Collection', value: `${SHELF_BOOK_ITEMS.length} Core Craft References` },
      { label: 'Subjects', value: 'Game Systems · Level Design · Colour & Light' },
    ],
    collectionTitle: `Books on This Shelf (${SHELF_BOOK_ITEMS.length})`,
    collectionItems: SHELF_BOOK_ITEMS,
    tags: ['Game Design Theory', 'Spatial Architecture', 'Colour & Light', 'UX Research'],
    relatedProps: [
      { propId: 'shelf-manga', label: 'Manga Collection' },
      { propId: 'shelf-game-cds', label: 'Game CDs' },
      { propId: 'blog-notebook', label: 'Design Notebook' },
    ],
  },

  'shelf-manga': {
    eyebrow: 'VISUAL STORYTELLING · MANGA STUDY',
    title: 'Manga & Visual Narrative',
    headline: 'Nine series I study for panel rhythm, bold silhouettes, and action clarity.',
    description:
      'Manga has shaped how I think about visual economy and dramatic pacing. I regularly study these volumes for how a single strong silhouette, camera angle, or beat between panels can communicate emotion and momentum without a word of explanation.',
    specs: [
      { label: 'Series', value: `${SHELF_MANGA_ITEMS.length} Visual Narrative Touchstones` },
      { label: 'Study Focus', value: 'Panel Rhythm · Framing · Silhouette Readability' },
    ],
    collectionTitle: `Manga on This Shelf (${SHELF_MANGA_ITEMS.length})`,
    collectionItems: SHELF_MANGA_ITEMS,
    tags: ['Visual Storytelling', 'Framing', 'Action Pacing', 'Illustration'],
    relatedProps: [
      { propId: 'shelf-books', label: 'Design Books' },
      { propId: 'shelf-game-cds', label: 'Game CDs' },
    ],
  },

  'shelf-game-cds': {
    eyebrow: 'GAMEPLAY STUDY · PERSONAL ARCHIVE',
    title: 'Games That Shaped My Design Eye',
    headline: 'Nine indie, tactical, and racing titles I revisit to study pacing and feel.',
    description:
      'These are the games I come back to when studying what makes an experience stick, from the tight platforming feel of Celeste and atmospheric art direction of Gris to the tactical map tension of Rainbow Six Siege and momentum of arcade racers.',
    specs: [
      { label: 'Library', value: `${SHELF_GAME_CD_ITEMS.length} Design Touchstones` },
      { label: 'Genres', value: 'Indie · Tactical · Racing · Stealth · Action' },
    ],
    collectionTitle: `Games on This Shelf (${SHELF_GAME_CD_ITEMS.length})`,
    collectionItems: SHELF_GAME_CD_ITEMS,
    tags: ['Game History', 'Level Study', 'Art Direction', 'Game Feel'],
    relatedProps: [
      { propId: 'station-gaming', label: 'Gaming Setup' },
      { propId: 'shelf-manga', label: 'Manga Volumes' },
      { propId: 'shelf-books', label: 'Design Books' },
    ],
  },

  'esp32-module': {
    eyebrow: 'PHYSICAL COMPUTING · PROTOTYPING',
    title: 'ESP32 Interaction Prototypes',
    headline: 'Building custom tactile inputs and small connected hardware experiments.',
    description:
      'I use ESP32 boards to test interaction ideas that live outside a traditional mouse or gamepad. Writing lightweight C++ prototypes for physical switches, encoders, and sensors lets me explore how tactile hardware changes player feedback.',
    specs: [
      { label: 'Platform', value: 'ESP32 · C++ / Arduino Prototypes' },
      { label: 'Focus', value: 'Custom Inputs · Tactile Feedback · Sensors' },
    ],
    tags: ['ESP32', 'C++ Firmware', 'Physical Computing', 'Custom Controllers'],
    relatedProps: [
      { propId: 'oled-breakout', label: 'OLED Display' },
      { propId: 'jumper-wires', label: 'Jumper Wires' },
      { propId: 'station-electronics', label: 'Electronics Bench' },
    ],
  },

  'oled-breakout': {
    eyebrow: 'PHYSICAL COMPUTING · EMBEDDED UI',
    title: 'Micro-Display UI Experiments',
    headline: 'Designing ultra-compact visual hierarchy on a 128×64 monochrome screen.',
    description:
      'Working within a tiny monochrome pixel grid is a great UI design exercise. I use this OLED display in my hardware prototypes to test stripped-down typography, status icons, and instant visual readability where every single pixel has to earn its place.',
    specs: [
      { label: 'Design Constraint', value: '128×64 Monochrome Pixel Grid' },
      { label: 'Focus', value: 'Micro-Typography · Live State Feedback' },
    ],
    tags: ['Embedded UI', 'Micro-Typography', 'UX Clarity', 'OLED'],
    relatedProps: [
      { propId: 'esp32-module', label: 'ESP32 Board' },
      { propId: 'jumper-wires', label: 'Jumper Wires' },
      { propId: 'station-electronics', label: 'Electronics Bench' },
    ],
  },

  'jumper-wires': {
    eyebrow: 'PHYSICAL COMPUTING · RAPID ITERATION',
    title: 'Rapid Circuit Prototyping',
    headline: 'Keeping hardware experiments fast to rewire, test, and debug.',
    description:
      'Breadboarding lets me iterate on hardware interactions the same way I graybox a game level, rewiring inputs, swapping sensors, and testing new circuit ideas quickly before committing to a permanent build.',
    specs: [
      { label: 'Workflow', value: 'Solderless Breadboard Iteration' },
      { label: 'Focus', value: 'Fast Signal Routing & Hardware Debugging' },
    ],
    tags: ['Breadboarding', 'Circuit Design', 'Prototyping'],
    relatedProps: [
      { propId: 'esp32-module', label: 'ESP32 Board' },
      { propId: 'oled-breakout', label: 'OLED Display' },
    ],
  },

  'drawer-1': {
    eyebrow: 'VEHICLE REFERENCE · SILHOUETTE STUDY',
    title: 'Die-Cast Vehicle Studies',
    headline: 'Miniature cars I keep on hand for proportion, silhouette, and livery studies.',
    description:
      'I collect 1:64 die-cast sports, rally, and classic cars as tactile form references. Turning a physical vehicle under desk light helps me study stance, aerodynamic curves, and bold racing liveries when designing vehicles and combat-racing mechanics like Death Race.',
    studioNoteLabel: 'Explore Inside',
    studioNote:
      'Select any miniature car inside to inspect the specific silhouette and vehicle style I reference.',
    specs: [
      { label: 'Focus', value: 'Automotive Proportion · Stance · Livery' },
      { label: 'Applied To', value: 'Vehicle Concepting & Combat-Racing Design' },
    ],
    tags: ['Vehicle Silhouette', 'Industrial Form', 'Concept Reference', 'Death Race Ref'],
    relatedProps: [
      { propId: 'drawer-2', label: 'Drawer 2: Paints' },
      { propId: 'drawer-3', label: 'Drawer 3: Pastels' },
    ],
  },

  'drawer-2': {
    eyebrow: 'TRADITIONAL ART · PAINTING KIT',
    title: 'Watercolour & Oil Painting Kit',
    headline: 'The pigments I reach for when doing color washes, glazing, and visual studies.',
    description:
      'Even when a project finishes digitally, I still love mixing real pigments. I keep watercolour cakes, oil colours, and primary tubes ready for quick environment colour keys, still-life exercises, and tonal studies that trace back to my BFA in Painting.',
    studioNoteLabel: 'Explore Inside',
    studioNote:
      'Select any palette, box, or tube inside to see how I use each medium in my art practice.',
    specs: [
      { label: 'Mediums', value: 'Watercolour · Oil · Acrylic Pigments' },
      { label: 'Focus', value: 'Colour Keys · Glazing · Value Studies' },
    ],
    tags: ['Watercolour', 'Oil Painting', 'Pigments', 'Traditional Art'],
    relatedProps: [
      { propId: 'drawer-1', label: 'Drawer 1: Cars' },
      { propId: 'drawer-3', label: 'Drawer 3: Pastels' },
      { propId: 'rolled-canvas', label: 'Rolled Canvas' },
    ],
  },

  'drawer-3': {
    eyebrow: 'TRADITIONAL ART · DRY MEDIA',
    title: 'Soft Pastels & Dry Media Studies',
    headline: 'Chalk pastels, textured paper, and blending tools for fast lighting and mood tests.',
    description:
      'I turn to dry media when I want immediate color and texture without waiting for paint to dry. Soft pastels and textured paper let me block in atmospheric skies, dramatic value contrast, and lighting moods in just a few minutes.',
    studioNoteLabel: 'Explore Inside',
    studioNote:
      'Select any pastel set, paper pad, or blending tool inside to explore how I use it.',
    specs: [
      { label: 'Mediums', value: 'Soft Pastels · Charcoal · Textured Cotton Paper' },
      { label: 'Focus', value: 'Atmospheric Mood · Fast Lighting Keys' },
    ],
    tags: ['Soft Pastels', 'Tonal Studies', 'Dry Media', 'Visual Studies'],
    relatedProps: [
      { propId: 'drawer-2', label: 'Drawer 2: Paints' },
      { propId: 'corner-sketchbooks', label: 'Sketchbooks' },
    ],
  },

  'camel-watercolour-box': {
    eyebrow: 'TRADITIONAL ART · WATERCOLOUR',
    title: 'Watercolour Wash Studies',
    headline: 'Fast transparent washes for architectural thumbnails and colour scripts.',
    description:
      'Watercolour cakes have been part of my kit since my Fine Arts training in Chennai. Because watercolour forces you to plan light areas first and work in clear layers, it is my favorite quick medium for testing environment color moods and loose architectural studies.',
    specs: [
      { label: 'Medium', value: 'Transparent Artist Watercolour' },
      { label: 'Used For', value: 'Thumbnail Colour Keys & Loose Washes' },
    ],
    tags: ['Watercolour', 'Colour Wash', 'Fine Arts'],
    relatedProps: [
      { propId: 'camel-cake-palette', label: 'Cake Palette Tin' },
      { propId: 'oil-colour-box', label: 'Oil Colour Box' },
    ],
  },

  'camel-cake-palette': {
    eyebrow: 'TRADITIONAL ART · COLOUR MIXING',
    title: 'Quick Colour-Key Palette',
    headline: 'Mixing warm and cool harmonies for small environment and mood studies.',
    description:
      'I use this palette to test limited color harmonies, pairing warm ochres and burnt siennas against cool blues and teals before carrying those color relationships into larger canvases or digital concept pieces in Photoshop and Procreate.',
    specs: [
      { label: 'Practice', value: 'Warm-vs-Cool Harmony & Value Checks' },
      { label: 'Used For', value: 'Mood Boards & Quick Colour Studies' },
    ],
    tags: ['Pigment Mixing', 'Watercolour', 'Colour Keys'],
    relatedProps: [
      { propId: 'camel-watercolour-box', label: 'Watercolour Box' },
      { propId: 'drawer-paint-tubes', label: 'Paint Tubes' },
    ],
  },

  'oil-colour-box': {
    eyebrow: 'TRADITIONAL ART · OIL PAINTING',
    title: 'Oil Painting & Glazing Studies',
    headline: 'Slow-drying pigments for portraits, still lifes, and controlled value transitions.',
    description:
      'When I want to slow down and really study form, I work in oils. The longer drying time lets me sculpt subtle value transitions, soft shadow edges, and layered glazes, building fundamentals that directly elevate how I render skin, materials, and light digitally.',
    specs: [
      { label: 'Medium', value: 'Traditional Oil Paint & Glazing' },
      { label: 'Used For', value: 'Portraiture · Still Life · Chiaroscuro' },
    ],
    tags: ['Oil Painting', 'Glazing', 'Value Studies'],
    relatedProps: [
      { propId: 'drawer-paint-tubes', label: 'Paint Tubes' },
      { propId: 'rolled-canvas', label: 'Rolled Canvas' },
    ],
  },

  'drawer-paint-tubes': {
    eyebrow: 'TRADITIONAL ART · SPLIT-PRIMARY PALETTE',
    title: 'Primary Mixing & Brushwork',
    headline: 'Mixing nuanced tones from a disciplined split-primary palette.',
    description:
      'Working from a tight set of earth tones and split primaries forces me to mix every neutral and accent by eye rather than relying on pre-mixed colors. It is one of the best habits I carried over from my BFA studio training.',
    specs: [
      { label: 'Approach', value: 'Split-Primary Colour Mixing' },
      { label: 'Used For', value: 'Canvas Studies & Impasto Highlights' },
    ],
    tags: ['Colour Theory', 'Acrylic', 'Oil Painting'],
    relatedProps: [
      { propId: 'oil-colour-box', label: 'Oil Colour Box' },
      { propId: 'camel-cake-palette', label: 'Watercolour Tin' },
    ],
  },

  'soft-pastel-box': {
    eyebrow: 'TRADITIONAL ART · DRY MEDIA',
    title: 'Pastel Colour Blocking',
    headline: 'Testing bold skies, lighting temperature, and silhouette separation fast.',
    description:
      'Soft pastels give me instant matte pigment saturation, making them ideal for quick lighting studies. I use them to block in sky gradients, test warm-against-cool shadow bounce, and check silhouette readability before moving to finished illustration.',
    specs: [
      { label: 'Medium', value: 'High-Pigment Soft Chalk Pastels' },
      { label: 'Used For', value: 'Lighting Keys & Atmospheric Sketches' },
    ],
    tags: ['Soft Pastels', 'Lighting Keys', 'Colour Blocking'],
    relatedProps: [
      { propId: 'pastel-sticks-tray', label: 'Pastel Stick Tray' },
      { propId: 'sketch-paper-pad', label: 'Sketch Paper Pad' },
    ],
  },

  'pastel-sticks-tray': {
    eyebrow: 'TRADITIONAL ART · VALUE BLOCKING',
    title: 'Gesture & Broad-Stroke Studies',
    headline: 'Laying down big value shapes first before sharpening focal edges.',
    description:
      'I break pastel sticks down to use their broad side for sweeping background masses and their sharp edge for architectural accents. Starting big and simplifying shapes keeps my compositions clean and readable from a distance.',
    specs: [
      { label: 'Technique', value: 'Broad-Side Blocking & Crisp Edge Accents' },
      { label: 'Used For', value: 'Composition & Gesture Studies' },
    ],
    tags: ['Value Blocking', 'Dry Media', 'Gesture'],
    relatedProps: [
      { propId: 'soft-pastel-box', label: 'Soft Pastel Box' },
      { propId: 'blending-accessories', label: 'Blending Tools' },
    ],
  },

  'sketch-paper-pad': {
    eyebrow: 'TRADITIONAL ART · TONED STUDIES',
    title: 'Toned-Paper Value Studies',
    headline: 'Working from mid-tone outward so light and shadow read immediately.',
    description:
      'Drawing on warm toned paper lets me start at mid-value and push darks and highlights simultaneously. I use it for quick portrait, drapery, and lighting exercises where establishing clear light-versus-shadow shapes matters most.',
    specs: [
      { label: 'Surface', value: 'Toned Textured Cotton Drawing Paper' },
      { label: 'Used For', value: 'Mid-Tone Value & Charcoal Studies' },
    ],
    tags: ['Toned Paper', 'Charcoal & Pastel', 'Drawing'],
    relatedProps: [
      { propId: 'blending-accessories', label: 'Blending Tools' },
      { propId: 'corner-sketchbooks', label: 'Hardcover Sketchbooks' },
    ],
  },

  'blending-accessories': {
    eyebrow: 'TRADITIONAL ART · EDGE CONTROL',
    title: 'Edge Control & Atmospheric Haze',
    headline: 'Balancing soft shadow transitions with crisp lifted highlights.',
    description:
      'Good visual storytelling relies heavily on edge control: knowing where to soften a shadow into atmosphere and where to keep a hard, crisp focal edge. I use paper stumps and a kneaded eraser to refine tonal gradients and lift sharp highlights in dry studies.',
    specs: [
      { label: 'Technique', value: 'Lost-and-Found Edges · Lifted Highlights' },
      { label: 'Used For', value: 'Atmospheric Depth & Tonal Gradients' },
    ],
    tags: ['Edge Control', 'Tonal Transitions', 'Fine Arts'],
    relatedProps: [
      { propId: 'pastel-sticks-tray', label: 'Pastel Stick Tray' },
      { propId: 'sketch-paper-pad', label: 'Sketch Paper Pad' },
    ],
  },
};

function resolveStationPropDetails(
  stationId: HobbyId,
  propId: string,
): RichPropDetails | null {
  const station = HOBBY_STATION_MAP[stationId];
  if (!station) return null;

  const relatedMap: Partial<Record<HobbyId, RelatedPropShortcut[]>> = {
    gaming: [
      { propId: 'blog-notebook', label: 'Design Notebook' },
      { propId: 'shelf-game-cds', label: 'Game CDs' },
      { propId: 'pc-tower', label: 'PC Tower' },
    ],
    selfhosting: [
      { propId: 'pc-tower', label: 'PC Tower' },
      { propId: 'standalone-gpu', label: 'Graphics Card' },
      { propId: 'station-electronics', label: 'ESP32 Bench' },
    ],
    electronics: [
      { propId: 'esp32-module', label: 'ESP32 Board' },
      { propId: 'oled-breakout', label: 'OLED Screen' },
      { propId: 'jumper-wires', label: 'Jumper Wires' },
    ],
    piano: [
      { propId: 'studio-headphones', label: 'Studio Headphones' },
      { propId: 'station-gaming', label: 'Gaming Systems' },
    ],
    printing: [
      { propId: 'cert-m-des-game-design', label: 'M.Des Degree' },
      { propId: 'station-electronics', label: 'ESP32 Bench' },
    ],
  };

  const stationWebsitesMap: Partial<Record<HobbyId, PropWebsiteLink[]>> = {
    gaming: [
      {
        label: 'Game Design Portfolio',
        domain: 'deendesigns.in',
        url: PORTFOLIO_GAME_DESIGN_URL,
      },
      {
        label: 'Behance Showcase',
        domain: 'behance.net/deendinesh',
        url: BEHANCE_PROFILE_URL,
      },
      {
        label: 'GitHub Prototypes',
        domain: 'github.com/DeenDinesh',
        url: PORTFOLIO_GITHUB_REPO_URL,
      },
    ],
    selfhosting: [
      {
        label: 'GitHub Homelab & Repos',
        domain: 'github.com/DeenDinesh',
        url: PORTFOLIO_GITHUB_REPO_URL,
      },
      {
        label: 'TrueNAS Storage',
        domain: 'truenas.com',
        url: 'https://www.truenas.com/',
      },
      {
        label: 'Docker Containers',
        domain: 'docker.com',
        url: 'https://www.docker.com/',
      },
    ],
    electronics: [
      {
        label: 'GitHub Hardware Repos',
        domain: 'github.com/DeenDinesh',
        url: PORTFOLIO_GITHUB_REPO_URL,
      },
      {
        label: 'Arduino Platform',
        domain: 'arduino.cc',
        url: 'https://www.arduino.cc/',
      },
      {
        label: 'Espressif ESP32',
        domain: 'espressif.com',
        url: 'https://www.espressif.com/en/products/socs/esp32',
      },
    ],
    piano: [
      {
        label: 'Portfolio & Audio Work',
        domain: 'deendesigns.in',
        url: station.url || PORTFOLIO_BASE_URL,
      },
      {
        label: 'Behance Showcase',
        domain: 'behance.net/deendinesh',
        url: BEHANCE_PROFILE_URL,
      },
    ],
    printing: [
      {
        label: 'Portfolio & 3D Works',
        domain: 'deendesigns.in',
        url: station.url || PORTFOLIO_BASE_URL,
      },
      {
        label: 'Behance 3D Showcase',
        domain: 'behance.net/deendinesh',
        url: BEHANCE_PROFILE_URL,
      },
      {
        label: 'Printables Community',
        domain: 'printables.com',
        url: 'https://www.printables.com/',
      },
    ],
  };

  return {
    propId,
    eyebrow: station.categoryMeta,
    title: station.name,
    headline: station.editorialHeadline,
    description: station.description,
    studioNoteLabel: 'Craft & Approach',
    studioNote: `${station.interestWhy} ${station.approachHow}`,
    specs: [
      { label: 'Featured Focus', value: station.featuredProject.title },
      { label: 'Period', value: station.featuredProject.year },
      { label: 'Highlights', value: station.featuredProject.specs },
    ],
    relevantWebsites: stationWebsitesMap[stationId],
    tags: station.skills,
    linkAction: station.url
      ? {
          kind: 'subpage',
          label:
            stationId === 'selfhosting'
              ? 'Open GitHub Profile'
              : `Explore ${station.shortLabel}`,
          url: station.url,
          title: `${station.name} | deendesigns.in`,
          subtitle: station.tagline,
        }
      : undefined,
    relatedProps: relatedMap[stationId] ?? [],
  };
}

function resolveCertificateDetails(
  certSuffix: string,
  propId: string,
): RichPropDetails | null {
  const entry = educationEntries.find((e) => e.id === certSuffix);
  if (!entry) return null;

  const siblingCerts: RelatedPropShortcut[] = educationEntries
    .filter((e) => e.id !== entry.id)
    .map((e) => ({
      propId: `cert-${e.id}`,
      label: e.qualification.split(/[:,|]/)[0].trim(),
    }));

  const specs: PropDetailSpec[] = [
    { label: 'Institution', value: entry.institution },
    { label: 'Duration', value: entry.yearLabel },
    { label: 'Location', value: entry.location },
    { label: 'Discipline', value: entry.disciplineTag },
  ];
  if (entry.distinction || entry.result) {
    specs.push({
      label: 'Standing',
      value: [entry.distinction, entry.result].filter(Boolean).join(' · '),
    });
  }

  return {
    propId,
    eyebrow: 'ACADEMIC CREDENTIAL · UPPER SHELF',
    title: entry.qualification,
    headline: `${entry.institution} (${entry.yearLabel})`,
    description:
      entry.id === 'm-des-game-design'
        ? 'Postgraduate studio degree focused on gameplay systems architecture, level design, enemy AI behaviour, game balancing, and player-centered UX prototyping.'
        : entry.id === 'bfa-painting'
          ? 'Four-year traditional fine arts degree completed with First Class Distinction (76.3%), building deep foundations in colour theory, tonal composition, portraiture, and visual storytelling.'
          : 'Intensive multimedia foundation covering 2D/3D visual communication, digital imaging, motion graphics, and interactive media pipelines.',
    specs,
    tags: [entry.disciplineTag, entry.location, entry.yearLabel],
    linkAction: {
      kind: 'resume',
      label: 'View Full Resume',
    },
    relatedProps: [
      ...siblingCerts,
      { propId: 'plaque-cert-epic-unreal', label: 'Epic Games Award' },
    ],
  };
}

function resolvePlaqueDetails(
  plaqueSuffix: string,
  propId: string,
): RichPropDetails | null {
  const cert = certificationEntries.find((c) => c.id === plaqueSuffix);
  if (!cert) return null;

  const siblingPlaques: RelatedPropShortcut[] = certificationEntries
    .filter((c) => c.id !== cert.id)
    .map((c) => ({
      propId: `plaque-${c.id}`,
      label: c.brand,
    }));

  const brandWebsiteMap: Record<string, PropWebsiteLink> = {
    'Epic Games': {
      label: 'Epic Games Learning',
      domain: 'dev.epicgames.com',
      url: 'https://dev.epicgames.com/community/unreal-engine/learning',
    },
    Unity: {
      label: 'Unity Learn Pathway',
      domain: 'learn.unity.com',
      url: 'https://learn.unity.com/',
    },
    Google: {
      label: 'Google UX Design Certificate',
      domain: 'grow.google',
      url: 'https://grow.google/certificates/ux-design/',
    },
    Adobe: {
      label: 'Adobe Creative Cloud',
      domain: 'adobe.com',
      url: 'https://www.adobe.com/creativecloud.html',
    },
  };

  const brandSite = brandWebsiteMap[cert.brand];

  return {
    propId,
    eyebrow: `CERTIFICATION · ${cert.brand.toUpperCase()}`,
    title: cert.title,
    headline: `Issued by ${cert.issuer}`,
    description:
      cert.brand === 'Epic Games'
        ? 'Completed Epic Games’ official curriculum covering game design foundations, Unreal Engine production pipelines, and player-focused UX inside interactive 3D worlds.'
        : cert.brand === 'Unity'
          ? 'Verified Unity Essentials Pathway and Certified Associate Artist recognition spanning real-time asset integration, lighting, materials, and interactive scene assembly.'
          : cert.brand === 'Google'
            ? 'Google Career Certificate grounded in user research, wireframing, interaction hierarchy, and iterative usability testing, applied directly to HUDs and game flows.'
            : 'Adobe specialization in visual hierarchy, typography, brand identity systems, and cross-medium creative production.',
    studioNoteLabel: 'In My Practice',
    studioNote: cert.sculpturalSummary,
    specs: [
      { label: 'Brand', value: cert.brand },
      { label: 'Issuer', value: cert.issuer },
      { label: 'Applied To', value: 'Game Design · Visual Arts · UI/UX' },
    ],
    highlights: cert.courses,
    relevantWebsites: brandSite ? [brandSite] : undefined,
    tags: [cert.brand, cert.issuer, 'Verified Credential'],
    linkAction: {
      kind: 'resume',
      label: 'View Full Resume',
    },
    relatedProps: siblingPlaques,
  };
}

/**
 * Resolves rich, grounded editorial details for any clickable 3D object or station in the studio.
 */
export function getRichPropDetails(info: InspectedPropInfo): RichPropDetails {
  const { propId } = info;

  // 1. Non-snap 3D hobby stations (Gaming, NAS, Electronics, Piano, 3D Printing, etc.)
  if (propId.startsWith('station-')) {
    const stationId = propId.slice('station-'.length) as HobbyId;
    const stationDetails = resolveStationPropDetails(stationId, propId);
    if (stationDetails) return stationDetails;
  }

  // 2. Academic Certificates on the upper-right rack
  if (propId.startsWith('cert-')) {
    const certDetails = resolveCertificateDetails(
      propId.slice('cert-'.length),
      propId,
    );
    if (certDetails) return certDetails;
  }

  // 3. Brand Certification Plaques on the upper-right rack
  if (propId.startsWith('plaque-')) {
    const plaqueDetails = resolvePlaqueDetails(
      propId.slice('plaque-'.length),
      propId,
    );
    if (plaqueDetails) return plaqueDetails;
  }

  // 4. Individual die-cast cars inside Drawer 1
  if (info.drawerId === 1 && !propId.startsWith('drawer-')) {
    return {
      propId,
      eyebrow: info.category || 'DRAWER 1 · DIE-CAST ARCHIVE',
      title: info.title,
      headline: info.subtitle,
      description:
        'I keep these 1:64 die-cast miniatures as physical form references. Studying their stance, proportions, and bold racing liveries under real light feeds straight into my vehicle sketches and combat-racing design work like Death Race.',
      specs: [
        { label: 'Study Focus', value: 'Proportion · Silhouette · Livery' },
        { label: 'Applied To', value: 'Vehicle Concept Art & Combat-Racing' },
      ],
      tags: ['Vehicle Silhouette', 'Automotive Form', 'Concept Reference'],
      linkAction: {
        kind: 'subpage',
        label: 'Explore Game Design Work',
        url: PORTFOLIO_GAME_DESIGN_URL,
        title: 'Game Design Portfolio | deendesigns.in',
      },
      relatedProps: [{ propId: 'drawer-1', label: 'All Drawer 1 Cars' }],
    };
  }

  // 5. Static rich catalog for all individual desk, shelf, wall, hardware, and drawer props
  const staticEntry = STATIC_PROP_DETAILS[propId];
  if (staticEntry) {
    return {
      propId,
      ...staticEntry,
    };
  }

  // 6. Clean fallback for any newly added registered 3D object
  return {
    propId,
    eyebrow: info.category || 'CREATIVE PRACTICE',
    title: info.title,
    headline: info.subtitle || 'Part of my multidisciplinary creative workflow.',
    description:
      info.subtitle ||
      'Every piece in this workspace connects back to my practice across game design, concept art, traditional painting, and UI/UX.',
    specs: [{ label: 'Practice', value: 'Game Design · Visual Arts · UI/UX' }],
    tags: [info.category || 'Studio Prop'],
    linkAction: {
      kind: 'subpage',
      label: 'Explore Portfolio',
      url:
        propId.includes('art') || propId.includes('paint')
          ? PORTFOLIO_VISUAL_DESIGN_URL
          : propId.includes('git') || propId.includes('nas')
            ? PORTFOLIO_GITHUB_REPO_URL
            : PORTFOLIO_BASE_URL,
      title: 'Deen Designs | Portfolio',
    },
    relatedProps: [],
  };
}
