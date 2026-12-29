import type { Block, Report } from '../types/echo';
import { categorizeReport } from '../utils/clustering';

interface SampleSeed {
  sampleKey: string;
  block: Block;
  description: string;
  minutesAgo: number;
}

/**
 * 21 Illustrative Demo Reports for DSATM Bengaluru (zero PII — no names, emails, or roll numbers).
 * Spans ALL 10 DSATM campus zones and ALL 9 clustering categories:
 * - Water @ Block A (3)                 -> Critical (Red)
 * - Lab Issues @ Block B (3)            -> Critical (Red)
 * - Safety @ Main Entrance Gate (2)     -> Critical (Red via safety hazard keywords)
 * - Power @ Block C (2)                 -> High (Amber)
 * - Wi-Fi @ Library & Admin (2)         -> High (Amber)
 * - Cleanliness @ Cafeteria (2)         -> High (Amber)
 * - Tech Issues @ M Block (2)           -> High (Amber)
 * - Power @ Hostel (1)                  -> Medium (Purple)
 * - Maintenance @ Activity Center (1)   -> Medium (Purple)
 * - Water @ Boys Hostel 2 (1)           -> Medium (Purple)
 * - Maintenance @ Block A (1)           -> Medium (Purple)
 * - Other @ Library & Admin (1)         -> Medium (Purple, "Why Other?" fallback)
 */
const SAMPLE_SEEDS: SampleSeed[] = [
  // Water @ A Block (3 -> Critical)
  {
    sampleKey: 'dsatm-v3-water-a1',
    block: 'Block A',
    description:
      'No drinking water pressure on the 5th floor basin and taps near the main corridor.',
    minutesAgo: 10,
  },
  {
    sampleKey: 'dsatm-v3-water-a2',
    block: 'Block A',
    description:
      'First floor washroom pipeline leak is leaving puddles outside the entry.',
    minutesAgo: 28,
  },
  {
    sampleKey: 'dsatm-v3-water-a3',
    block: 'Block A',
    description:
      'Ground floor cooler tap is completely dry with no water supply since morning.',
    minutesAgo: 54,
  },

  // Lab Issues @ B Block (3 -> Critical)
  {
    sampleKey: 'dsatm-v3-lab-b1',
    block: 'Block B',
    description:
      'ECE lab oscilloscope channel 2 trace freezes and two breadboards have loose pins.',
    minutesAgo: 18,
  },
  {
    sampleKey: 'dsatm-v3-lab-b2',
    block: 'Block B',
    description:
      'Physics lab function generator and DC power supply show unstable readings.',
    minutesAgo: 46,
  },
  {
    sampleKey: 'dsatm-v3-lab-b3',
    block: 'Block B',
    description:
      'Chem lab burette clamps are worn out during titration experiments.',
    minutesAgo: 88,
  },

  // Safety @ Main Entrance Gate (2 -> Critical via safety/hazard keywords)
  {
    sampleKey: 'dsatm-v3-safety-mg1',
    block: 'Main Entrance Gate',
    description:
      'Deep pothole and damaged roads near the left entrance lane creating a fall hazard.',
    minutesAgo: 21,
  },
  {
    sampleKey: 'dsatm-v3-safety-mg2',
    block: 'Main Entrance Gate',
    description:
      'Exposed wire near the outer security gate lamp post started to spark after rain.',
    minutesAgo: 62,
  },

  // Power @ C Block (2 -> High)
  {
    sampleKey: 'dsatm-v3-power-c1',
    block: 'Block C',
    description:
      'Frequent power cut and electricity outage on the 3rd floor corridor since noon.',
    minutesAgo: 15,
  },
  {
    sampleKey: 'dsatm-v3-power-c2',
    block: 'Block C',
    description:
      'Low voltage fluctuations causing classroom ceiling fans and lights to flicker.',
    minutesAgo: 72,
  },

  // Wi-Fi @ Library (2 -> High)
  {
    sampleKey: 'dsatm-v3-wifi-l1',
    block: 'Library & Admin',
    description:
      'Reading hall Wi-Fi is very slow and disconnects every few minutes.',
    minutesAgo: 14,
  },
  {
    sampleKey: 'dsatm-v3-wifi-l2',
    block: 'Library & Admin',
    description:
      'Second floor router keeps dropping network access and LAN ports show no internet.',
    minutesAgo: 92,
  },

  // Cleanliness @ Canteen (2 -> High)
  {
    sampleKey: 'dsatm-v3-clean-cf1',
    block: 'Cafeteria',
    description:
      'Overflowing dustbin beside the juice counter is spreading garbage across the walkway.',
    minutesAgo: 25,
  },
  {
    sampleKey: 'dsatm-v3-clean-cf2',
    block: 'Cafeteria',
    description:
      'Strong smell near the waste disposal bins; needs sweeping and sanitation.',
    minutesAgo: 108,
  },

  // Tech Issues @ M Block (2 -> High)
  {
    sampleKey: 'dsatm-v3-tech-m1',
    block: 'M Block',
    description:
      'Seminar hall projector HDMI port is loose and smartboard display keeps blanking.',
    minutesAgo: 31,
  },
  {
    sampleKey: 'dsatm-v3-tech-m2',
    block: 'M Block',
    description:
      'Computer lab back row wall sockets and UPS plug strip stopped powering two monitors.',
    minutesAgo: 81,
  },

  // Power @ Boys Hostel 1 & Girls Hostel (1 -> Medium)
  {
    sampleKey: 'dsatm-v3-power-h1',
    block: 'Hostel',
    description:
      'Corridor fuse tripped near the ground floor stairwell lights.',
    minutesAgo: 124,
  },

  // Maintenance @ Activity Center / SAC (1 -> Medium)
  {
    sampleKey: 'dsatm-v3-maint-ac1',
    block: 'Activity Center',
    description:
      'Main auditorium door hinge is misaligned and the latch lock is broken.',
    minutesAgo: 148,
  },

  // Water @ Boys Hostel 2 (1 -> Medium)
  {
    sampleKey: 'dsatm-v3-water-h2',
    block: 'Boys Hostel 2',
    description:
      'Low tap water pressure in the 2nd floor east washroom since early morning.',
    minutesAgo: 168,
  },

  // Maintenance @ A Block (1 -> Medium)
  {
    sampleKey: 'dsatm-v3-maint-a1',
    block: 'Block A',
    description:
      'East wing lift door gets stuck intermittently on the 3rd floor.',
    minutesAgo: 185,
  },

  // Other @ Library (1 -> Medium, showcases "Why Other?" fallback)
  {
    sampleKey: 'dsatm-v3-other-l1',
    block: 'Library & Admin',
    description:
      'Directional campus map signage board near the reading desk is faded and hard to read.',
    minutesAgo: 210,
  },
];

export const SAMPLE_REPORT_COUNT = SAMPLE_SEEDS.length;

export function createSampleReports(nowMs = Date.now()): Report[] {
  return SAMPLE_SEEDS.map((seed) => {
    const categorized = categorizeReport(seed.description);
    return {
      id: seed.sampleKey,
      sampleKey: seed.sampleKey,
      isSample: true,
      block: seed.block,
      description: seed.description,
      normalizedText: categorized.normalizedText,
      category: categorized.category,
      matchedKeywords: categorized.matchedKeywords,
      matchType: categorized.matchType,
      explanation: categorized.explanation,
      createdAt: new Date(nowMs - seed.minutesAgo * 60 * 1000).toISOString(),
    };
  });
}

export const QUICK_REPORT_SUGGESTIONS: Array<{
  label: string;
  block: Block;
  text: string;
}> = [
  {
    label: 'B Block ECE Lab',
    block: 'Block B',
    text: 'ECE lab soldering station and multimeter are malfunctioning on bench 4.',
  },
  {
    label: 'Main Gate hazard',
    block: 'Main Entrance Gate',
    text: 'Large pothole and wet floor near the gate entrance causing students to slip.',
  },
  {
    label: 'M Block projector',
    block: 'M Block',
    text: 'Projector HDMI cable and wall socket in seminar hall have no signal.',
  },
  {
    label: 'Canteen dustbin',
    block: 'Cafeteria',
    text: 'Overflowing trash bin and litter piling up near the south seating area.',
  },
];
