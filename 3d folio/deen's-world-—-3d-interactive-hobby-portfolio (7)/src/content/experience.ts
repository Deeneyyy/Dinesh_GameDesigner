export interface ExperienceEntry {
  id: string;
  organization: string;
  role: string;
  engagementType: 'Internship' | 'Freelance' | 'Graphic Design Project';
  location?: string;
  startDate: string;
  endDate: string;
  periodLabel: string;
  summary: string;
  highlights: string[];
  physicalProps: string[];
  relatedStationIds: string[];
}

/**
 * Verified professional experience and graphic design projects from Dinesh A's resume.
 */
export const experienceEntries: ExperienceEntry[] = [
  {
    id: 'exp-terrabyte',
    organization: 'Terrabyte Technologies',
    role: 'Game Designer Intern',
    engagementType: 'Internship',
    location: 'Bengaluru',
    startDate: 'January 2025',
    endDate: 'May 2025',
    periodLabel: 'Jan 2025 – May 2025',
    summary:
      'Designed core gameplay systems, tactical AI behaviours, entry/UX flows, and dynamic match audio across a mobile soccer game (Pro Football) and a combat racing title (Death Race).',
    highlights: [
      'Contributed to a mobile soccer game and a combat racing game.',
      'Authored game flows, FTUE onboarding, and UX wireframes.',
      'Tuned gameplay balancing, difficulty curves, and race/match pacing.',
      'Designed enemy AI behaviour patterns, state machines, and decision algorithms.',
      'Constructed game levels, track layouts, and core gameplay loops.',
      'Directed a dynamic sound design system for the soccer match experience.',
      'Conducted motion-matching animation quality checks and playtest iterations.',
    ],
    physicalProps: [
      'Miniature soccer tactics pitch board (4-3-3 lane logic)',
      'Miniature combat racing vehicle model',
      'Level layout & enemy AI state diagram sheets',
      'Gameplay balancing chart',
    ],
    relatedStationIds: ['monitor', 'gaming', 'piano'],
  },
  {
    id: 'exp-eduzo',
    organization: 'Eduzo',
    role: 'Graphics & Visual Designer (Freelance)',
    engagementType: 'Freelance',
    location: 'Chennai',
    startDate: 'September 2024',
    endDate: 'September 2025',
    periodLabel: 'Sep 2024 – Sep 2025',
    summary:
      'Delivered complete visual design, playful interface architecture, UX flows, and custom icon systems for an interactive children’s educational game.',
    highlights: [
      'Complete visual design and UI system for an educational game.',
      'End-to-end UX flows tailored for young learners.',
      'Custom game visual assets, illustrated learning cards, and character elements.',
      'Cohesive iconography and modular interface components.',
    ],
    physicalProps: [
      'Illustrated learning cards & educational UI wireframe sheets',
      'Colourful icon specimen card',
    ],
    relatedStationIds: ['monitor', 'painting', 'gaming'],
  },
  {
    id: 'exp-upsc',
    organization: 'Union Public Service Commission (UPSC)',
    role: 'Graphic Design Project',
    engagementType: 'Graphic Design Project',
    startDate: 'January 2024',
    endDate: 'January 2025',
    periodLabel: 'Jan 2024 – Jan 2025',
    summary:
      'Developed visual identity systems, logo concepts, typographic layouts, and publication prototypes for official institutional communications.',
    highlights: [
      'Logo development and formal emblem explorations.',
      'Visual identity standards and typographic grids.',
      'Design and rapid prototyping for print and digital publication.',
      'Government-related publication and visual communication materials.',
    ],
    physicalProps: [
      'Publication layout sheets & typography specimen boards',
      'Logo development sketch sheets',
    ],
    relatedStationIds: ['painting', 'photography'],
  },
  {
    id: 'exp-kvic',
    organization: 'Khadi and Village Industries Commission (KVIC)',
    role: 'Graphic Design Project',
    engagementType: 'Graphic Design Project',
    startDate: 'January 2023',
    endDate: 'January 2024',
    periodLabel: 'Jan 2023 – Jan 2024',
    summary:
      'Conceptualized brand identity systems, colour palettes, and national-level campaign visual assets rooted in Indian craft heritage.',
    highlights: [
      'Logo conceptualization and iterative symbol refinement.',
      'Typography and expressive display lettering.',
      'Applied colour theory and heritage swatch systems.',
      'Brand identity guidelines and visual assets for national-level campaigns.',
    ],
    physicalProps: [
      'Logo sketchbook & colour swatch deck',
      'Branding presentation sheets',
    ],
    relatedStationIds: ['painting', 'photography'],
  },
];
