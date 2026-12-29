import { LOCATION_MAP } from '../config/dsatmLocations';
import {
  type Block,
  type Category,
  type Hotspot,
  type HotspotStatusMap,
  type MatchType,
  type Priority,
  type Report,
  type Status,
  type SummaryResult,
} from '../types/echo';
import { makeHotspotKey } from './format';

interface KeywordRule {
  label: string;
  pattern: RegExp;
  isPhrase?: boolean;
}

export const CATEGORY_KEYWORDS: Record<Exclude<Category, 'Other'>, readonly string[]> = {
  Water: [
    'water',
    'tap',
    'pressure',
    'washroom',
    'leak',
    'dry',
    'drink',
    'supply',
    'pipeline',
  ],
  'Wi-Fi': [
    'wifi',
    'wi-fi',
    'internet',
    'network',
    'slow',
    'disconnect',
    'router',
    'lan',
  ],
  Power: [
    'power',
    'light',
    'electricity',
    'fan',
    'cut',
    'outage',
    'voltage',
    'fuse',
  ],
  Maintenance: [
    'lift',
    'elevator',
    'door',
    'bench',
    'ac',
    'broken',
    'hinge',
    'lock',
  ],
  Cleanliness: [
    'dustbin',
    'garbage',
    'waste',
    'trash',
    'hygiene',
    'litter',
    'overflowing',
    'bin',
    'sanitation',
    'smell',
    'sweep',
  ],
  Safety: [
    'pothole',
    'damage',
    'fall',
    'slip',
    'damaged roads',
    'fire',
    'hazard',
    'spark',
    'exposed wire',
    'railing',
    'wet floor',
  ],
  'Tech Issues': [
    'socket',
    'sockets',
    'plug',
    'projector',
    'projectors',
    'hdmi',
    'smartboard',
    'computer lab',
    'pc',
    'monitor',
    'keyboard',
    'ups',
    'server',
  ],
  'Lab Issues': [
    'phy lab',
    'physics lab',
    'ece lab',
    'electronics lab',
    'mechanical lab',
    'mech lab',
    'chem lab',
    'chemistry lab',
    'oscilloscope',
    'multimeter',
    'breadboard',
    'soldering',
    'lathe',
    'cnc',
    'spectrometer',
    'burette',
    'titration',
    'microscope',
    'function generator',
    'power supply',
  ],
};

/** Safety keywords that immediately escalate severity to Critical */
const SAFETY_ESCALATION_TERMS = new Set<string>([
  'fire',
  'hazard',
  'spark',
  'exposed wire',
  'pothole',
  'damaged roads',
  'fall',
  'slip',
  'railing',
  'wet floor',
]);

/** Tie-breaking order: specific/safety domains win ties before general ones */
const MATCH_ORDER: Exclude<Category, 'Other'>[] = [
  'Safety',
  'Lab Issues',
  'Tech Issues',
  'Cleanliness',
  'Water',
  'Wi-Fi',
  'Power',
  'Maintenance',
];

const KEYWORD_RULES: Record<Exclude<Category, 'Other'>, KeywordRule[]> = {
  Water: [
    { label: 'water', pattern: /\bwaters?\b/ },
    { label: 'tap', pattern: /\btaps?\b/ },
    { label: 'pressure', pattern: /\bpressure\b/ },
    { label: 'washroom', pattern: /\bwashrooms?\b/ },
    { label: 'leak', pattern: /\bleak(?:s|ing|ed|age)?\b/ },
    { label: 'dry', pattern: /\bdry\b/ },
    { label: 'drink', pattern: /\bdrink(?:s|ing)?\b/ },
    { label: 'supply', pattern: /\bsupply\b/ },
    { label: 'pipeline', pattern: /\bpipelines?\b/ },
  ],
  'Wi-Fi': [
    { label: 'wifi', pattern: /\bwifi\b/ },
    { label: 'internet', pattern: /\binternet\b/ },
    { label: 'network', pattern: /\bnetworks?\b/ },
    { label: 'slow', pattern: /\bslow(?:ly|ness|er)?\b/ },
    { label: 'disconnect', pattern: /\bdisconnect(?:s|ed|ing|ion|ions)?\b/ },
    { label: 'router', pattern: /\brouters?\b/ },
    { label: 'lan', pattern: /\blan\b/ },
  ],
  Power: [
    { label: 'power', pattern: /\bpower\b/ },
    { label: 'light', pattern: /\blight(?:s|ing)?\b/ },
    { label: 'electricity', pattern: /\belectric(?:ity|al)?\b/ },
    { label: 'fan', pattern: /\bfans?\b/ },
    { label: 'cut', pattern: /\bcuts?\b/ },
    { label: 'outage', pattern: /\boutages?\b/ },
    { label: 'voltage', pattern: /\bvoltages?\b/ },
    { label: 'fuse', pattern: /\bfuses?\b/ },
  ],
  Maintenance: [
    { label: 'lift', pattern: /\blifts?\b/ },
    { label: 'elevator', pattern: /\belevators?\b/ },
    { label: 'door', pattern: /\bdoors?\b/ },
    { label: 'bench', pattern: /\bbench(?:es)?\b/ },
    { label: 'ac', pattern: /\bac\b/ },
    { label: 'broken', pattern: /\bbroken\b/ },
    { label: 'hinge', pattern: /\bhinges?\b/ },
    { label: 'lock', pattern: /\blocks?(?:ed)?\b/ },
  ],
  Cleanliness: [
    { label: 'dustbin', pattern: /\bdustbins?\b/ },
    { label: 'garbage', pattern: /\bgarbage\b/ },
    { label: 'waste', pattern: /\bwaste\b/ },
    { label: 'trash', pattern: /\btrash\b/ },
    { label: 'hygiene', pattern: /\bhygien(?:e|ic)\b/ },
    { label: 'litter', pattern: /\blitter(?:ed|ing)?\b/ },
    { label: 'overflowing', pattern: /\boverflow(?:s|ed|ing)?\b/ },
    { label: 'bin', pattern: /\bbins?\b/ },
    { label: 'sanitation', pattern: /\bsanitation\b/ },
    { label: 'smell', pattern: /\bsmell(?:s|y|ing)?\b/ },
    { label: 'sweep', pattern: /\bsweep(?:ing|er)?|swept\b/ },
  ],
  Safety: [
    { label: 'damaged roads', pattern: /\bdamaged\s+roads?\b/, isPhrase: true },
    { label: 'exposed wire', pattern: /\bexposed\s+wires?\b/, isPhrase: true },
    { label: 'wet floor', pattern: /\bwet\s+floors?\b/, isPhrase: true },
    { label: 'pothole', pattern: /\bpotholes?\b/ },
    { label: 'damage', pattern: /\bdamag(?:e|ed|ing)\b/ },
    { label: 'fall', pattern: /\bfalls?|falling\b/ },
    { label: 'slip', pattern: /\bslips?|slippery|slipping\b/ },
    { label: 'fire', pattern: /\bfires?\b/ },
    { label: 'hazard', pattern: /\bhazards?|hazardous\b/ },
    { label: 'spark', pattern: /\bsparks?|sparking\b/ },
    { label: 'railing', pattern: /\brailings?\b/ },
  ],
  'Tech Issues': [
    { label: 'computer lab', pattern: /\bcomputer\s+labs?\b/, isPhrase: true },
    { label: 'socket', pattern: /\bsockets?\b/ },
    { label: 'plug', pattern: /\bplugs?(?:ged)?\b/ },
    { label: 'projector', pattern: /\bprojectors?\b/ },
    { label: 'hdmi', pattern: /\bhdmi\b/ },
    { label: 'smartboard', pattern: /\bsmart\s*boards?\b/ },
    { label: 'pc', pattern: /\bpcs?\b/ },
    { label: 'monitor', pattern: /\bmonitors?\b/ },
    { label: 'keyboard', pattern: /\bkeyboards?\b/ },
    { label: 'ups', pattern: /\bups\b/ },
    { label: 'server', pattern: /\bservers?\b/ },
  ],
  'Lab Issues': [
    { label: 'phy lab', pattern: /\bphy\s+labs?\b/, isPhrase: true },
    { label: 'physics lab', pattern: /\bphysics\s+labs?\b/, isPhrase: true },
    { label: 'ece lab', pattern: /\bece\s+labs?\b/, isPhrase: true },
    { label: 'electronics lab', pattern: /\belectronics\s+labs?\b/, isPhrase: true },
    { label: 'mechanical lab', pattern: /\bmechanical\s+labs?\b/, isPhrase: true },
    { label: 'mech lab', pattern: /\bmech\s+labs?\b/, isPhrase: true },
    { label: 'chem lab', pattern: /\bchem\s+labs?\b/, isPhrase: true },
    { label: 'chemistry lab', pattern: /\bchemistry\s+labs?\b/, isPhrase: true },
    { label: 'function generator', pattern: /\bfunction\s+generators?\b/, isPhrase: true },
    { label: 'power supply', pattern: /\bpower\s+suppl(?:y|ies)\b/, isPhrase: true },
    { label: 'oscilloscope', pattern: /\boscilloscopes?\b/ },
    { label: 'multimeter', pattern: /\bmultimeters?\b/ },
    { label: 'breadboard', pattern: /\bbreadboards?\b/ },
    { label: 'soldering', pattern: /\bsoldering\b/ },
    { label: 'lathe', pattern: /\blathes?\b/ },
    { label: 'cnc', pattern: /\bcnc\b/ },
    { label: 'spectrometer', pattern: /\bspectrometers?\b/ },
    { label: 'burette', pattern: /\bburettes?\b/ },
    { label: 'titration', pattern: /\btitration\b/ },
    { label: 'microscope', pattern: /\bmicroscopes?\b/ },
  ],
};

const HOTSPOT_TITLES: Record<Category, string> = {
  Water: 'Supply & Washroom Issues',
  'Wi-Fi': 'Network & Router Disruptions',
  Power: 'Electrical & Voltage Issues',
  Maintenance: 'Lifts, Doors & Fixtures',
  Cleanliness: 'Waste & Hygiene Alerts',
  Safety: 'Hazard & Perimeter Safety',
  'Tech Issues': 'AV, Sockets & Computing',
  'Lab Issues': 'Department Lab Equipment',
  Other: 'General Campus Feedback',
};

const RECOMMENDED_ACTIONS: Record<Category, string> = {
  Water: 'Inspect overhead tank levels, pipeline valves, and washroom taps.',
  'Wi-Fi': 'Check access points, router uptime, LAN ports, and DHCP leases.',
  Power: 'Dispatch electrical team to inspect breaker panels, fuse boxes, and voltage stability.',
  Maintenance: 'Assign estate maintenance crew for hardware inspection, hinges, locks, or lift service.',
  Cleanliness: 'Alert housekeeping team to clear overflowing bins, sweep area, and sanitize.',
  Safety: 'Flag for urgent safety walk-through, cordon off hazard zone, and schedule immediate repair.',
  'Tech Issues': 'Notify IT / AV support to test projectors, HDMI cables, wall sockets, and UPS backup.',
  'Lab Issues': 'Route to lab instructor & department technician for equipment calibration or replacement.',
  Other: 'Review manually with campus admin / student affairs to assign the right department.',
};

/**
 * Normalizes student issue text deterministically:
 * - Lowercase
 * - Standardize "wi-fi" / "wi fi" -> "wifi"
 * - Strip punctuation into single spaces
 * - Collapse whitespace and trim
 */
export function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/wi[\s-]+fi/g, 'wifi')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface CategorizationResult {
  category: Category;
  normalizedText: string;
  matchedKeywords: string[];
  matchType: MatchType;
  explanation: string;
}

/**
 * Deterministically classifies a report description using weighted phrase & token rules.
 * Multi-word phrases receive weight 3 so e.g. "power supply" maps to Lab Issues instead of Power.
 */
export function categorizeReport(description: string): CategorizationResult {
  const normalizedText = normalizeText(description);

  if (!normalizedText) {
    return {
      category: 'Other',
      normalizedText: '',
      matchedKeywords: [],
      matchType: 'fallback',
      explanation: 'Why Other? No readable text was provided to match against ECHO rules.',
    };
  }

  let bestCategory: Category = 'Other';
  let bestMatches: string[] = [];
  let bestScore = 0;
  let bestHasPhrase = false;

  for (const category of MATCH_ORDER) {
    const matched: string[] = [];
    let score = 0;
    let hasPhrase = false;

    for (const rule of KEYWORD_RULES[category]) {
      if (rule.pattern.test(normalizedText)) {
        matched.push(rule.label);
        if (rule.isPhrase) {
          score += 3;
          hasPhrase = true;
        } else {
          score += 1;
        }
      }
    }

    if (score > bestScore) {
      bestCategory = category;
      bestMatches = matched;
      bestScore = score;
      bestHasPhrase = hasPhrase;
    }
  }

  if (bestCategory === 'Other' || bestMatches.length === 0) {
    return {
      category: 'Other',
      normalizedText,
      matchedKeywords: [],
      matchType: 'fallback',
      explanation:
        'Why Other? No preset keyword or lab/safety phrase matched this report, so ECHO routed it to manual triage.',
    };
  }

  const matchType: MatchType = bestHasPhrase ? 'phrase' : 'keyword';
  const matchedList = bestMatches.slice(0, 4).map((m) => `"${m}"`).join(', ');
  const explanation =
    matchType === 'phrase'
      ? `Matched ${bestCategory} phrase rule via ${matchedList}.`
      : `Matched ${bestCategory} keyword rule via ${matchedList}.`;

  return {
    category: bestCategory,
    normalizedText,
    matchedKeywords: bestMatches,
    matchType,
    explanation,
  };
}

export function hasSafetyEscalationKeyword(
  category: Category,
  matchedKeywords: string[]
): boolean {
  if (category !== 'Safety') return false;
  return matchedKeywords.some((kw) => SAFETY_ESCALATION_TERMS.has(kw));
}

export function getPriorityForCluster(
  count: number,
  category: Category,
  matchedKeywords: string[]
): { priority: Priority; safetyEscalated: boolean; reason: string } {
  const safetyEscalated = hasSafetyEscalationKeyword(category, matchedKeywords);

  if (count >= 3) {
    return {
      priority: 'Critical',
      safetyEscalated,
      reason: `${count} reports in same location & category (meets 3+ Critical threshold).`,
    };
  }

  if (safetyEscalated) {
    const trigger = matchedKeywords.find((kw) => SAFETY_ESCALATION_TERMS.has(kw)) ?? 'safety hazard';
    return {
      priority: 'Critical',
      safetyEscalated: true,
      reason: `Safety escalation triggered by hazard keyword "${trigger}".`,
    };
  }

  if (count === 2) {
    return {
      priority: 'High',
      safetyEscalated: false,
      reason: '2 linked reports in same location & category (meets hotspot threshold).',
    };
  }

  if (category === 'Wi-Fi') {
    return {
      priority: 'Medium',
      safetyEscalated: false,
      reason: 'Single informational Wi-Fi report — monitoring for repeat drops.',
    };
  }

  return {
    priority: 'Medium',
    safetyEscalated: false,
    reason: 'Single report logged — escalates to hotspot when a 2nd linked report arrives.',
  };
}

export function getHotspotTitle(category: Category): string {
  return HOTSPOT_TITLES[category];
}

function getUniqueKeywords(reports: Report[]): string[] {
  const counts = new Map<string, number>();
  for (const report of reports) {
    for (const keyword of report.matchedKeywords) {
      counts.set(keyword, (counts.get(keyword) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([keyword]) => keyword);
}

/**
 * Generates an instant local deterministic summary with zero external dependency.
 */
export function getLocalSummary(
  category: Category,
  block: Block,
  reports: Report[],
  matchedKeywords: string[],
  priority: Priority,
  safetyEscalated: boolean
): string {
  const count = reports.length;
  const locName = LOCATION_MAP[block]?.displayName ?? block;
  const signalPhrase =
    matchedKeywords.length > 0
      ? ` Signals: ${matchedKeywords.slice(0, 4).join(', ')}.`
      : '';

  if (safetyEscalated) {
    return `${count} ${category.toLowerCase()} ${count === 1 ? 'report' : 'reports'} at ${locName} escalated to Critical due to a safety/hazard signal.${signalPhrase} Recommended: ${RECOMMENDED_ACTIONS[category]}`;
  }

  if (count >= 2) {
    const severityNote =
      priority === 'Critical'
        ? 'Meets Critical threshold (3+ reports).'
        : 'Recurring pattern detected at this location.';
    return `${count} linked ${category.toLowerCase()} reports at ${locName}. ${severityNote}${signalPhrase} Recommended: ${RECOMMENDED_ACTIONS[category]}`;
  }

  return `Single ${category.toLowerCase()} report at ${locName}.${signalPhrase} Monitoring for additional linked reports before escalating.`;
}

const PRIORITY_RANK: Record<Priority, number> = {
  Critical: 3,
  High: 2,
  Medium: 1,
};

/**
 * Groups reports by **location + category** so the DSATM isometric map pins,
 * KPIs, ECHO Insights rail, and Hotspot Drawer remain perfectly synchronized.
 */
export function buildHotspots(
  reports: Report[],
  statuses: HotspotStatusMap
): { hotspots: Hotspot[]; singleReports: Hotspot[]; allClusters: Hotspot[] } {
  const grouped = new Map<string, { block: Block; category: Category; reports: Report[] }>();

  for (const report of reports) {
    const key = makeHotspotKey(report.block, report.category);
    const existing = grouped.get(key);
    if (existing) {
      existing.reports.push(report);
    } else {
      grouped.set(key, {
        block: report.block,
        category: report.category,
        reports: [report],
      });
    }
  }

  const allClusters: Hotspot[] = [];

  for (const [id, group] of grouped.entries()) {
    const sortedReports = [...group.reports].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const reportCount = sortedReports.length;
    const matchedKeywords = getUniqueKeywords(sortedReports);
    const { priority, safetyEscalated, reason } = getPriorityForCluster(
      reportCount,
      group.category,
      matchedKeywords
    );
    const status: Status = statuses[id] ?? 'Open';
    const isHotspot = reportCount >= 2 || safetyEscalated;
    const displayName = LOCATION_MAP[group.block]?.displayName ?? group.block;

    allClusters.push({
      id,
      block: group.block,
      category: group.category,
      title: getHotspotTitle(group.category),
      priority,
      status,
      reportCount,
      reports: sortedReports,
      blocks: [group.block],
      shortBlocksLabel: displayName,
      latestAt: sortedReports[0].createdAt,
      summary: getLocalSummary(
        group.category,
        group.block,
        sortedReports,
        matchedKeywords,
        priority,
        safetyEscalated
      ),
      explanation: reason,
      matchedKeywords,
      isHotspot,
      safetyEscalated,
    });
  }

  const sortClusters = (a: Hotspot, b: Hotspot) => {
    const aResolved = a.status === 'Resolved' ? 1 : 0;
    const bResolved = b.status === 'Resolved' ? 1 : 0;
    if (aResolved !== bResolved) return aResolved - bResolved;

    const pDiff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
    if (pDiff !== 0) return pDiff;

    if (b.reportCount !== a.reportCount) return b.reportCount - a.reportCount;

    return new Date(b.latestAt).getTime() - new Date(a.latestAt).getTime();
  };

  allClusters.sort(sortClusters);

  const hotspots = allClusters.filter((g) => g.isHotspot);
  const singleReports = allClusters.filter((g) => !g.isHotspot);

  return { hotspots, singleReports, allClusters };
}

export function isGeminiConfigured(): boolean {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  return typeof key === 'string' && key.trim().length > 0;
}

/**
 * Optional AI summary helper with graceful local fallback.
 * Defaults to instant deterministic summary when `useAI` is false or no API key is configured.
 */
export async function summarizeHotspot(
  hotspot: Hotspot,
  options: { useAI?: boolean } = {}
): Promise<SummaryResult> {
  const localText = getLocalSummary(
    hotspot.category,
    hotspot.block,
    hotspot.reports,
    hotspot.matchedKeywords,
    hotspot.priority,
    hotspot.safetyEscalated
  );

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  if (!options.useAI || !apiKey) {
    return {
      text: localText,
      source: 'local',
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 10000);

  try {
    const anonymizedLines = hotspot.reports
      .slice(0, 12)
      .map((r, idx) => `${idx + 1}. [${r.block}] ${r.description}`)
      .join('\n');

    const prompt = [
      'You are an operations triage assistant for DSATM Bengaluru campus facilities.',
      `Summarize the following ${hotspot.category} issue cluster at ${hotspot.block} (${hotspot.reportCount} reports, priority: ${hotspot.priority}) in at most 2 concise sentences.`,
      'State the core pattern and one practical next action. Do not invent names, emails, or facts not present in the reports.',
      '',
      'Anonymized reports:',
      anonymizedLines,
    ].join('\n');

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 120,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const aiText = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('')
      .trim();

    if (!aiText) throw new Error('Empty summary returned');

    return { text: aiText, source: 'ai' };
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'AI request timed out — showing local summary.'
        : 'AI summary unavailable — fell back to local summary.';

    return {
      text: localText,
      source: 'local',
      fallbackUsed: true,
      error: message,
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
