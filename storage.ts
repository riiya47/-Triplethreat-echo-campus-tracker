import { resolveCampusLocation } from '../config/dsatmLocations';
import {
  CATEGORIES,
  STATUSES,
  type Category,
  type EchoStoragePayload,
  type HotspotStatusMap,
  type Report,
  type Status,
} from '../types/echo';
import { categorizeReport } from './clustering';
import { makeHotspotKey } from './format';

/** Keep existing key name for seamless in-place upgrade of saved browser data */
export const STORAGE_KEY = 'echo_dsatm_reports_v1';

const CATEGORY_SET = new Set<string>(CATEGORIES);
const STATUS_SET = new Set<string>(STATUSES);

function createEmptyPayload(): EchoStoragePayload {
  return {
    version: 2,
    reports: [],
    statuses: {},
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeReport(value: unknown): Report | null {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as Record<string, unknown>;

  if (typeof candidate.id !== 'string' || !candidate.id.trim()) return null;
  if (typeof candidate.block !== 'string') return null;

  const resolvedBlock = resolveCampusLocation(candidate.block);
  if (!resolvedBlock) return null;

  if (typeof candidate.description !== 'string') return null;
  const description = candidate.description.trim();
  if (!description) return null;

  const createdAt =
    typeof candidate.createdAt === 'string' &&
    !Number.isNaN(Date.parse(candidate.createdAt))
      ? candidate.createdAt
      : new Date().toISOString();

  // Always re-run deterministic classification so upgraded rules stay consistent.
  const categorized = categorizeReport(description);

  return {
    id: candidate.id,
    block: resolvedBlock,
    description,
    normalizedText: categorized.normalizedText,
    category: categorized.category,
    matchedKeywords: categorized.matchedKeywords,
    matchType: categorized.matchType,
    explanation: categorized.explanation,
    createdAt,
    ...(candidate.isSample === true ? { isSample: true } : {}),
    ...(typeof candidate.sampleKey === 'string'
      ? { sampleKey: candidate.sampleKey }
      : {}),
  };
}

function sanitizeStatuses(
  value: unknown,
  reports: Report[]
): HotspotStatusMap {
  if (!value || typeof value !== 'object') return {};
  const record = value as Record<string, unknown>;
  const cleaned: HotspotStatusMap = {};

  for (const [key, rawStatus] of Object.entries(record)) {
    if (typeof rawStatus !== 'string' || !STATUS_SET.has(rawStatus)) continue;
    const status = rawStatus as Status;

    if (key.includes('::')) {
      const [rawLoc, rawCat] = key.split('::');
      const resolvedLoc = resolveCampusLocation(rawLoc);
      if (resolvedLoc && CATEGORY_SET.has(rawCat)) {
        cleaned[makeHotspotKey(resolvedLoc, rawCat)] = status;
      }
    } else if (CATEGORY_SET.has(key)) {
      // Seamless migration of legacy v1 category-only statuses to location+category keys
      const legacyCat = key as Category;
      for (const report of reports) {
        if (report.category === legacyCat) {
          const nextKey = makeHotspotKey(report.block, report.category);
          if (!(nextKey in cleaned)) {
            cleaned[nextKey] = status;
          }
        }
      }
    }
  }

  return cleaned;
}

/**
 * Safely reads, validates, and migrates persisted ECHO state from localStorage.
 * Corrupted JSON or unexpected shapes fall back cleanly without crashing.
 */
export function loadEchoData(): EchoStoragePayload {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createEmptyPayload();
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyPayload();

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return createEmptyPayload();
    }

    const payload = parsed as Record<string, unknown>;
    const rawReports = Array.isArray(payload.reports) ? payload.reports : [];
    const reports = rawReports
      .map(sanitizeReport)
      .filter((item): item is Report => item !== null);

    // Deduplicate report IDs safely
    const seenIds = new Set<string>();
    const uniqueReports: Report[] = [];
    for (const report of reports) {
      if (!seenIds.has(report.id)) {
        seenIds.add(report.id);
        uniqueReports.push(report);
      }
    }

    const statuses = sanitizeStatuses(payload.statuses, uniqueReports);

    return {
      version: 2,
      reports: uniqueReports,
      statuses,
      updatedAt:
        typeof payload.updatedAt === 'string'
          ? payload.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return createEmptyPayload();
  }
}

export function saveEchoData(
  reports: Report[],
  statuses: HotspotStatusMap
): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const payload: EchoStoragePayload = {
      version: 2,
      reports,
      statuses,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearEchoData(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted contexts
  }
}
