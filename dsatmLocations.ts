/**
 * DSATM Bengaluru Campus Location Configuration
 * --------------------------------------------------------------------------
 * ILLUSTRATIVE DEMO POSITIONS ONLY — PENDING VERIFIED SURVEY COORDINATES.
 * Architectural SVG layout (viewBox 0 0 960 540) modeling the DSATM campus:
 *   - Main Entrance Gate (left road)
 *   - B Block (top-left), A Block (below B Block), M Block (top-center), C Block (top-right)
 *   - Activity Center / SAC (bottom-left), Canteen (next to SAC), Library (next to Canteen)
 *   - Boys Hostel 1 & Girls Hostel (bottom-right of main campus)
 *   - Boys Hostel 2 (far right across the road)
 *
 * Renders 100% offline with zero external map APIs, tokens, or network requests.
 */

export const DSATM_MAP_VIEWBOX = {
  width: 960,
  height: 540,
} as const;

export const EXTERNAL_MAP_CONFIG = {
  enabled: false,
  note: 'Optional external map layer disabled by default for offline/flaky campus Wi-Fi reliability.',
} as const;

export const CAMPUS_LOCATION_IDS = [
  'Block A',
  'Block B',
  'M Block',
  'Block C',
  'Activity Center',
  'Cafeteria',
  'Library & Admin',
  'Hostel',
  'Boys Hostel 2',
  'Main Entrance Gate',
] as const;

export type CampusLocationId = (typeof CAMPUS_LOCATION_IDS)[number];

export interface BuildingRect {
  x: number;
  y: number;
  width: number;
  height: number;
  rx?: number;
}

export interface CampusLocationConfig {
  id: CampusLocationId;
  displayName: string;
  shortLabel: string;
  kind: 'building' | 'gate';
  /** Pin anchor on the architectural SVG viewBox */
  pinX: number;
  pinY: number;
  /** Label anchor on the architectural SVG viewBox */
  labelX: number;
  labelY: number;
  /** Primary terracotta building footprint rect */
  rect?: BuildingRect;
  /** Optional secondary wing rects to mirror realistic DSATM architecture */
  wings?: ReadonlyArray<BuildingRect>;
  /** Legacy location names mapped safely during localStorage hydration */
  aliases?: readonly string[];
  description: string;
}

export const DSATM_LOCATIONS: readonly CampusLocationConfig[] = [
  {
    id: 'Block B',
    displayName: 'B Block',
    shortLabel: 'B Block',
    kind: 'building',
    pinX: 288,
    pinY: 146,
    labelX: 288,
    labelY: 118,
    rect: { x: 204, y: 128, width: 170, height: 64, rx: 6 },
    wings: [
      { x: 222, y: 138, width: 58, height: 18, rx: 3 },
      { x: 298, y: 138, width: 60, height: 18, rx: 3 },
      { x: 212, y: 162, width: 152, height: 22, rx: 3 },
    ],
    aliases: ['B Block'],
    description: 'Academic and engineering laboratory block (ECE, Physics, Chemistry).',
  },
  {
    id: 'Block A',
    displayName: 'A Block',
    shortLabel: 'A Block',
    kind: 'building',
    pinX: 268,
    pinY: 238,
    labelX: 268,
    labelY: 264,
    rect: { x: 196, y: 208, width: 154, height: 68, rx: 6 },
    wings: [
      { x: 206, y: 218, width: 42, height: 48, rx: 3 },
      { x: 256, y: 218, width: 84, height: 22, rx: 3 },
      { x: 256, y: 246, width: 84, height: 20, rx: 3 },
    ],
    aliases: ['A Block'],
    description: 'Main academic wing housing classrooms, labs, and drinking water stations.',
  },
  {
    id: 'M Block',
    displayName: 'M Block',
    shortLabel: 'M Block',
    kind: 'building',
    pinX: 468,
    pinY: 188,
    labelX: 468,
    labelY: 244,
    rect: { x: 400, y: 146, width: 136, height: 84, rx: 6 },
    wings: [
      { x: 410, y: 156, width: 116, height: 26, rx: 3 },
      { x: 410, y: 190, width: 52, height: 30, rx: 3 },
      { x: 472, y: 190, width: 54, height: 30, rx: 3 },
    ],
    aliases: ['Block M'],
    description: 'Central academic & seminar block with smart classrooms and AV halls.',
  },
  {
    id: 'Block C',
    displayName: 'C Block',
    shortLabel: 'C Block',
    kind: 'building',
    pinX: 616,
    pinY: 162,
    labelX: 616,
    labelY: 228,
    rect: { x: 564, y: 110, width: 104, height: 104, rx: 6 },
    wings: [
      { x: 574, y: 120, width: 38, height: 84, rx: 3 },
      { x: 620, y: 120, width: 38, height: 84, rx: 3 },
    ],
    aliases: ['C Block'],
    description: 'Lecture halls, computing labs, and faculty departments.',
  },
  {
    id: 'Activity Center',
    displayName: 'Activity Center / SAC',
    shortLabel: 'Activity Center',
    kind: 'building',
    pinX: 250,
    pinY: 368,
    labelX: 250,
    labelY: 414,
    rect: { x: 186, y: 342, width: 128, height: 56, rx: 6 },
    wings: [
      { x: 196, y: 352, width: 108, height: 36, rx: 4 },
    ],
    aliases: ['Activity Center / SAC', 'SAC'],
    description: 'Student Activity Center for clubs, events, and indoor sports.',
  },
  {
    id: 'Cafeteria',
    displayName: 'Canteen',
    shortLabel: 'Canteen',
    kind: 'building',
    pinX: 374,
    pinY: 364,
    labelX: 374,
    labelY: 414,
    rect: { x: 336, y: 336, width: 76, height: 62, rx: 6 },
    wings: [
      { x: 344, y: 346, width: 60, height: 42, rx: 3 },
    ],
    aliases: ['Canteen', 'Cafeteria'],
    description: 'Campus food court, dining area, and waste collection zone.',
  },
  {
    id: 'Library & Admin',
    displayName: 'Library',
    shortLabel: 'Library',
    kind: 'building',
    pinX: 482,
    pinY: 364,
    labelX: 482,
    labelY: 420,
    rect: { x: 436, y: 326, width: 92, height: 78, rx: 6 },
    wings: [
      { x: 446, y: 336, width: 72, height: 24, rx: 3 },
      { x: 446, y: 368, width: 72, height: 26, rx: 3 },
    ],
    aliases: ['Library', 'Library & Admin'],
    description: 'Central library reading hall, digital resources, and admin offices.',
  },
  {
    id: 'Hostel',
    displayName: 'Boys Hostel 1 & Girls Hostel',
    shortLabel: 'Hostel 1 & Girls',
    kind: 'building',
    pinX: 612,
    pinY: 364,
    labelX: 612,
    labelY: 426,
    rect: { x: 552, y: 322, width: 120, height: 86, rx: 6 },
    wings: [
      { x: 562, y: 332, width: 46, height: 66, rx: 3 },
      { x: 616, y: 332, width: 46, height: 66, rx: 3 },
    ],
    aliases: ['Boys Hostel', 'Girls Hostel', 'Boys Hostel 1 & Girls Hostel', 'Boys Hostel 1'],
    description: 'On-campus residential wings inside the main south-east zone.',
  },
  {
    id: 'Boys Hostel 2',
    displayName: 'Boys Hostel 2',
    shortLabel: 'Boys Hostel 2',
    kind: 'building',
    pinX: 838,
    pinY: 322,
    labelX: 838,
    labelY: 394,
    rect: { x: 786, y: 270, width: 104, height: 104, rx: 6 },
    wings: [
      { x: 796, y: 280, width: 84, height: 34, rx: 3 },
      { x: 796, y: 324, width: 84, height: 40, rx: 3 },
    ],
    aliases: ['Hostel 2'],
    description: 'Annex residential hostel located east across the perimeter road.',
  },
  {
    id: 'Main Entrance Gate',
    displayName: 'Main Entrance Gate',
    shortLabel: 'Main Gate',
    kind: 'gate',
    pinX: 112,
    pinY: 324,
    labelX: 112,
    labelY: 374,
    aliases: ['Main Gate', 'Campus Backroads'],
    description: 'Primary campus vehicular and pedestrian entrance along the west avenue.',
  },
];

export const LOCATION_MAP: Record<CampusLocationId, CampusLocationConfig> =
  DSATM_LOCATIONS.reduce(
    (acc, loc) => {
      acc[loc.id] = loc;
      return acc;
    },
    {} as Record<CampusLocationId, CampusLocationConfig>
  );

/**
 * Resolves current and legacy location strings safely without losing stored reports.
 */
export function resolveCampusLocation(raw: string): CampusLocationId | null {
  for (const loc of DSATM_LOCATIONS) {
    if (loc.id === raw || loc.displayName === raw || loc.shortLabel === raw) {
      return loc.id;
    }
    if (loc.aliases?.includes(raw)) return loc.id;
  }
  return null;
}

/** Lush architectural tree clusters distributed around lawns, roads, and perimeter */
export const CAMPUS_TREE_CLUSTERS: ReadonlyArray<{ x: number; y: number; r: number; tone: 'light' | 'mid' | 'deep' }> = [
  // Top-left parkway
  { x: 158, y: 88, r: 14, tone: 'mid' },
  { x: 178, y: 92, r: 11, tone: 'light' },
  { x: 148, y: 118, r: 12, tone: 'deep' },
  { x: 162, y: 148, r: 10, tone: 'mid' },
  // Top perimeter
  { x: 392, y: 84, r: 13, tone: 'mid' },
  { x: 416, y: 90, r: 10, tone: 'light' },
  { x: 492, y: 86, r: 14, tone: 'deep' },
  { x: 526, y: 92, r: 11, tone: 'mid' },
  { x: 552, y: 78, r: 10, tone: 'light' },
  { x: 688, y: 94, r: 13, tone: 'mid' },
  // East green corridor between main campus and Boys Hostel 2
  { x: 726, y: 138, r: 15, tone: 'deep' },
  { x: 748, y: 162, r: 12, tone: 'mid' },
  { x: 722, y: 196, r: 14, tone: 'light' },
  { x: 742, y: 232, r: 16, tone: 'deep' },
  { x: 734, y: 274, r: 13, tone: 'mid' },
  { x: 750, y: 318, r: 12, tone: 'light' },
  { x: 730, y: 368, r: 15, tone: 'deep' },
  { x: 756, y: 404, r: 14, tone: 'mid' },
  // Far right woodland surrounding Boys Hostel 2
  { x: 822, y: 178, r: 18, tone: 'deep' },
  { x: 858, y: 196, r: 15, tone: 'mid' },
  { x: 896, y: 182, r: 16, tone: 'light' },
  { x: 920, y: 222, r: 14, tone: 'deep' },
  { x: 912, y: 386, r: 16, tone: 'mid' },
  { x: 878, y: 422, r: 14, tone: 'light' },
  { x: 822, y: 428, r: 16, tone: 'deep' },
  // South green belt
  { x: 188, y: 454, r: 16, tone: 'deep' },
  { x: 224, y: 468, r: 14, tone: 'mid' },
  { x: 272, y: 458, r: 17, tone: 'light' },
  { x: 326, y: 468, r: 15, tone: 'deep' },
  { x: 392, y: 462, r: 13, tone: 'mid' },
  { x: 454, y: 472, r: 16, tone: 'deep' },
  { x: 518, y: 460, r: 14, tone: 'light' },
  { x: 576, y: 474, r: 17, tone: 'mid' },
  { x: 634, y: 464, r: 15, tone: 'deep' },
  // Internal courtyard trees
  { x: 368, y: 224, r: 9, tone: 'light' },
  { x: 378, y: 242, r: 7, tone: 'mid' },
  { x: 546, y: 248, r: 9, tone: 'mid' },
  { x: 154, y: 264, r: 9, tone: 'light' },
  { x: 154, y: 396, r: 10, tone: 'mid' },
  { x: 536, y: 426, r: 8, tone: 'light' },
  // Left road verge
  { x: 42, y: 120, r: 14, tone: 'mid' },
  { x: 36, y: 210, r: 16, tone: 'deep' },
  { x: 44, y: 380, r: 15, tone: 'mid' },
  { x: 38, y: 460, r: 18, tone: 'deep' },
];
