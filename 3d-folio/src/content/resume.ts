import { certificationEntries } from './certifications';
import { educationEntries } from './education';
import { experienceEntries } from './experience';
import {
  PORTFOLIO_BASE_URL,
  PORTFOLIO_GAME_DESIGN_URL,
  PORTFOLIO_GITHUB_REPO_URL,
  PORTFOLIO_RESUME_URL,
  PORTFOLIO_VISUAL_DESIGN_URL,
  featuredProjects,
} from './featuredProjects';

export interface SkillGroup {
  category: 'Game Design' | 'Software & Tools';
  items: string[];
}

export const resumeSkills: SkillGroup[] = [
  {
    category: 'Game Design',
    items: [
      'Game Design',
      'Level Design',
      'Game Balancing',
      'AI Behaviour & Algorithms',
      'Playtesting & User Research',
      'UI & UX',
    ],
  },
  {
    category: 'Software & Tools',
    items: [
      'Unity',
      'Unreal Engine',
      'Maya & 3ds Max',
      'Figma',
      'Adobe Creative Suite',
      'Git',
    ],
  },
];

export const stationSkillsMap: Record<string, string[]> = {
  monitor: [
    'Game Design',
    'Level Design',
    'Game Balancing',
    'AI Behaviour & Algorithms',
    'Playtesting & User Research',
    'UI & UX',
    'Unity',
    'Unreal Engine',
  ],
  painting: [
    'UI & UX',
    'Adobe Creative Suite',
    'Figma',
    'Visual Storytelling',
    'Colour Theory & Typography',
  ],
  digitalpainting: [
    'Digital Painting & Concept Art',
    'Procreate & iPad Pro',
    'Environment Colour Keys',
    'Character & Lighting Studies',
    'Visual Storytelling',
  ],
  gaming: [
    'Game Design',
    'Level Design',
    'Game Balancing',
    'AI Behaviour & Algorithms',
    'Playtesting & User Research',
    'Unity',
    'Unreal Engine',
  ],
  selfhosting: [
    'Git',
    'Personal NAS Storage',
    'Self-Hosted Workspace',
    'PC Hardware Maintenance',
  ],
  electronics: [
    'AI Behaviour & Algorithms',
    'Embedded Prototyping',
    'Hardware Telemetry',
    'Git',
  ],
  photography: [
    'Visual Composition',
    'Lighting & Framing',
    'Adobe Creative Suite',
    'UI & UX',
  ],
  piano: [
    'Dynamic Sound Design',
    'Interactive Match Audio',
    'MIDI Composition',
    'Game Feel & Pacing',
  ],
  printing: [
    'Maya & 3ds Max',
    '3D Blockouts & Prototyping',
    'Additive Manufacturing',
    'Spatial Design',
  ],
  contact: [
    'Game Design & Systems',
    'Level Design & Worldbuilding',
    'Visual Arts & Direction',
    'Full-Time & Collaborative Roles',
  ],
};

export interface SocialLinkEntry {
  id: string;
  label: string;
  handle: string;
  url: string;
}

export const contactDetails = {
  phone: '+91-7448508689',
  phoneDisplay: '+91 74485 08689',
  phoneHref: 'tel:+917448508689',
  email: 'deen.dinesh.mail@gmail.com',
  emailHref: 'mailto:deen.dinesh.mail@gmail.com',
  academicEmail: 'dinesh_a@nid.edu',
  academicEmailHref: 'mailto:dinesh_a@nid.edu',
  location: 'Bengaluru / Chennai, India',
  socials: [
    {
      id: 'website',
      label: 'Portfolio',
      handle: 'deendesigns.in',
      url: 'https://deendesigns.in',
    },
    {
      id: 'behance',
      label: 'Behance',
      handle: 'behance.net/deendinesh',
      url: 'https://www.behance.net/deendinesh',
    },
    {
      id: 'github',
      label: 'GitHub',
      handle: 'github.com/deeneyyy',
      url: 'https://github.com/deeneyyy',
    },
    {
      id: 'itch',
      label: 'Itch.io',
      handle: 'deendinesh.itch.io',
      url: 'https://deendinesh.itch.io',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@deen_eyy',
      url: 'https://www.instagram.com/deen_eyy/',
    },
  ] satisfies SocialLinkEntry[],
};

export const resumeProfile = {
  name: 'Dinesh A (Deen)',
  title: 'Game Designer & Visual Artist',
  headline: 'Building worlds. Designing experiences.',
  subheadline:
    'Master of Design in Game Design (NID Bengaluru) · Bachelor of Fine Arts (GCFA Chennai)',
  workshopMotto: 'I FIX MY OWN PC',
  contact: contactDetails,
  links: {
    portfolioHome: PORTFOLIO_BASE_URL,
    gameDesignWork: PORTFOLIO_GAME_DESIGN_URL,
    visualDesignWork: PORTFOLIO_VISUAL_DESIGN_URL,
    resumePage: PORTFOLIO_RESUME_URL,
    githubRepo: PORTFOLIO_GITHUB_REPO_URL,
  },
  education: educationEntries,
  certifications: certificationEntries,
  experience: experienceEntries,
  featuredProjects,
  skills: resumeSkills,
};

