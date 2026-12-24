export interface EducationEntry {
  id: string;
  qualification: string;
  alternateQualification?: string;
  institution: string;
  shortInstitution: string;
  location: string;
  startDate: string;
  endDate: string;
  yearLabel: string;
  result?: string;
  distinction?: string;
  certificateModelId: string;
  prominence: 'primary' | 'secondary' | 'tertiary';
  disciplineTag: string;
}

/**
 * Verified Academic Credentials from Dinesh A's portfolio & resume.
 * Rendered as 3 physical framed certificates on the upper-right studio shelf
 * and inspectable close-up in the Certificates & Awards view.
 */
export const educationEntries: EducationEntry[] = [
  {
    id: 'm-des-game-design',
    qualification: 'Master of Design, Game Design',
    alternateQualification: 'Master of Design in Game Design (Chitkara University / NID)',
    institution: 'Chitkara University',
    shortInstitution: 'Chitkara University',
    location: 'Punjab / Bengaluru',
    startDate: '2023',
    endDate: '2025',
    yearLabel: '2023 to 2025',
    certificateModelId: 'cert_mdes_gamedesign',
    prominence: 'primary',
    disciplineTag: 'Game Design & Interactive Systems',
  },
  {
    id: 'bfa-painting',
    qualification: 'Bachelor of Fine Arts, Painting',
    institution: 'Government College of Fine Arts, Chennai',
    shortInstitution: 'Govt. College of Fine Arts, Chennai',
    location: 'Chennai',
    startDate: '2016',
    endDate: '2020',
    yearLabel: '2016 to 2020',
    distinction: 'First Class Distinction',
    result: '76.3%',
    certificateModelId: 'cert_gcfa_bfa',
    prominence: 'secondary',
    disciplineTag: 'Painting & Visual Arts',
  },
  {
    id: 'diploma-multimedia',
    qualification: 'Higher Diploma in Multimedia',
    alternateQualification: 'Diploma in Multimedia',
    institution: 'Image Creative Education',
    shortInstitution: 'Image Creative Education',
    location: 'Chennai',
    startDate: '2016',
    endDate: '2017',
    yearLabel: '2016 to 2017',
    certificateModelId: 'cert_image_multimedia',
    prominence: 'tertiary',
    disciplineTag: 'Multimedia & Visual Communication',
  },
];
