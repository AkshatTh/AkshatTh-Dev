export type TileKind =
  | 'grass'
  | 'flower'
  | 'path'
  | 'water'
  | 'bridge'
  | 'tree'
  | 'wall'
  | 'roof_red'
  | 'roof_blue'
  | 'roof_purple'
  | 'roof_gold'
  | 'door'
  | 'wood_floor'
  | 'lamp'
  | 'campfire';

export type StationId =
  | 'hero_board'
  | 'skill_shrine'
  | 'srmist_guild'
  | 'printlet_foundry'
  | 'connectboard_arcade'
  | 'campfire_kitchen'
  | 'resume_tavern';

export interface WorldStation {
  id: StationId;
  x: number;
  y: number;
  label: string;
  shortLabel: string;
  kind: 'landmark';
  spawnOffset?: { dx: number; dy: number };
  modalTab?: 'skills' | 'guild' | 'printlet' | 'connectboard' | 'resume';
  dialogLines: string[];
}

export const MAP_COLS = 34;
export const MAP_ROWS = 22;
export const TILE_SIZE = 32;

const RAW_ROWS = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'T..BBBBBB.....PPPPPP.....GGGGGG..T',
  'T..BBBBBB.....PPPPPP.....GGGGGG..T',
  'T..WWWWWW..,..WWWWWW..,..WWWWWW..T',
  'T..WWDWWW..L..WWDWWW..L..WWDWWW..T',
  'T....#..........#..........#.....T',
  'T..#####......#####......#####...T',
  'T..#...#......#...#......#...#...T',
  'T..#........#########..YYYYY.#...T',
  'T..#....,...,...#...#..YYYYY.#...T',
  'T..#.......L#.,.#.,.#..WWWWW.#...T',
  'T..#........#...#...#..WWDWW.#...T',
  'T....#......#########......#.....T',
  'T....#..........#..........#.....T',
  'T~~~~===~~~~~~~~===~~~~~~~~===~~~T',
  'T....#..........#..........#.....T',
  'T..L.#...FFFFF..#..SSSSS...#.L...T',
  'T....###.FFCFF.###.SWWWS.###.....T',
  'T..,.....FFFFF..#..SWDWS.....,...T',
  'T..T.....,......#....#.......T...T',
  'T..TT...........,............TT..T',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
];

function charToTile(ch: string): TileKind {
  switch (ch) {
    case 'T':
      return 'tree';
    case '~':
      return 'water';
    case '=':
      return 'bridge';
    case '#':
      return 'path';
    case ',':
      return 'flower';
    case 'W':
      return 'wall';
    case 'D':
      return 'door';
    case 'R':
      return 'roof_red';
    case 'B':
      return 'roof_blue';
    case 'P':
      return 'roof_purple';
    case 'G':
    case 'Y':
      return 'roof_gold';
    case 'L':
      return 'lamp';
    case 'C':
      return 'campfire';
    case 'F':
    case 'S':
      return ch === 'S' ? 'wall' : 'wood_floor';
    default:
      return 'grass';
  }
}

export const WORLD_GRID: TileKind[][] = RAW_ROWS.map((row) =>
  row
    .padEnd(MAP_COLS, 'T')
    .slice(0, MAP_COLS)
    .split('')
    .map((ch) => charToTile(ch))
);

for (let c = 19; c <= 23; c++) {
  WORLD_GRID[16][c] = 'roof_gold';
  WORLD_GRID[17][c] = 'wall';
}
WORLD_GRID[18][21] = 'door';

export function isSolidTile(tile: TileKind): boolean {
  return (
    tile === 'tree' ||
    tile === 'water' ||
    tile === 'wall' ||
    tile === 'roof_red' ||
    tile === 'roof_blue' ||
    tile === 'roof_purple' ||
    tile === 'roof_gold' ||
    tile === 'lamp' ||
    tile === 'campfire'
  );
}

export const STATIONS: WorldStation[] = [
  {
    id: 'hero_board',
    x: 16,
    y: 9,
    label: 'OVERVIEW',
    shortLabel: 'About',
    kind: 'landmark',
    spawnOffset: { dx: 0, dy: 1 },
    dialogLines: [
      'Akshat Thakur — Full-Stack Web Developer & DevOps Engineer (Chennai, India).',
      'Walk with WASD / Arrows or click any building to inspect projects, skills, research, and resume.',
    ],
  },
  {
    id: 'printlet_foundry',
    x: 5,
    y: 4,
    label: 'PRINTLET',
    shortLabel: 'Printlet',
    kind: 'landmark',
    spawnOffset: { dx: 0, dy: 1 },
    modalTab: 'printlet',
    dialogLines: [
      'Printlet — Distributed Cloud-to-Hardware Platform with Next.js 16, Supabase, Razorpay & Python GDI+.',
    ],
  },
  {
    id: 'skill_shrine',
    x: 16,
    y: 4,
    label: 'TECHNICAL SKILLS',
    shortLabel: 'Skills',
    kind: 'landmark',
    spawnOffset: { dx: 0, dy: 1 },
    modalTab: 'skills',
    dialogLines: [
      'Inspect Akshat’s full stack across TypeScript, React/Next.js, Node, Socket.io, Supabase & Docker.',
    ],
  },
  {
    id: 'srmist_guild',
    x: 27,
    y: 4,
    label: 'EDUCATION & OSS',
    shortLabel: 'Academy',
    kind: 'landmark',
    spawnOffset: { dx: 0, dy: 1 },
    modalTab: 'guild',
    dialogLines: [
      'SRMIST B.Tech CSE (9.47 CGPA), AI & Semantic Research Papers, and GSoC Organizations Tracker.',
    ],
  },
  {
    id: 'connectboard_arcade',
    x: 25,
    y: 11,
    label: 'CONNECTBOARD & ARCADE',
    shortLabel: 'ConnectBoard',
    kind: 'landmark',
    spawnOffset: { dx: 0, dy: 1 },
    modalTab: 'connectboard',
    dialogLines: [
      'Interactive Socket.io + HTML5 Canvas collaborative board and playable retro mini-game.',
    ],
  },
  {
    id: 'campfire_kitchen',
    x: 11,
    y: 17,
    label: 'OFF THE CLOCK',
    shortLabel: 'Hobbies',
    kind: 'landmark',
    spawnOffset: { dx: -1, dy: 1 },
    dialogLines: [
      'Outside shipping software: late-night backend problem solving, cooking from scratch, and 2D retro games.',
    ],
  },
  {
    id: 'resume_tavern',
    x: 21,
    y: 18,
    label: 'RESUME & CONTACT',
    shortLabel: 'Resume',
    kind: 'landmark',
    spawnOffset: { dx: 0, dy: 1 },
    modalTab: 'resume',
    dialogLines: [
      'View or download Akshat_Thakur_Resume.pdf and reach out directly via email, GitHub, or LinkedIn.',
    ],
  },
];

export const PLAYER_START = { x: 16, y: 10 };
