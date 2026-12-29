import type { Block, Report } from '../types/echo';
import { categorizeReport } from '../utils/clustering';

interface SeedEntry {
  sampleKey: string;
  block: Block;
  description: string;
  minutesAgo: number;
}

const SAMPLE_SEEDS: SeedEntry[] = [
  // 1. A Block — Critical Water Hotspot (5 reports)
  {
    sampleKey: 'seed-a-water-1',
    block: 'A Block',
    description: 'No drinking water coming from the 2nd floor RO water cooler near Admin corridor.',
    minutesAgo: 9,
  },
  {
    sampleKey: 'seed-a-water-2',
    block: 'A Block',
    description: 'Major water leak under washroom sink pipe pooling across ground floor lobby.',
    minutesAgo: 21,
  },
  {
    sampleKey: 'seed-a-water-3',
    block: 'A Block',
    description: 'Very low pressure in 1st floor washroom taps since morning hours.',
    minutesAgo: 38,
  },
  {
    sampleKey: 'seed-a-water-4',
    block: 'A Block',
    description: 'Overhead water tank overflow dripping down east staircase wall.',
    minutesAgo: 62,
  },
  {
    sampleKey: 'seed-a-water-5',
    block: 'A Block',
    description: 'RO purifier filter alarm blinking red; drinking water smells metallic.',
    minutesAgo: 94,
  },

  // 2. C Block — High Power & Fans Hotspot (4 reports)
  {
    sampleKey: 'seed-c-power-1',
    block: 'C Block',
    description: 'Three ceiling fans and flickering tube light stopped working in Room C-204.',
    minutesAgo: 14,
  },
  {
    sampleKey: 'seed-c-power-2',
    block: 'C Block',
    description: 'Repeated power cut and voltage fluctuation during afternoon ECE lectures.',
    minutesAgo: 33,
  },
  {
    sampleKey: 'seed-c-power-3',
    block: 'C Block',
    description: 'Wall charging sockets dead along 3rd floor seminar bench row.',
    minutesAgo: 58,
  },
  {
    sampleKey: 'seed-c-power-4',
    block: 'C Block',
    description: 'UPS backup failed briefly causing power outage across corridor lights.',
    minutesAgo: 105,
  },

  // 3. Library — Wi-Fi Outage Hotspot (3 reports)
  {
    sampleKey: 'seed-lib-wifi-1',
    block: 'Library',
    description: 'Complete Wi-Fi outage in Central Library reading hall; zero internet access.',
    minutesAgo: 17,
  },
  {
    sampleKey: 'seed-lib-wifi-2',
    block: 'Library',
    description: 'DSATM-Student Wi-Fi keeps disconnecting near digital reference desks.',
    minutesAgo: 44,
  },
  {
    sampleKey: 'seed-lib-wifi-3',
    block: 'Library',
    description: 'Very slow Wi-Fi bandwidth on 1st floor mezzanine; captive portal loops.',
    minutesAgo: 88,
  },

  // 4. Canteen / Food Court — Waste / Dustbins Hotspot (2 reports)
  {
    sampleKey: 'seed-canteen-clean-1',
    block: 'Canteen / Food Court',
    description: 'Dustbin full near juice counter with overflowing food waste and foul odor.',
    minutesAgo: 28,
  },
  {
    sampleKey: 'seed-canteen-clean-2',
    block: 'Canteen / Food Court',
    description: 'Garbage overflow behind outdoor seating needs cleaning after lunch rush.',
    minutesAgo: 71,
  },

  // 5. Main Entrance Gate — Roads & Safety (2 reports)
  {
    sampleKey: 'seed-gate-safety-1',
    block: 'Main Entrance Gate',
    description: 'Unsafe pothole and dim security light near Kanakapura Road entrance barricade.',
    minutesAgo: 31,
  },
  {
    sampleKey: 'seed-gate-safety-2',
    block: 'Main Entrance Gate',
    description: 'Broken road divider creates traffic safety hazard for pedestrians crossing gate.',
    minutesAgo: 79,
  },
];

export const SAMPLE_REPORT_COUNT = SAMPLE_SEEDS.length;

export function createSampleReports(): Report[] {
  const now = Date.now();
  return SAMPLE_SEEDS.map((seed, index) => {
    const categorized = categorizeReport(seed.description);
    return {
      id: `SEED-${String(index + 1).padStart(2, '0')}`,
      block: seed.block,
      description: seed.description,
      normalizedText: categorized.normalizedText,
      category: categorized.category,
      matchedKeywords: categorized.matchedKeywords,
      matchType: categorized.matchType,
      explanation: categorized.explanation,
      createdAt: new Date(now - seed.minutesAgo * 60_000).toISOString(),
      sampleKey: seed.sampleKey,
    };
  });
}
