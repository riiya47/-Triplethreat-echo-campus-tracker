import { LOCATION_MAP } from '../config/dsatmLocations';
import type { Block } from '../types/echo';

/**
 * Formats a block name cleanly inside compact badges.
 */
export function getShortBlockName(block: Block): string {
  return LOCATION_MAP[block]?.shortLabel ?? block;
}

/**
 * Formats deduplicated affected locations nicely.
 */
export function formatAffectedBlocks(blocks: Block[]): string {
  if (blocks.length === 0) return 'None';
  if (blocks.length === 1) return LOCATION_MAP[blocks[0]]?.displayName ?? blocks[0];
  return blocks.map((b) => getShortBlockName(b)).join(', ');
}

/**
 * Formats an ISO timestamp as a concise relative string ("Just now", "12m ago", "2h ago").
 */
export function formatRelativeTime(isoString: string, nowMs = Date.now()): string {
  const timestamp = Date.parse(isoString);
  if (Number.isNaN(timestamp)) return 'Recently';

  const diffSeconds = Math.max(0, Math.floor((nowMs - timestamp) / 1000));
  if (diffSeconds < 45) return 'Just now';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Date(timestamp).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function createReportId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rep-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function makeHotspotKey(block: Block, category: string): string {
  return `${block}::${category}`;
}
