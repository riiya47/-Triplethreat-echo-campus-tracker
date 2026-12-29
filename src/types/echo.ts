export const CATEGORIES = [
  'Water',
  'Wi-Fi',
  'Power',
  'Maintenance',
  'Cleanliness',
  'Safety',
  'Labs',
  'Tech',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const FILTER_OPTIONS = ['All', ...CATEGORIES] as const;

export type CategoryFilter = (typeof FILTER_OPTIONS)[number];

export const DSATM_BLOCKS = [
  'A Block',
  'B Block',
  'M Block',
  'C Block',
  'Activity Center (SAC)',
  'Auditorium',
  'Canteen / Food Court',
  'Library',
  'Boys Hostel 1 & Girls Hostel',
  'Boys Hostel 2',
  'Sports / Park',
  'Main Entrance Gate',
] as const;

export type Block = (typeof DSATM_BLOCKS)[number];

/** Maps earlier zone names saved in localStorage to the real DSATM building names. */
export const LEGACY_BLOCK_MAP: Record<string, Block> = {
  'Block A (Admin & Main)': 'A Block',
  'Block B (CSE & ISE)': 'B Block',
  'Block C (ECE & EEE)': 'C Block',
  'Block D (Mech & Civil)': 'M Block',
  'Central Library': 'Library',
  'Auditorium & Seminar Hall': 'Auditorium',
  'Food Court / Canteen': 'Canteen / Food Court',
  'Labs & Research Wing': 'M Block',
  'Hostel & Residential': 'Boys Hostel 1 & Girls Hostel',
  'Sports Ground & Parking': 'Sports / Park',
};

export const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved'] as const;

export type Status = (typeof STATUS_OPTIONS)[number];

export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';

export type NavTab = 'dashboard' | 'report' | 'about';

export type MatchType = 'keyword' | 'phrase' | 'fallback';

export interface Report {
  id: string;
  block: Block;
  description: string;
  normalizedText: string;
  category: Category;
  matchedKeywords: string[];
  matchType: MatchType;
  explanation: string;
  createdAt: string;
  sampleKey?: string;
}

export interface Hotspot {
  id: string;
  block: Block;
  category: Category;
  label: string;
  reportCount: number;
  reports: Report[];
  priority: Priority;
  status: Status;
  isHotspot: boolean;
  safetyEscalated: boolean;
  matchedKeywords: string[];
  summary: string;
  recommendedAction: string;
  firstReported: string;
  lastUpdated: string;
}

export type HotspotStatusMap = Record<string, Status>;

export interface CategoryMeta {
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  shortLabel: string;
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  Water: {
    color: '#38BDF8',
    bgClass: 'bg-sky-500/15',
    textClass: 'text-sky-300',
    borderClass: 'border-sky-500/30',
    shortLabel: 'Water',
  },
  'Wi-Fi': {
    color: '#818CF8',
    bgClass: 'bg-indigo-500/15',
    textClass: 'text-indigo-300',
    borderClass: 'border-indigo-500/30',
    shortLabel: 'Wi-Fi',
  },
  Power: {
    color: '#FBBF24',
    bgClass: 'bg-amber-500/15',
    textClass: 'text-amber-300',
    borderClass: 'border-amber-500/30',
    shortLabel: 'Power',
  },
  Maintenance: {
    color: '#FB923C',
    bgClass: 'bg-orange-500/15',
    textClass: 'text-orange-300',
    borderClass: 'border-orange-500/30',
    shortLabel: 'Maint.',
  },
  Cleanliness: {
    color: '#34D399',
    bgClass: 'bg-emerald-500/15',
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-500/30',
    shortLabel: 'Clean',
  },
  Safety: {
    color: '#F43F5E',
    bgClass: 'bg-rose-500/15',
    textClass: 'text-rose-300',
    borderClass: 'border-rose-500/30',
    shortLabel: 'Safety',
  },
  Labs: {
    color: '#2DD4BF',
    bgClass: 'bg-teal-500/15',
    textClass: 'text-teal-300',
    borderClass: 'border-teal-500/30',
    shortLabel: 'Labs',
  },
  Tech: {
    color: '#A78BFA',
    bgClass: 'bg-violet-500/15',
    textClass: 'text-violet-300',
    borderClass: 'border-violet-500/30',
    shortLabel: 'Tech',
  },
  Other: {
    color: '#94A3B8',
    bgClass: 'bg-slate-500/15',
    textClass: 'text-slate-300',
    borderClass: 'border-slate-500/30',
    shortLabel: 'Other',
  },
};

export const PRIORITY_META: Record<
  Priority,
  { color: string; bgClass: string; textClass: string; borderClass: string }
> = {
  Critical: {
    color: '#F43F5E',
    bgClass: 'bg-rose-500/15',
    textClass: 'text-rose-300',
    borderClass: 'border-rose-500/35',
  },
  High: {
    color: '#F97316',
    bgClass: 'bg-orange-500/15',
    textClass: 'text-orange-300',
    borderClass: 'border-orange-500/35',
  },
  Medium: {
    color: '#FBBF24',
    bgClass: 'bg-amber-500/15',
    textClass: 'text-amber-300',
    borderClass: 'border-amber-500/30',
  },
  Low: {
    color: '#38BDF8',
    bgClass: 'bg-sky-500/15',
    textClass: 'text-sky-300',
    borderClass: 'border-sky-500/30',
  },
};

export const STATUS_META: Record<
  Status,
  { color: string; bgClass: string; textClass: string; borderClass: string }
> = {
  Open: {
    color: '#F43F5E',
    bgClass: 'bg-rose-500/10',
    textClass: 'text-rose-300',
    borderClass: 'border-rose-500/30',
  },
  'In Progress': {
    color: '#FBBF24',
    bgClass: 'bg-amber-500/10',
    textClass: 'text-amber-300',
    borderClass: 'border-amber-500/30',
  },
  Resolved: {
    color: '#10B981',
    bgClass: 'bg-emerald-500/10',
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-500/30',
  },
};

export const BLOCK_SHORT_LABELS: Record<Block, string> = {
  'A Block': 'A Block',
  'B Block': 'B Block',
  'M Block': 'M Block',
  'C Block': 'C Block',
  'Activity Center (SAC)': 'SAC',
  Auditorium: 'Auditorium',
  'Canteen / Food Court': 'Canteen',
  Library: 'Library',
  'Boys Hostel 1 & Girls Hostel': 'BH1 & Girls',
  'Boys Hostel 2': 'BH2',
  'Sports / Park': 'Sports/Park',
  'Main Entrance Gate': 'Main Gate',
};
