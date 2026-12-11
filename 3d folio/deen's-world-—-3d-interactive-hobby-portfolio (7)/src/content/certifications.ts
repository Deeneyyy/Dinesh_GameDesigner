export interface CertificationEntry {
  id: string;
  brand: 'Google' | 'Epic Games' | 'Unity' | 'Adobe';
  title: string;
  issuer: string;
  courses?: string[];
  displayType: 'plaque' | 'badge';
  accentHex: string;
  logoUrl?: string;
  sculpturalSummary: string;
}

/**
 * Verified professional learning & brand recognition credentials from Dinesh A's portfolio.
 * Rendered as 3 sculptural 3D brand display pieces on plinths (Google, Epic Games, Unity)
 * on the studio shelf.
 */
export const certificationEntries: CertificationEntry[] = [
  {
    id: 'cert-google-ux',
    brand: 'Google',
    title: 'Foundations of User Experience (UX) Design (Google)',
    issuer: 'Google Career Certificates',
    displayType: 'plaque',
    accentHex: '#89917A',
    logoUrl: '/assets/aistudio/google-icon-logo-svgrepo-com_6d399ca0.svg',
    sculpturalSummary:
      'I apply these UX research, wireframing, and usability fundamentals directly to game HUDs, menu flows, and interactive product interfaces.',
  },
  {
    id: 'cert-epic-unreal',
    brand: 'Epic Games',
    title: 'Game Design & Unreal Engine Curriculum (Epic Games)',
    issuer: 'Epic Games',
    courses: [
      'Introduction to Game Design',
      'Unreal Engine Fundamentals',
      'User Experience in Game Design',
    ],
    displayType: 'plaque',
    accentHex: '#F2EBDD',
    logoUrl: '/assets/aistudio/epic-games-svgrepo-com_692ab937.svg',
    sculpturalSummary:
      'Structured training across core game design principles, Unreal Engine workflows, and player-centered UX inside 3D environments.',
  },
  {
    id: 'cert-unity-artist',
    brand: 'Unity',
    title: 'Unity Essentials Pathway & Certified Associate Artist (Unity)',
    issuer: 'Unity Technologies',
    displayType: 'plaque',
    accentHex: '#B58A55',
    logoUrl: '/assets/aistudio/unity-svgrepo-com_1e475383.svg',
    sculpturalSummary:
      'Supports my day-to-day work bringing 3D assets, materials, lighting, and UI together cleanly inside playable Unity builds.',
  },
  {
    id: 'cert-adobe-graphic',
    brand: 'Adobe',
    title: 'Adobe Graphic Designer Specialization',
    issuer: 'Adobe',
    displayType: 'badge',
    accentHex: '#8B674A',
    sculpturalSummary:
      'Grounds my visual communication work across typography, layout hierarchy, brand identity, and presentation design.',
  },
];
