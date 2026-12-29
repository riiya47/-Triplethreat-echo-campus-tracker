import { CAMPUS_LOCATION_IDS, type CampusLocationId } from '../config/dsatmLocations';

export const BLOCKS = CAMPUS_LOCATION_IDS;
export type Block = CampusLocationId;

export const CATEGORIES = [
  'Water',
  'Wi-Fi',
  'Power',
  'Maintenance',
  'Cleanliness',
  'Safety',
  'Tech Issues',
  'Lab Issues',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const FILTER_OPTIONS = ['All', ...CATEGORIES] as const;
export type CategoryFilter = (typeof FILTER_OPTIONS)[number];

export const STATUSES = ['Open', 'In Progress', 'Resolved'] as const;
export type Status = (typeof STATUSES)[number];

export type Priority = 'Critical' | 'High' | 'Medium';

export type MatchType = 'phrase' | 'keyword' | 'fallback';

export type NavTab = 'dashboard' | 'report' | 'about';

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
  isSample?: boolean;
  sampleKey?: string;
}

export interface Hotspot {
  /** Unique cluster key (`${block}::${category}`) */
  id: string;
  block: Block;
  category: Category;
  title: string;
  priority: Priority;
  status: Status;
  reportCount: number;
  reports: Report[];
  /** Preserved for compatibility across views */
  blocks: Block[];
  shortBlocksLabel: string;
  latestAt: string;
  summary: string;
  explanation: string;
  matchedKeywords: string[];
  /** True when cluster meets hotspot threshold (2+ reports OR escalated Safety hazard) */
  isHotspot: boolean;
  /** True when Safety/fire-hazard keyword forced Critical escalation */
  safetyEscalated: boolean;
}

export type HotspotStatusMap = Record<string, Status>;

export interface EchoStoragePayload {
  version: 2;
  reports: Report[];
  statuses: HotspotStatusMap;
  updatedAt: string;
}

export interface SummaryResult {
  text: string;
  source: 'local' | 'ai';
  fallbackUsed?: boolean;
  error?: string;
}
