export interface ShelfBookEntry {
  title: string;
  category:
    | 'Game Design'
    | 'Game Development'
    | 'Art'
    | 'Photography'
    | 'Media'
    | 'Anime & Manga'
    | 'Film & VFX'
    | 'Technology';
  spineColor: string;
  textColor: string;
  accentColor?: string;
  volumeLabel?: string;
  height: number; // meters
  thickness: number; // meters
  depth: number; // meters
  orientation?: 'vertical' | 'tilted' | 'horizontal';
}

export interface ShelfGameCdEntry {
  title: string;
  platformTag: string;
  spineColor: string;
  accentColor: string;
  textColor: string;
  height: number;
  thickness: number;
  depth: number;
}

/**
 * Game Design, Level Architecture & Visual Arts Hardcover Books
 * Positioned on the top of the studio shelf (`topCapY = 2.10`).
 */
export const shelfBooks: ShelfBookEntry[] = [
  {
    title: 'ART OF GAME DESIGN',
    category: 'Game Design',
    spineColor: '#7A2E28',
    textColor: '#F5EFE4',
    accentColor: '#E5B85B',
    height: 0.245,
    thickness: 0.034,
    depth: 0.185,
    orientation: 'vertical',
  },
  {
    title: 'LEVEL DESIGN',
    category: 'Game Design',
    spineColor: '#2B3642',
    textColor: '#F2EBDD',
    accentColor: '#45D6C6',
    height: 0.238,
    thickness: 0.032,
    depth: 0.18,
    orientation: 'vertical',
  },
  {
    title: 'GAME FEEL',
    category: 'Game Design',
    spineColor: '#1E5E64',
    textColor: '#FAF7F2',
    accentColor: '#F2C14E',
    height: 0.232,
    thickness: 0.03,
    depth: 0.178,
    orientation: 'vertical',
  },
  {
    title: 'RULES OF PLAY',
    category: 'Game Design',
    spineColor: '#B85A34',
    textColor: '#FAF7F2',
    accentColor: '#22262E',
    height: 0.248,
    thickness: 0.036,
    depth: 0.186,
    orientation: 'vertical',
  },
  {
    title: 'THEORY OF FUN',
    category: 'Game Design',
    spineColor: '#352C26',
    textColor: '#E8D8C0',
    accentColor: '#D97B48',
    height: 0.224,
    thickness: 0.028,
    depth: 0.174,
    orientation: 'vertical',
  },
  {
    title: 'VISUAL STORYTELLING',
    category: 'Art',
    spineColor: '#8B5E3C',
    textColor: '#F5EFE4',
    accentColor: '#E5C580',
    height: 0.242,
    thickness: 0.032,
    depth: 0.182,
    orientation: 'vertical',
  },
  {
    title: 'WORLD SYSTEMS',
    category: 'Game Development',
    spineColor: '#4A5D46',
    textColor: '#F4EFE6',
    accentColor: '#D8C39E',
    height: 0.235,
    thickness: 0.031,
    depth: 0.18,
    orientation: 'vertical',
  },
  {
    title: 'COLOUR & LIGHT',
    category: 'Art',
    spineColor: '#C47D3E',
    textColor: '#1E1D1A',
    accentColor: '#FAF5EC',
    height: 0.24,
    thickness: 0.032,
    depth: 0.182,
    orientation: 'tilted',
  },
];

/**
 * Manga Tankobon Collection on the Upper-Left Shelf Cubby (`rackUpperShelfY = 1.70`):
 * Attack on Titan, One Piece, Naruto, One Punch Man, Demon Slayer, Solo Leveling,
 * Jujutsu Kaisen, Chainsaw Man, Berserk & Death Note.
 */
export const shelfMangaCollection: ShelfBookEntry[] = [
  {
    title: 'ATTACK ON TITAN',
    category: 'Anime & Manga',
    spineColor: '#7A2620',
    textColor: '#F7F2E8',
    accentColor: '#D9A84E',
    volumeLabel: '01',
    height: 0.192,
    thickness: 0.021,
    depth: 0.148,
    orientation: 'vertical',
  },
  {
    title: 'ATTACK ON TITAN',
    category: 'Anime & Manga',
    spineColor: '#5C1C18',
    textColor: '#F7F2E8',
    accentColor: '#D9A84E',
    volumeLabel: '34',
    height: 0.192,
    thickness: 0.021,
    depth: 0.148,
    orientation: 'vertical',
  },
  {
    title: 'ONE PIECE',
    category: 'Anime & Manga',
    spineColor: '#D93829',
    textColor: '#FFF8EB',
    accentColor: '#F7C942',
    volumeLabel: '01',
    height: 0.19,
    thickness: 0.021,
    depth: 0.146,
    orientation: 'vertical',
  },
  {
    title: 'ONE PIECE',
    category: 'Anime & Manga',
    spineColor: '#1E6B9E',
    textColor: '#FFF8EB',
    accentColor: '#F7C942',
    volumeLabel: '100',
    height: 0.19,
    thickness: 0.022,
    depth: 0.146,
    orientation: 'vertical',
  },
  {
    title: 'NARUTO',
    category: 'Anime & Manga',
    spineColor: '#E86A24',
    textColor: '#18181A',
    accentColor: '#FAF5EB',
    volumeLabel: '01',
    height: 0.19,
    thickness: 0.021,
    depth: 0.146,
    orientation: 'vertical',
  },
  {
    title: 'NARUTO',
    category: 'Anime & Manga',
    spineColor: '#C84B1C',
    textColor: '#FFF8EB',
    accentColor: '#F5C63C',
    volumeLabel: '72',
    height: 0.19,
    thickness: 0.021,
    depth: 0.146,
    orientation: 'vertical',
  },
  {
    title: 'ONE PUNCH MAN',
    category: 'Anime & Manga',
    spineColor: '#F2C938',
    textColor: '#1E1C1A',
    accentColor: '#C92A2A',
    volumeLabel: '01',
    height: 0.192,
    thickness: 0.021,
    depth: 0.148,
    orientation: 'vertical',
  },
  {
    title: 'ONE PUNCH MAN',
    category: 'Anime & Manga',
    spineColor: '#E0B428',
    textColor: '#1E1C1A',
    accentColor: '#C92A2A',
    volumeLabel: '02',
    height: 0.192,
    thickness: 0.021,
    depth: 0.148,
    orientation: 'vertical',
  },
  {
    title: 'DEMON SLAYER',
    category: 'Anime & Manga',
    spineColor: '#1D7A64',
    textColor: '#FAF6EE',
    accentColor: '#1A1C20',
    volumeLabel: '01',
    height: 0.19,
    thickness: 0.021,
    depth: 0.146,
    orientation: 'vertical',
  },
  {
    title: 'DEMON SLAYER',
    category: 'Anime & Manga',
    spineColor: '#22262C',
    textColor: '#45D6C6',
    accentColor: '#C9342A',
    volumeLabel: '23',
    height: 0.19,
    thickness: 0.021,
    depth: 0.146,
    orientation: 'vertical',
  },
  {
    title: 'SOLO LEVELING',
    category: 'Anime & Manga',
    spineColor: '#1B1534',
    textColor: '#5CEEFF',
    accentColor: '#8B5CF6',
    volumeLabel: '01',
    height: 0.205,
    thickness: 0.024,
    depth: 0.155,
    orientation: 'vertical',
  },
  {
    title: 'SOLO LEVELING',
    category: 'Anime & Manga',
    spineColor: '#241B46',
    textColor: '#B892FF',
    accentColor: '#3CE8DB',
    volumeLabel: '02',
    height: 0.205,
    thickness: 0.024,
    depth: 0.155,
    orientation: 'vertical',
  },
  {
    title: 'JUJUTSU KAISEN',
    category: 'Anime & Manga',
    spineColor: '#2A1B2E',
    textColor: '#FAF5EB',
    accentColor: '#E04848',
    volumeLabel: '01',
    height: 0.19,
    thickness: 0.021,
    depth: 0.146,
    orientation: 'vertical',
  },
  {
    title: 'CHAINSAW MAN',
    category: 'Anime & Manga',
    spineColor: '#D94B2B',
    textColor: '#18181A',
    accentColor: '#F4E44E',
    volumeLabel: '01',
    height: 0.19,
    thickness: 0.021,
    depth: 0.146,
    orientation: 'vertical',
  },
  {
    title: 'DEATH NOTE',
    category: 'Anime & Manga',
    spineColor: '#141518',
    textColor: '#F2EFE9',
    accentColor: '#8C1D18',
    volumeLabel: 'I',
    height: 0.204,
    thickness: 0.026,
    depth: 0.154,
    orientation: 'vertical',
  },
];

/**
 * Game Collection Cases on the Lower-Left Shelf Cubby (`rackLowerShelfY = 1.28`):
 * Gris, Rainbow Six Siege, Celeste, Hades, Hollow Knight, Need for Speed, Call of Duty, The Crew & Assassin's Creed.
 */
export const shelfGameCdCollection: ShelfGameCdEntry[] = [
  {
    title: 'GRIS',
    platformTag: 'INDIE',
    spineColor: '#D97B84',
    accentColor: '#3E8E94',
    textColor: '#FAF7F2',
    height: 0.19,
    thickness: 0.022,
    depth: 0.145,
  },
  {
    title: 'RAINBOW SIX SIEGE',
    platformTag: 'TACTICAL',
    spineColor: '#1B2028',
    accentColor: '#F2B838',
    textColor: '#FAF7F2',
    height: 0.19,
    thickness: 0.022,
    depth: 0.145,
  },
  {
    title: 'CELESTE',
    platformTag: 'COLLECTOR',
    spineColor: '#522B6E',
    accentColor: '#F04E78',
    textColor: '#FAF7F2',
    height: 0.19,
    thickness: 0.022,
    depth: 0.145,
  },
  {
    title: 'HADES',
    platformTag: 'ROGUELIKE',
    spineColor: '#8A1C16',
    accentColor: '#F2C44E',
    textColor: '#FAF7F2',
    height: 0.19,
    thickness: 0.022,
    depth: 0.145,
  },
  {
    title: 'HOLLOW KNIGHT',
    platformTag: 'INDIE',
    spineColor: '#1B2842',
    accentColor: '#68BFC2',
    textColor: '#EAEFF5',
    height: 0.19,
    thickness: 0.022,
    depth: 0.145,
  },
  {
    title: 'NEED FOR SPEED',
    platformTag: 'RACING',
    spineColor: '#182438',
    accentColor: '#3CE8DB',
    textColor: '#FAF7F2',
    height: 0.19,
    thickness: 0.022,
    depth: 0.145,
  },
  {
    title: 'CALL OF DUTY',
    platformTag: 'ACTION',
    spineColor: '#1F241D',
    accentColor: '#E59A38',
    textColor: '#F5EFE4',
    height: 0.19,
    thickness: 0.022,
    depth: 0.145,
  },
  {
    title: 'THE CREW',
    platformTag: 'RACING',
    spineColor: '#C25630',
    accentColor: '#F2C94C',
    textColor: '#FAF5EB',
    height: 0.19,
    thickness: 0.022,
    depth: 0.145,
  },
  {
    title: "ASSASSIN'S CREED",
    platformTag: 'STEALTH',
    spineColor: '#2B2522',
    accentColor: '#D94B38',
    textColor: '#F5EFE4',
    height: 0.19,
    thickness: 0.022,
    depth: 0.145,
  },
];

/**
 * Preserved export for backward compatibility with existing tests.
 */
export const shelfMediaCollection: ShelfBookEntry[] = shelfMangaCollection;
