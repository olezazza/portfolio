import { EDUCATION, PROFILE, ProjectSpecimen, ROADMAP, SPECIMENS, STACK_GROUPS } from './portfolioData';

export type ZoneKind = 'project' | 'engine' | 'next';
export type District = 'SOFTWARE' | 'HARDWARE' | 'CORE';
export type TownScale = 'flagship' | 'large' | 'medium' | 'small';

export interface WorldZone {
  id: string;
  index: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  district: District;
  scale: TownScale;
  kind: ZoneKind;
  x: number;
  z: number;
  triggerRadius: number;
  accentHex: number;
  project?: ProjectSpecimen;
}

export const PROJECT_ZONE_IDS = [
  'sheniuni',
  'ochopintre',
  'darge',
  'blacklion',
  'chemiuni',
  'dispenser',
  'drone',
  'stabilizer',
] as const;

/**
 * Bigger/flagship towns sit closest to Tbilisi Andza (0, 0) so visitors see them first;
 * medium & smaller prototypes sit further out along the separated highways.
 */
export const WORLD_ZONES: WorldZone[] = [
  // --- SOFTWARE HIGHWAY (WEST): BIGGEST UP FRONT -> SMALLER AT THE BACK ---
  {
    id: 'sheniuni',
    index: '01',
    label: 'SheniUni University Campus',
    shortLabel: 'SHENIUNI',
    subtitle: 'SOFTWARE · FLAGSHIP · 3,500+ RUNS',
    district: 'SOFTWARE',
    scale: 'flagship',
    kind: 'project',
    x: -20,
    z: -16,
    triggerRadius: 13.0,
    accentHex: 0xeb5838,
    project: SPECIMENS.find((s) => s.id === 'sheniuni'),
  },
  {
    id: 'ochopintre',
    index: '02',
    label: 'Ochopintre Music Studio',
    shortLabel: 'OCHOPINTRE',
    subtitle: 'SOFTWARE · SOUND STUDIO',
    district: 'SOFTWARE',
    scale: 'large',
    kind: 'project',
    x: -22,
    z: 6,
    triggerRadius: 9.2,
    accentHex: 0xe4a94f,
    project: SPECIMENS.find((s) => s.id === 'ochopintre'),
  },
  {
    id: 'darge',
    index: '03',
    label: 'DARGE Tomato Garden',
    shortLabel: 'DARGE',
    subtitle: 'SOFTWARE · GARDEN TOWN',
    district: 'SOFTWARE',
    scale: 'medium',
    kind: 'project',
    x: -40,
    z: -6,
    triggerRadius: 8.6,
    accentHex: 0x38c97a,
    project: SPECIMENS.find((s) => s.id === 'darge'),
  },
  {
    id: 'blacklion',
    index: '04',
    label: 'Black Lion Rugby Field',
    shortLabel: 'BLACK LION',
    subtitle: 'SOFTWARE · RUGBY FIELD',
    district: 'SOFTWARE',
    scale: 'small',
    kind: 'project',
    x: -36,
    z: 18,
    triggerRadius: 7.4,
    accentHex: 0xe4a94f,
    project: SPECIMENS.find((s) => s.id === 'blacklion'),
  },
  {
    id: 'chemiuni',
    index: '05',
    label: 'ChemiUni Prototype Kiosk',
    shortLabel: 'CHEMIUNI',
    subtitle: 'SOFTWARE · SMALL ORIGIN',
    district: 'SOFTWARE',
    scale: 'small',
    kind: 'project',
    x: -38,
    z: -28,
    triggerRadius: 6.2,
    accentHex: 0x2ec28b,
    project: SPECIMENS.find((s) => s.id === 'chemiuni'),
  },

  // --- HARDWARE HIGHWAY (EAST): BIGGEST UP FRONT -> SMALLER AT THE BACK ---
  {
    id: 'dispenser',
    index: '06',
    label: 'Smart Pill Automation Lab',
    shortLabel: 'SMART PILL LAB',
    subtitle: 'HARDWARE · BIG IOT COMPLEX',
    district: 'HARDWARE',
    scale: 'large',
    kind: 'project',
    x: 21,
    z: -10,
    triggerRadius: 10.8,
    accentHex: 0x3fa7ff,
    project: SPECIMENS.find((s) => s.id === 'dispenser'),
  },
  {
    id: 'drone',
    index: '07',
    label: 'Custom Drone Hangar',
    shortLabel: 'DRONE HANGAR',
    subtitle: 'HARDWARE · FLIGHT BAY',
    district: 'HARDWARE',
    scale: 'medium',
    kind: 'project',
    x: 22,
    z: 12,
    triggerRadius: 8.4,
    accentHex: 0xe4a94f,
    project: SPECIMENS.find((s) => s.id === 'drone'),
  },
  {
    id: 'stabilizer',
    index: '08',
    label: 'Anti-Parkinson’s Bench',
    shortLabel: 'STABILIZER',
    subtitle: 'HARDWARE · SMALL PROTOTYPE',
    district: 'HARDWARE',
    scale: 'small',
    kind: 'project',
    x: 42,
    z: -6,
    triggerRadius: 6.2,
    accentHex: 0xeb5838,
    project: SPECIMENS.find((s) => s.id === 'stabilizer'),
  },

  // --- ENGINE ROOM (NORTH) ---
  {
    id: 'engine',
    index: '09',
    label: 'Engine Room & Academy',
    shortLabel: 'ENGINE ROOM',
    subtitle: 'JAVA · SPRING · PYTHON · AI/ML',
    district: 'CORE',
    scale: 'medium',
    kind: 'engine',
    x: 2,
    z: -28,
    triggerRadius: 8.0,
    accentHex: 0x2ec28b,
  },

  // --- FUTURE PORTAL (SOUTH — HIDDEN UNTIL ALL 8 PROJECTS ARE EXPLORED) ---
  {
    id: 'next',
    index: '10',
    label: 'The Future · What’s Next',
    shortLabel: 'THE FUTURE',
    subtitle: 'UNLOCKED · WHAT’S COMING NEXT',
    district: 'CORE',
    scale: 'large',
    kind: 'next',
    x: 2,
    z: 27,
    triggerRadius: 9.0,
    accentHex: 0xeb5838,
  },
];

export const SOFTWARE_ROADS: Array<Array<[number, number]>> = [
  // Main Software Trunk: Andza -> SheniUni Campus (flagship) -> ChemiUni (back)
  [[0, 0], [-20, -16], [-38, -28]],
  // South-West Branch: Andza -> Ochopintre Studio -> Black Lion Field (back)
  [[0, 0], [-22, 6], [-36, 18]],
  // Connectors out to DARGE Garden
  [[-20, -16], [-40, -6]],
  [[-22, 6], [-40, -6]],
];

export const HARDWARE_ROADS: Array<Array<[number, number]>> = [
  // Main Hardware Trunk: Andza -> Smart Pill Lab (big) -> Anti-Parkinson's (back)
  [[0, 0], [21, -10], [42, -6]],
  // South-East Branch: Andza -> Drone Hangar
  [[0, 0], [22, 12]],
  // Connector between Smart Pill Lab & Drone Hangar
  [[21, -10], [22, 12]],
];

export const ENGINE_ROAD: Array<[number, number]> = [[0, 0], [2, -28]];
export const FUTURE_ROAD: Array<[number, number]> = [[0, 0], [2, 27]];

export { EDUCATION, PROFILE, ROADMAP, STACK_GROUPS };
