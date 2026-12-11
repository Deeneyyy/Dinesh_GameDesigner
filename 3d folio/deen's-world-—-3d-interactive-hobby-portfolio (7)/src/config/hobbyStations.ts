import {
  PORTFOLIO_BASE_URL,
  PORTFOLIO_GAME_DESIGN_URL,
  PORTFOLIO_GITHUB_REPO_URL,
  PORTFOLIO_VISUAL_DESIGN_URL,
  allRepositoryProjects,
} from '../content/featuredProjects';
import { stationSkillsMap } from '../content/resume';

export type HobbyId =
  | 'monitor'
  | 'painting'
  | 'digitalpainting'
  | 'gaming'
  | 'selfhosting'
  | 'electronics'
  | 'photography'
  | 'piano'
  | 'printing'
  | 'contact';

export type EditorialSide = 'left' | 'right' | 'center';

export type HobbyProjectItem = {
  title: string;
  category: string;
  year: string;
  description: string;
  url: string;
};

export type HobbyStation = {
  id: HobbyId;
  index: number; // 1 to 10
  name: string;
  shortLabel: string;
  editorialHeadline: string;
  tagline: string;
  description: string;
  interestWhy: string;
  approachHow: string;
  accentColor: string;
  categoryMeta: string;
  /** Which side of the desktop screen the 3D object sits on */
  objectSide: 'left' | 'right';
  /** Which side of the desktop screen the editorial panel is anchored to (opposite of objectSide) */
  panelSide: 'left' | 'right';
  focusObject: string;
  zoomMin: number;
  zoomMax: number;
  featuredProject: {
    title: string;
    year: string;
    specs: string;
    summary: string;
  };
  projects: HobbyProjectItem[];
  skills: string[];
  experienceNote?: {
    role: string;
    organization: string;
    period: string;
    detail: string;
  };
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  fov: number;
  /** Horizontal slow-pan amplitude (in meters) for wide objects in isolated view */
  panAmplitude?: number;
  url: string;
};

/**
 * Configurable dictionary for hobby interest exploration links (`EXPLORE THIS INTEREST ↗`).
 */
export const hobbyLinks: Record<HobbyId, string> = {
  monitor: PORTFOLIO_GAME_DESIGN_URL,
  painting: PORTFOLIO_VISUAL_DESIGN_URL,
  digitalpainting: PORTFOLIO_VISUAL_DESIGN_URL,
  gaming: `${PORTFOLIO_BASE_URL}/work.html`,
  selfhosting: PORTFOLIO_GITHUB_REPO_URL,
  electronics: `${PORTFOLIO_BASE_URL}/octophase.html`,
  photography: `${PORTFOLIO_BASE_URL}/sightrail.html`,
  piano: `${PORTFOLIO_BASE_URL}/pro-football.html`,
  printing: `${PORTFOLIO_BASE_URL}/toyland-tussle.html`,
  contact: `${PORTFOLIO_BASE_URL}/resume.html`,
};

/**
 * Room & Furniture reference constants (in meters):
 * - Room interior: 4.0m (X: -2.0 to +2.0) x 3.5m (Z: -1.75 to +1.75)
 * - Floor top surface: Y = 0.0
 * - Continuous L-Shaped Desk top surface: Y = 0.76
 * - Wall-Mounted Hobby Rack above back desk:
 *   - Lower shelf top surface: Y = 1.32
 *   - Upper shelf top surface: Y = 1.78
 */
export const ROOM_CONSTANTS = {
  width: 3.2,
  depth: 2.8,
  wallHeight: 2.48,
  floorY: 0.0,
  deskTopY: 0.76,
  rackLowerShelfY: 1.40,
  rackUpperShelfY: 1.78,
  rackTopShelfY: 2.16,
} as const;

export const HOBBY_STATIONS: HobbyStation[] = [
  {
    id: 'monitor',
    index: 1,
    name: 'Game Design Portfolio',
    shortLabel: 'PORTFOLIO',
    editorialHeadline: 'Interactive Game Design OS & Case Studies',
    tagline:
      'Primary workstation gateway to shipped game systems, AI architecture, and level design deconstructions.',
    description:
      'This studio monitor runs my interactive Game Design OS. Enter the workspace to inspect detailed case studies for Pro Football, Death Race, Toyland Tussle, and De Dust 2 Analysis & Custom Map.',
    interestWhy:
      'Game design sits at the intersection of systems architecture, spatial psychology, and tactile player feedback.',
    approachHow:
      'I prototype core loops early, map AI state machines and sightlines mathematically, and refine feel through structured playtesting.',
    accentColor: '#89917A',
    categoryMeta: 'PRIMARY GATEWAY · VIRTUAL GAME DESIGN OS',
    objectSide: 'left',
    panelSide: 'right',
    focusObject: 'MonitorInteractiveScreen',
    zoomMin: 0.55,
    zoomMax: 1.85,
    featuredProject: {
      title: 'Pro Football, Death Race, Toyland Tussle & De Dust 2',
      year: '2023–2025',
      specs: 'Gameplay Systems · Tactical AI · Level Design · UX Flows',
      summary:
        'Four flagship case studies spanning connected football match logic, combat racing balancing, arena level design, and competitive map deconstruction.',
    },
    projects: allRepositoryProjects.gaming,
    skills: stationSkillsMap.monitor,
    experienceNote: {
      role: 'Game Designer Intern',
      organization: 'Terrabyte Technologies, Bengaluru',
      period: 'Jan 2025 – May 2025',
      detail:
        'Designed match systems, enemy AI state diagrams, track layouts, dynamic crowd sound, and playtest balancing.',
    },
    position: [-0.56, ROOM_CONSTANTS.deskTopY, -0.96],
    rotation: [0, Math.PI * 0.08, 0],
    scale: [1, 1, 1],
    cameraPosition: [-0.3436, 1.105, -0.1171],
    cameraTarget: [-0.5570, 1.105, -0.9484],
    fov: 28,
    panAmplitude: 0,
    url: hobbyLinks.monitor,
  },
  {
    id: 'painting',
    index: 2,
    name: 'Painting & Visual Arts',
    shortLabel: 'PAINTING',
    editorialHeadline: 'Colour, tonal composition, and visual identity.',
    tagline:
      'Fine art foundations shaping environment mood, readability, and illustrated interfaces.',
    description:
      'Trained in traditional painting during my Bachelor of Fine Arts at the Government College of Fine Arts, Chennai, easel work remains where I study value hierarchy, brushwork, and colour temperature.',
    interestWhy:
      'What draws me to painting is how a disciplined three-value tonal structure and warm-against-cool colour relationships can establish mood before a viewer reads a single detail.',
    approachHow:
      'I work from small thumbnail colour keys and tactile acrylic studies on canvas, translating those compositional principles directly into game worldbuilding, UI card systems, and visual identity design.',
    accentColor: '#89917A',
    categoryMeta: 'FINE ARTS · COLOUR THEORY & COMPOSITION',
    objectSide: 'left',
    panelSide: 'right',
    focusObject: 'PaintingStation',
    zoomMin: 0.65,
    zoomMax: 2.1,
    featuredProject: {
      title: 'Tonal Studies & Visual Worldbuilding',
      year: '2016–2025',
      specs: 'Acrylic on Linen · Colour Scripting · Visual Identity',
      summary:
        'Bridging traditional easel painting with graphic identity systems and game environment colour scripts.',
    },
    projects: [],
    skills: stationSkillsMap.painting,
    position: [-1.20, ROOM_CONSTANTS.deskTopY, 0.16],
    rotation: [0, Math.PI * 0.36, 0],
    scale: [1.1, 1.1, 1.1],
    // Framed between left section title rail and right description panel (NDC_x ≈ -0.36, NDC_y ≈ 0.0)
    cameraPosition: [0.28, 1.48, 0.74],
    cameraTarget: [-1.05, 0.99, -0.05],
    fov: 30,
    panAmplitude: 0.09,
    url: hobbyLinks.painting,
  },
  {
    id: 'digitalpainting',
    index: 3,
    name: 'Digital Painting',
    shortLabel: 'DIGITAL ART',
    editorialHeadline: 'Where my digital visual ideas take shape.',
    tagline:
      'Digital illustration, concept art, and visual studies in Photoshop and Procreate.',
    description:
      'This is where a lot of my visual ideas take shape. I use Photoshop and Procreate for digital illustration, ranging from environment concepts and character design to still-life studies and lighting exercises that keep my fundamentals sharp.',
    interestWhy:
      'Working digitally lets me iterate quickly on mood, composition, and directional light without losing the painterly discipline I built on canvas.',
    approachHow:
      'I block in rough values and silhouettes first, then refine color scripts, surface lighting, and character details in Procreate and Photoshop.',
    accentColor: '#89917A',
    categoryMeta: 'DIGITAL PAINTING FOLIO · IPAD PRO & APPLE PENCIL',
    objectSide: 'left',
    panelSide: 'right',
    focusObject: 'DigitalPaintingStation',
    zoomMin: 0.55,
    zoomMax: 1.95,
    featuredProject: {
      title: 'Environment Keyframes & Procreate Colour Scripts',
      year: '2021–2025',
      specs: 'iPad Pro 12.9" · Apple Pencil · Procreate Concept Folio',
      summary:
        'Digital environment speedpaints, level lighting scripts, and character silhouette studies.',
    },
    projects: [],
    skills: stationSkillsMap.digitalpainting,
    position: [-1.14, ROOM_CONSTANTS.deskTopY, -0.34],
    rotation: [0, Math.PI * 0.28, 0],
    scale: [1.15, 1.15, 1.15],
    // Framed between left section title rail and right description panel (NDC_x ≈ -0.36, NDC_y ≈ 0.02)
    cameraPosition: [-0.46, 1.06, -0.02],
    cameraTarget: [-1.03, 0.85, -0.43],
    fov: 26,
    panAmplitude: 0.04,
    url: hobbyLinks.digitalpainting,
  },
  {
    id: 'gaming',
    index: 4,
    name: 'Gaming & Systems Craft',
    shortLabel: 'GAMING',
    editorialHeadline: 'Studying level pacing, mechanics, and player feel.',
    tagline:
      'How playing tactical, indie, and action games sharpens my game design instincts.',
    description:
      'Playing closely is part of how I design. I break down level pacing, combat loops, tactical AI, and moment-to-moment player feel across indie and competitive titles, then carry those lessons straight into my own Unity prototypes and systems docs.',
    interestWhy:
      'I pay close attention to why a control scheme feels responsive, how encounters build tension, and what makes a rule set stay fair under pressure.',
    approachHow:
      'I sketch core loops, economy curves, and AI state flows on paper, then test how small mechanical tweaks shift player decisions during playtests.',
    accentColor: '#89917A',
    categoryMeta: 'GAMEPLAY SYSTEMS · CONTROLLER FEEL & AI',
    objectSide: 'left',
    panelSide: 'right',
    focusObject: 'GamingStation',
    zoomMin: 0.6,
    zoomMax: 2.0,
    featuredProject: {
      title: 'Tactical AI & Combat Loop Deconstruction',
      year: '2025',
      specs: '4-3-3 Role Logic · Adaptive AI · Input Responsiveness',
      summary:
        'Hands-on systems analysis balancing opponent pressure, passing lanes, and combat pickups.',
    },
    projects: [],
    skills: stationSkillsMap.gaming,
    position: [-0.52, ROOM_CONSTANTS.deskTopY, -0.84],
    rotation: [0, Math.PI * 0.1, 0],
    scale: [1, 1, 1],
    // Framed between left section title rail and right description panel with slow pan across wide desk mat
    cameraPosition: [0.02, 1.71, 0.75],
    cameraTarget: [-0.24, 0.82, -0.85],
    fov: 30,
    panAmplitude: 0.16,
    url: hobbyLinks.gaming,
  },
  {
    id: 'selfhosting',
    index: 5,
    name: 'NAS & Self-Hosting',
    shortLabel: 'SELF-HOSTING',
    editorialHeadline: 'Keeping heavy game builds and art archives local-first.',
    tagline:
      'Self-hosted storage for Unity projects, 3D scenes, raw photos, and versioned assets.',
    description:
      'Working across game engines, 3D sculpting, video edits, and raw photography generates huge project folders fast. I run my own local storage workflow to version Unity and Unreal builds, back up Blender and Maya assets, and keep every archive accessible without cloud lock-in.',
    interestWhy:
      'Owning my archive means I can revisit old prototypes, texture libraries, and PSD layers instantly without waiting on slow uploads or storage limits.',
    approachHow:
      'I organize active builds across local RAID backups and portable drives so switching between concept art, 3D modeling, and engine testing stays fast and dependable.',
    accentColor: '#89917A',
    categoryMeta: 'LOCAL INFRASTRUCTURE · 4-BAY PERSONAL NAS',
    objectSide: 'left',
    panelSide: 'right',
    focusObject: 'PersonalNasStation',
    zoomMin: 0.55,
    zoomMax: 1.9,
    featuredProject: {
      title: 'Personal Studio NAS & Local-First Asset Archive',
      year: '2025',
      specs: '4-Bay Desktop NAS · External HDDs & NVMe SSD · Gigabit LAN',
      summary:
        'Self-maintained local storage and workstation hardware care keeping creative projects independent.',
    },
    projects: [],
    skills: stationSkillsMap.selfhosting,
    position: [1.28, ROOM_CONSTANTS.floorY, -0.78],
    rotation: [0, -Math.PI * 0.10, 0],
    scale: [1.0, 1.0, 1.0],
    // Framed cleanly beneath the right wing of the L-desk between the left title rail and right panel
    cameraPosition: [1.70, 0.54, 0.24],
    cameraTarget: [1.44, 0.11, -0.79],
    fov: 29,
    panAmplitude: 0.07,
    url: hobbyLinks.selfhosting,
  },
  {
    id: 'electronics',
    index: 6,
    name: 'Arduino & ESP Electronics',
    shortLabel: 'ARDUINO / ESP',
    editorialHeadline: 'Prototyping physical interactions beyond the screen.',
    tagline:
      'Tactile input experiments, micro-displays, and hands-on microcontroller tinkering.',
    description:
      'I like testing how interaction feels when it leaves the screen. Using ESP32 and Arduino boards, I wire small breadboard prototypes like custom switches, rotary controls, and compact OLED readouts to explore physical feedback and playful hardware interfaces.',
    interestWhy:
      'Working with real switches, sensors, and micro-displays sharpens my intuition for clear state feedback and tangible cause-and-effect.',
    approachHow:
      'I write compact C++ prototypes to link physical inputs with live readouts, treating hardware tinkering as another sandbox for interaction design.',
    accentColor: '#89917A',
    categoryMeta: 'PHYSICAL COMPUTING · ESP32 & ARDUINO',
    objectSide: 'left',
    panelSide: 'right',
    focusObject: 'ElectronicsStation',
    zoomMin: 0.55,
    zoomMax: 1.85,
    featuredProject: {
      title: 'Embedded Sensor & Controller Prototypes',
      year: '2024–2025',
      specs: 'ESP32 · I2C OLED Display · Tactile Switches',
      summary:
        'Exploring how physical switches and microcontroller state machines translate into playful interactive systems.',
    },
    projects: [],
    skills: stationSkillsMap.electronics,
    position: [-0.22, ROOM_CONSTANTS.rackTopShelfY, -1.22],
    rotation: [0, 0, 0],
    scale: [0.74, 0.74, 0.74],
    // Framed between left section title rail and right description panel with slow pan across workbench mat
    cameraPosition: [0.09, 2.58, -0.26],
    cameraTarget: [-0.06, 2.19, -1.22],
    fov: 28,
    panAmplitude: 0.09,
    url: hobbyLinks.electronics,
  },
  {
    id: 'photography',
    index: 7,
    name: 'Photography & Framing',
    shortLabel: 'PHOTOGRAPHY',
    editorialHeadline: 'Framing everyday light, texture, and mood.',
    tagline:
      'Spontaneous DSLR and mobile photography graded in Adobe Lightroom.',
    description:
      'I love stepping away from the screen to capture moments, textures, and compositions that catch my eye. I shoot on both DSLR and mobile, then bring those frames into Adobe Lightroom to color-grade and shape the mood to match what I saw.',
    interestWhy:
      'Observing real-world light, shadow falloff, and natural contrast directly sharpens how I frame virtual cameras and light environments in my game and concept work.',
    approachHow:
      'I look for quiet geometry, candid framing, and strong tonal separation on location, then dial in colour temperature and atmosphere in Lightroom.',
    accentColor: '#89917A',
    categoryMeta: 'OPTICAL FRAMING · PRIME LENSES & LIGHT',
    objectSide: 'left',
    panelSide: 'right',
    focusObject: 'PhotographyStation',
    zoomMin: 0.55,
    zoomMax: 1.85,
    featuredProject: {
      title: 'Prime Lens Composition & Lighting Studies',
      year: '2023–2025',
      specs: '35mm & 85mm Prime Glass · Chiaroscuro Lighting',
      summary:
        'Observational photography studies shaping how players read space and mood inside 3D levels.',
    },
    projects: [],
    skills: stationSkillsMap.photography,
    position: [-0.80, ROOM_CONSTANTS.rackUpperShelfY, -1.20],
    rotation: [0, -Math.PI * 0.06, 0],
    scale: [1, 1, 1],
    // Framed between left section title rail and right description panel
    cameraPosition: [-0.42, 2.16, -0.31],
    cameraTarget: [-0.65, 1.85, -1.19],
    fov: 28,
    panAmplitude: 0.05,
    url: hobbyLinks.photography,
  },
  {
    id: 'piano',
    index: 8,
    name: 'Piano & Sound Design',
    shortLabel: 'PIANO',
    editorialHeadline: 'Sketching musical motifs and reactive game audio.',
    tagline:
      'Exploring rhythm, emotional tempo, and sound design alongside visual craft.',
    description:
      'I use the keyboard to sketch simple musical motifs and test how audio shapes the pacing of a scene. Whether improvising chords or layering reactive match audio and combat cues, sound helps me feel the rhythm of a game before players notice it consciously.',
    interestWhy:
      'Audio carries huge emotional weight in interactive spaces, building tension, telegraphing danger, and rewarding timing without adding visual clutter.',
    approachHow:
      'I start with rough chord progressions to find a project’s mood, then map out event-driven sound cues that respond to live gameplay states.',
    accentColor: '#89917A',
    categoryMeta: 'INTERACTIVE AUDIO · MIDI & SOUND DESIGN',
    objectSide: 'left',
    panelSide: 'right',
    focusObject: 'PianoStation',
    zoomMin: 0.65,
    zoomMax: 2.1,
    featuredProject: {
      title: 'Dynamic Match Audio & Instrumental Sketches',
      year: '2025',
      specs: 'Reactive Crowd Audio · Combat SFX · MIDI Etudes',
      summary:
        'Connecting player actions and match tension to layered sound cues alongside instrumental improvisations.',
    },
    projects: [],
    skills: stationSkillsMap.piano,
    position: [0.88, ROOM_CONSTANTS.deskTopY, -0.80],
    rotation: [0, 0, 0],
    scale: [1.02, 1.02, 1.02],
    // Framed between left section title rail and right description panel with slow horizontal camera pan across keys
    cameraPosition: [0.91, 1.54, 0.70],
    cameraTarget: [1.14, 0.80, -0.78],
    fov: 30,
    panAmplitude: 0.15,
    url: hobbyLinks.piano,
  },
  {
    id: 'printing',
    index: 9,
    name: '3D Printing & Maquettes',
    shortLabel: '3D PRINTING',
    editorialHeadline: 'Bringing 3D sculpts and level blockouts into the real world.',
    tagline:
      'Testing proportion, silhouette, and form from Blender, Maya, and ZBrush.',
    description:
      'Sometimes a flat screen hides proportion issues that jump out the moment you hold a form in your hand. I take models from Blender, Autodesk Maya, and ZBrush and print quick physical maquettes, level blockouts, and custom parts to inspect silhouettes from every angle.',
    interestWhy:
      'Turning digital geometry into something tangible bridges my fine arts sensibility with 3D modeling and spatial game design.',
    approachHow:
      'I prep clean manifold meshes, run fast test prints, and refine silhouette readability and scale before taking assets further in production.',
    accentColor: '#89917A',
    categoryMeta: 'ADDITIVE MANUFACTURING · COREXY & CAD',
    objectSide: 'left',
    panelSide: 'right',
    focusObject: 'PrinterStation',
    zoomMin: 0.6,
    zoomMax: 2.0,
    featuredProject: {
      title: 'Physical Maquettes & Custom Desk Enclosures',
      year: '2024–2025',
      specs: '0.16mm Layer Height · Multi-Spool PLA · Maya & 3ds Max',
      summary:
        'Bringing 3D digital topology into the physical studio to test silhouette readability and tactile form.',
    },
    projects: [],
    skills: stationSkillsMap.printing,
    position: [-0.12, ROOM_CONSTANTS.rackLowerShelfY, -1.245],
    rotation: [0, 0, 0],
    scale: [0.86, 0.86, 0.86],
    // Framed between left section title rail and right description panel with slow pan across printer and spool rack
    cameraPosition: [0.40, 1.88, 0.02],
    cameraTarget: [0.10, 1.56, -1.25],
    fov: 30,
    panAmplitude: 0.09,
    url: hobbyLinks.printing,
  },
  {
    id: 'contact',
    index: 10,
    name: 'Get in Touch',
    shortLabel: 'CONTACT',
    editorialHeadline: 'Direct contact number, mail IDs, and social links.',
    tagline:
      'Open for game design, level design, and visual arts opportunities & collaborations.',
    description:
      'Reach out directly via phone or email, or explore my work and connect across Behance, GitHub, Itch.io, Instagram, and my portfolio.',
    interestWhy:
      'Great games and visual worlds are built through clear communication, shared curiosity, and tight interdisciplinary collaboration.',
    approachHow:
      'Whether discussing gameplay systems, level design roles, or visual direction, you can reach me directly through the contact details and social channels below.',
    accentColor: '#0D9494',
    categoryMeta: 'DIRECT LINE · VOICE, MAIL & SOCIALS',
    objectSide: 'left',
    panelSide: 'right',
    focusObject: 'ContactTelephoneStation',
    zoomMin: 0.55,
    zoomMax: 1.95,
    featuredProject: {
      title: 'Dinesh A (Deen) | Game Designer & Visual Artist',
      year: '2025',
      specs: '+91 74485 08689 · deen.dinesh.mail@gmail.com · dinesh_a@nid.edu',
      summary:
        'Direct studio contact card, academic & personal mail IDs, and verified social profiles.',
    },
    projects: [],
    skills: stationSkillsMap.contact,
    position: [-0.98, ROOM_CONSTANTS.deskTopY, 0.70],
    rotation: [0, Math.PI * 0.28, 0],
    scale: [0.96, 0.96, 0.96],
    // Framed between left section title rail and right description panel (NDC_x ≈ -0.36, NDC_y ≈ 0.02)
    cameraPosition: [-0.30, 1.06, 1.02],
    cameraTarget: [-0.87, 0.85, 0.61],
    fov: 26,
    panAmplitude: 0.04,
    url: hobbyLinks.contact,
  },
];

/** The secondary hobby stations (excluding the primary Monitor portfolio gateway) */
export const SECONDARY_HOBBY_STATIONS = HOBBY_STATIONS.filter(
  (s) => s.id !== 'monitor',
);

export const TOTAL_HOBBY_STATIONS = HOBBY_STATIONS.length;

export const HOBBY_STATION_MAP: Record<HobbyId, HobbyStation> =
  HOBBY_STATIONS.reduce(
    (acc, station) => {
      acc[station.id] = station;
      return acc;
    },
    {} as Record<HobbyId, HobbyStation>,
  );

