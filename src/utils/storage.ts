import {
  CATEGORIES,
  DSATM_BLOCKS,
  LEGACY_BLOCK_MAP,
  STATUS_OPTIONS,
  type Block,
  type Category,
  type HotspotStatusMap,
  type MatchType,
  type Report,
  type Status,
} from '../types/echo';
import { createSampleReports } from '../data/sampleReports';
import { makeHotspotKey } from './format';

const STORAGE_KEY = 'echo_dsatm_reports_v1';
const STATUS_STORAGE_KEY = 'echo_dsatm_statuses_v1';
const PRESET_VERSION_KEY = 'echo_dsatm_preset_v5';

const VALID_CATEGORIES = new Set<string>(CATEGORIES);
const VALID_BLOCKS = new Set<string>(DSATM_BLOCKS);
const VALID_STATUSES = new Set<string>(STATUS_OPTIONS);
const VALID_MATCH_TYPES = new Set<string>(['keyword', 'phrase', 'fallback']);

function resolveBlock(rawBlock: string): Block | null {
  if (VALID_BLOCKS.has(rawBlock)) {
    return rawBlock as Block;
  }
  return LEGACY_BLOCK_MAP[rawBlock] ?? null;
}

function normalizeReport(value: unknown): Report | null {
  if (!value || typeof value !== 'object') return null;
  const r = value as Record<string, unknown>;
  if (typeof r.block !== 'string') return null;
  const resolvedBlock = resolveBlock(r.block);
  if (!resolvedBlock) return null;

  const isValid =
    typeof r.id === 'string' &&
    typeof r.description === 'string' &&
    typeof r.normalizedText === 'string' &&
    typeof r.category === 'string' &&
    VALID_CATEGORIES.has(r.category) &&
    Array.isArray(r.matchedKeywords) &&
    r.matchedKeywords.every((k) => typeof k === 'string') &&
    typeof r.matchType === 'string' &&
    VALID_MATCH_TYPES.has(r.matchType) &&
    typeof r.explanation === 'string' &&
    typeof r.createdAt === 'string' &&
    (r.sampleKey === undefined || typeof r.sampleKey === 'string');

  if (!isValid) return null;

  return {
    id: r.id as string,
    block: resolvedBlock,
    description: r.description as string,
    normalizedText: r.normalizedText as string,
    category: r.category as Category,
    matchedKeywords: r.matchedKeywords as string[],
    matchType: r.matchType as MatchType,
    explanation: r.explanation as string,
    createdAt: r.createdAt as string,
    sampleKey: r.sampleKey as string | undefined,
  };
}

function sanitizeStatuses(raw: unknown): HotspotStatusMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: HotspotStatusMap = {};

  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof key !== 'string' || typeof val !== 'string' || !VALID_STATUSES.has(val)) {
      continue;
    }
    let nextKey = key;
    const sep = key.indexOf('__');
    if (sep > 0) {
      const legacyBlockPart = key.slice(0, sep);
      const categorySlug = key.slice(sep + 2);
      for (const [legacyName, mappedBlock] of Object.entries(LEGACY_BLOCK_MAP)) {
        const legacySlug = legacyName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        if (legacySlug === legacyBlockPart) {
          const matchedCategory = CATEGORIES.find(
            (c) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-') === categorySlug
          );
          if (matchedCategory) {
            nextKey = makeHotspotKey(mappedBlock, matchedCategory);
          }
          break;
        }
      }
    }
    result[nextKey] = val as Status;
  }

  return result;
}

export interface PersistedEchoData {
  reports: Report[];
  statuses: HotspotStatusMap;
}

export function loadEchoData(): PersistedEchoData {
  try {
    const presetFlag = window.localStorage.getItem(PRESET_VERSION_KEY);
    const rawReports = window.localStorage.getItem(STORAGE_KEY);
    const rawStatuses = window.localStorage.getItem(STATUS_STORAGE_KEY);

    // Pre-populate realistic active DSATM hotspots automatically on first load / upgrade
    // so the satellite map is immediately glowing for the demo.
    if (!presetFlag) {
      const seeded = createSampleReports();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      window.localStorage.setItem(STATUS_STORAGE_KEY, JSON.stringify({}));
      window.localStorage.setItem(PRESET_VERSION_KEY, 'seeded');
      return { reports: seeded, statuses: {} };
    }

    let reports: Report[] = [];
    let statuses: HotspotStatusMap = {};

    if (rawReports) {
      const parsed: unknown = JSON.parse(rawReports);
      if (Array.isArray(parsed)) {
        reports = parsed
          .map(normalizeReport)
          .filter((item): item is Report => item !== null);
      } else if (parsed && typeof parsed === 'object') {
        const bundle = parsed as { reports?: unknown; statuses?: unknown };
        if (Array.isArray(bundle.reports)) {
          reports = bundle.reports
            .map(normalizeReport)
            .filter((item): item is Report => item !== null);
        }
        statuses = sanitizeStatuses(bundle.statuses);
      }
    }

    if (rawStatuses) {
      const parsedStatuses: unknown = JSON.parse(rawStatuses);
      statuses = { ...statuses, ...sanitizeStatuses(parsedStatuses) };
    }

    return { reports, statuses };
  } catch {
    return { reports: createSampleReports(), statuses: {} };
  }
}

export function saveEchoData(reports: Report[], statuses: HotspotStatusMap): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    window.localStorage.setItem(STATUS_STORAGE_KEY, JSON.stringify(statuses));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function clearEchoData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(STATUS_STORAGE_KEY);
    window.localStorage.setItem(PRESET_VERSION_KEY, 'seeded');
  } catch {
    // Ignore errors gracefully
  }
}
