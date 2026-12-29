import type {
  Block,
  Category,
  Hotspot,
  HotspotStatusMap,
  MatchType,
  Priority,
  Report,
  Status,
} from '../types/echo';
import { makeHotspotKey } from './format';

interface CategoryRule {
  category: Category;
  phrases: string[];
  keywords: string[];
}

const SAFETY_ESCALATION_TERMS = [
  'spark',
  'sparking',
  'fire',
  'smoke',
  'shock',
  'short circuit',
  'live wire',
  'exposed wire',
  'hazard',
  'unsafe',
  'slippery',
  'gas leak',
  'chemical spill',
  'fallen tree',
  'emergency',
  'dark staircase',
  'broken railing',
  'glass',
  'collapse',
  'injury',
  'cctv',
  'street light',
];

const CATEGORY_RULES: CategoryRule[] = [
  {
    category: 'Safety',
    phrases: [
      'short circuit',
      'live wire',
      'exposed wire',
      'gas leak',
      'chemical spill',
      'dark staircase',
      'broken railing',
      'fire extinguisher',
      'emergency exit',
      'wet floor hazard',
      'security gate',
    ],
    keywords: [
      'safety',
      'hazard',
      'unsafe',
      'fire',
      'smoke',
      'spark',
      'sparking',
      'shock',
      'cctv',
      'security',
      'slippery',
      'injury',
      'emergency',
      'railing',
      'barricade',
      'stray',
    ],
  },
  {
    category: 'Water',
    phrases: [
      'no water',
      'low pressure',
      'water cooler',
      'drinking water',
      'ro purifier',
      'water leak',
      'pipe burst',
      'overflowing tank',
      'restroom water',
    ],
    keywords: [
      'water',
      'tap',
      'pressure',
      'washroom',
      'leak',
      'leaking',
      'dry',
      'drink',
      'drinking',
      'purifier',
      'cooler',
      'pipe',
      'plumbing',
      'sewage',
      'drain',
    ],
  },
  {
    category: 'Wi-Fi',
    phrases: [
      'no internet',
      'wi-fi down',
      'wifi down',
      'access point',
      'captive portal',
      'cannot connect',
      'network outage',
      'packet loss',
    ],
    keywords: [
      'wifi',
      'wi-fi',
      'internet',
      'network',
      'slow',
      'disconnect',
      'disconnecting',
      'router',
      'bandwidth',
      'hotspot',
      'signal',
      'lan',
      'ethernet',
    ],
  },
  {
    category: 'Power',
    phrases: [
      'power cut',
      'power outage',
      'no power',
      'tube light',
      'voltage fluctuation',
      'socket dead',
      'ups backup',
      'flickering light',
    ],
    keywords: [
      'power',
      'light',
      'lights',
      'electricity',
      'electric',
      'fan',
      'fans',
      'cut',
      'outage',
      'voltage',
      'ups',
      'generator',
      'socket',
      'switch',
      'breaker',
      'blackout',
    ],
  },
  {
    category: 'Labs',
    phrases: [
      'lab system',
      'oscilloscope broken',
      '3d printer',
      'fume hood',
      'workbench',
      'lab equipment',
      'circuit board',
      'microscope',
      'hardware kit',
      'cnc machine',
    ],
    keywords: [
      'lab',
      'labs',
      'oscilloscope',
      'soldering',
      'microscope',
      'equipment',
      'apparatus',
      'instrument',
      'breadboard',
      'multimeter',
      'compiler',
      'server',
      'gpu',
      'workstation',
    ],
  },
  {
    category: 'Tech',
    phrases: [
      'projector not working',
      'smart board',
      'mic not working',
      'audio system',
      'display cable',
      'hdmi port',
      'printer jam',
      'attendance portal',
    ],
    keywords: [
      'projector',
      'hdmi',
      'screen',
      'mic',
      'microphone',
      'speaker',
      'audio',
      'smartboard',
      'display',
      'monitor',
      'keyboard',
      'mouse',
      'printer',
      'scanner',
      'software',
      'portal',
      'biometric',
    ],
  },
  {
    category: 'Cleanliness',
    phrases: [
      'dustbin full',
      'garbage overflow',
      'bad smell',
      'foul odor',
      'dirty washroom',
      'needs cleaning',
      'food waste',
      'unclean floor',
    ],
    keywords: [
      'clean',
      'cleanliness',
      'dirty',
      'garbage',
      'trash',
      'dustbin',
      'smell',
      'odor',
      'hygiene',
      'sanitation',
      'litter',
      'waste',
      'mess',
      'spill',
      'mosquito',
      'stain',
    ],
  },
  {
    category: 'Maintenance',
    phrases: [
      'lift stuck',
      'door latch',
      'air conditioner',
      'window glass',
      'broken bench',
      'ceiling tile',
      'pothole',
      'chair broken',
    ],
    keywords: [
      'lift',
      'elevator',
      'door',
      'bench',
      'ac',
      'broken',
      'chair',
      'desk',
      'window',
      'lock',
      'hinge',
      'roof',
      'ceiling',
      'wall',
      'paint',
      'floor',
      'tile',
      'parking',
      'crack',
      'pothole',
    ],
  },
];

const RECOMMENDED_ACTIONS: Record<Category, string> = {
  Water: 'Dispatch plumbing team to inspect valve pressure, purifier filters, and supply lines.',
  'Wi-Fi': 'Ask IT Network Ops to reboot nearby access points and verify DHCP/uplink load.',
  Power: 'Assign campus electrician to inspect distribution panel, UPS backup, and lighting circuit.',
  Maintenance: 'Schedule Estate & Facilities repair crew with replacement hardware and safety tape.',
  Cleanliness: 'Route housekeeping supervisor for immediate sanitation sweep and bin clearance.',
  Safety: 'Notify Campus Security & Safety Officer immediately; cordon area until cleared.',
  Labs: 'Alert respective Department Lab Assistant to quarantine faulty gear and log calibration.',
  Tech: 'Create priority AV/IT ticket to test cables, firmware, and classroom display hardware.',
  Other: 'Review report details manually and route to the nearest DSATM block coordinator.',
};

export interface CategorizationResult {
  normalizedText: string;
  category: Category;
  matchedKeywords: string[];
  matchType: MatchType;
  explanation: string;
}

export function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function categorizeReport(description: string): CategorizationResult {
  const normalizedText = normalizeText(description);

  let bestMatch: {
    category: Category;
    matchedKeywords: string[];
    matchType: MatchType;
    score: number;
  } | null = null;

  for (const rule of CATEGORY_RULES) {
    const matchedPhrases = rule.phrases.filter((phrase) =>
      normalizedText.includes(phrase)
    );
    const matchedWords = rule.keywords.filter((kw) => {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'i');
      return regex.test(normalizedText);
    });

    const combined = Array.from(new Set([...matchedPhrases, ...matchedWords]));
    const score = matchedPhrases.length * 3 + matchedWords.length;

    if (score > 0 && (!bestMatch || score > bestMatch.score)) {
      bestMatch = {
        category: rule.category,
        matchedKeywords: combined,
        matchType: matchedPhrases.length > 0 ? 'phrase' : 'keyword',
        score,
      };
    }
  }

  if (!bestMatch) {
    return {
      normalizedText,
      category: 'Other',
      matchedKeywords: [],
      matchType: 'fallback',
      explanation:
        'No deterministic category keyword matched; filed under Other for manual triage.',
    };
  }

  const label =
    bestMatch.matchType === 'phrase' ? 'phrase rule' : 'keyword rule';
  const topTerms = bestMatch.matchedKeywords.slice(0, 3).join(', ');

  return {
    normalizedText,
    category: bestMatch.category,
    matchedKeywords: bestMatch.matchedKeywords,
    matchType: bestMatch.matchType,
    explanation: `Matched ${bestMatch.category} via ${label} (${topTerms}).`,
  };
}

export function hasSafetyEscalation(
  category: Category,
  matchedKeywords: string[],
  descriptions: string[] = []
): boolean {
  if (category === 'Safety') return true;
  const haystacks = [
    ...matchedKeywords.map((k) => k.toLowerCase()),
    ...descriptions.map((d) => d.toLowerCase()),
  ];
  return SAFETY_ESCALATION_TERMS.some((term) =>
    haystacks.some((text) => text.includes(term))
  );
}

export function getPriorityForCluster(
  reportCount: number,
  category: Category,
  matchedKeywords: string[],
  descriptions: string[] = []
): { priority: Priority; safetyEscalated: boolean } {
  const safetyEscalated =
    hasSafetyEscalation(category, matchedKeywords, descriptions) &&
    (category === 'Safety' ||
      SAFETY_ESCALATION_TERMS.some((term) =>
        matchedKeywords.some((k) => k.toLowerCase().includes(term)) ||
        descriptions.some((d) => d.toLowerCase().includes(term))
      ));

  if (safetyEscalated && (category === 'Safety' || reportCount >= 1)) {
    return { priority: 'Critical', safetyEscalated: true };
  }
  if (reportCount >= 3) {
    return { priority: 'Critical', safetyEscalated: false };
  }
  if (reportCount === 2) {
    return { priority: 'High', safetyEscalated: false };
  }
  return { priority: 'Low', safetyEscalated: false };
}

export function summarizeHotspot(hotspot: Pick<
  Hotspot,
  'block' | 'category' | 'reportCount' | 'priority' | 'safetyEscalated' | 'matchedKeywords' | 'reports'
>): string {
  const countLabel =
    hotspot.reportCount === 1
      ? '1 isolated report'
      : `${hotspot.reportCount} linked reports`;
  const signals =
    hotspot.matchedKeywords.length > 0
      ? ` Recurring terms: ${hotspot.matchedKeywords.slice(0, 4).join(', ')}.`
      : '';
  const escalation = hotspot.safetyEscalated
    ? ' Immediately flagged Critical under safety-hazard escalation rules.'
    : '';
  const latestSnippet = hotspot.reports[0]?.description
    ? ` Latest note: "${hotspot.reports[0].description.slice(0, 90)}${
        hotspot.reports[0].description.length > 90 ? '…' : ''
      }"`
    : '';

  return `${countLabel} of ${hotspot.category} issues clustered at ${hotspot.block} (${hotspot.priority} severity).${escalation}${signals}${latestSnippet}`;
}

export function isGeminiConfigured(): boolean {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  return typeof key === 'string' && key.trim().length > 0;
}

export async function generateAiSummary(
  hotspot: Hotspot
): Promise<{ summary: string; source: 'gemini' | 'local'; note?: string }> {
  const fallback = summarizeHotspot(hotspot);
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return {
      summary: fallback,
      source: 'local',
      note: 'No VITE_GEMINI_API_KEY set — showing instant local summary.',
    };
  }

  try {
    const reportLines = hotspot.reports
      .slice(0, 6)
      .map((r, i) => `${i + 1}. ${r.description}`)
      .join('\n');

    const prompt = [
      'You are ECHO, a concise campus facilities triage assistant for DSATM Bengaluru.',
      `Summarize this ${hotspot.priority} ${hotspot.category} cluster at ${hotspot.block} in 2 crisp sentences and suggest 1 immediate action.`,
      'Reports:',
      reportLines,
    ].join('\n');

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 140 },
      }),
    });

    if (!response.ok) {
      return {
        summary: fallback,
        source: 'local',
        note: `Gemini returned HTTP ${response.status} — fell back to local summary.`,
      };
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) {
      return {
        summary: fallback,
        source: 'local',
        note: 'Empty Gemini response — showing local summary.',
      };
    }

    return { summary: text, source: 'gemini' };
  } catch {
    return {
      summary: fallback,
      source: 'local',
      note: 'Offline or rate-limited — automatically fell back to local summary.',
    };
  }
}

const PRIORITY_RANK: Record<Priority, number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

const STATUS_RANK: Record<Status, number> = {
  Open: 3,
  'In Progress': 2,
  Resolved: 1,
};

export interface ClusterBundle {
  hotspots: Hotspot[];
  singleReports: Hotspot[];
  allClusters: Hotspot[];
}

export function buildHotspots(
  reports: Report[],
  statuses: HotspotStatusMap
): ClusterBundle {
  const groups = new Map<string, { block: Block; category: Category; reports: Report[] }>();

  for (const report of reports) {
    const key = makeHotspotKey(report.block, report.category);
    const existing = groups.get(key);
    if (existing) {
      existing.reports.push(report);
    } else {
      groups.set(key, {
        block: report.block,
        category: report.category,
        reports: [report],
      });
    }
  }

  const allClusters: Hotspot[] = [];

  for (const [id, group] of groups.entries()) {
    const sortedReports = [...group.reports].sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
    );
    const matchedKeywords = Array.from(
      new Set(sortedReports.flatMap((r) => r.matchedKeywords))
    );
    const descriptions = sortedReports.map((r) => r.description);

    const { priority, safetyEscalated } = getPriorityForCluster(
      sortedReports.length,
      group.category,
      matchedKeywords,
      descriptions
    );

    const status: Status = statuses[id] ?? 'Open';
    const isHotspot = sortedReports.length >= 2 || safetyEscalated;

    const firstReported = sortedReports[sortedReports.length - 1]?.createdAt ?? new Date().toISOString();
    const lastUpdated = sortedReports[0]?.createdAt ?? firstReported;

    const partial: Hotspot = {
      id,
      block: group.block,
      category: group.category,
      label: `${group.category} @ ${group.block}`,
      reportCount: sortedReports.length,
      reports: sortedReports,
      priority,
      status,
      isHotspot,
      safetyEscalated,
      matchedKeywords,
      summary: '',
      recommendedAction: RECOMMENDED_ACTIONS[group.category],
      firstReported,
      lastUpdated,
    };

    partial.summary = summarizeHotspot(partial);
    allClusters.push(partial);
  }

  allClusters.sort((a, b) => {
    if (STATUS_RANK[b.status] !== STATUS_RANK[a.status]) {
      return STATUS_RANK[b.status] - STATUS_RANK[a.status];
    }
    if (PRIORITY_RANK[b.priority] !== PRIORITY_RANK[a.priority]) {
      return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
    }
    if (b.reportCount !== a.reportCount) {
      return b.reportCount - a.reportCount;
    }
    return Date.parse(b.lastUpdated) - Date.parse(a.lastUpdated);
  });

  const hotspots = allClusters.filter((c) => c.isHotspot);
  const singleReports = allClusters.filter((c) => !c.isHotspot);

  return { hotspots, singleReports, allClusters };
}
