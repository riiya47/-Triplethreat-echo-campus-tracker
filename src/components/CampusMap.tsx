import {
  AlertTriangle,
  ArrowUpRight,
  Droplet,
  FlaskConical,
  Layers,
  MapPin,
  Monitor,
  Trash2,
  Wifi,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  STATUS_META,
  type Block,
  type Category,
  type Hotspot,
} from '../types/echo';

interface CampusMapProps {
  clusters: Hotspot[];
  heatmapGlow: boolean;
  onToggleHeatmapGlow: () => void;
  selectedClusterId: string | null;
  onSelectCluster: (cluster: Hotspot | null) => void;
  onInspectCluster: (cluster: Hotspot) => void;
}

interface ZoneLayout {
  block: Block;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  beaconX?: number;
  beaconY?: number;
  pillX?: number;
  pillY?: number;
  pillWidth?: number;
  labelY?: number;
  variant:
    | 'academic-terracotta'
    | 'academic-slate'
    | 'sac'
    | 'auditorium'
    | 'canteen'
    | 'library'
    | 'hostel-twin'
    | 'hostel-single'
    | 'sports'
    | 'gate';
}

const ZONE_LAYOUTS: ZoneLayout[] = [
  // Top Row (left -> right): A Block, B Block, M Block, C Block
  {
    block: 'A Block',
    label: 'A Block',
    sublabel: 'Admin & Main',
    x: 118,
    y: 68,
    w: 140,
    h: 110,
    cx: 188,
    cy: 123,
    beaconY: 112,
    pillX: 188,
    pillY: 42,
    pillWidth: 162,
    variant: 'academic-terracotta',
  },
  {
    block: 'B Block',
    label: 'B Block',
    sublabel: 'CSE & ISE',
    x: 282,
    y: 68,
    w: 144,
    h: 110,
    cx: 354,
    cy: 123,
    beaconY: 112,
    pillX: 354,
    pillY: 42,
    pillWidth: 150,
    variant: 'academic-slate',
  },
  {
    block: 'M Block',
    label: 'M Block',
    sublabel: 'Mech & Labs',
    x: 450,
    y: 68,
    w: 140,
    h: 110,
    cx: 520,
    cy: 123,
    beaconY: 112,
    pillX: 520,
    pillY: 42,
    pillWidth: 148,
    variant: 'academic-terracotta',
  },
  {
    block: 'C Block',
    label: 'C Block',
    sublabel: 'ECE & EEE',
    x: 614,
    y: 68,
    w: 140,
    h: 110,
    cx: 684,
    cy: 123,
    beaconY: 112,
    pillX: 684,
    pillY: 42,
    pillWidth: 174,
    variant: 'academic-terracotta',
  },

  // Bottom Row (left -> right): SAC & Auditorium RIGHT BESIDE each other, Canteen, Library, BH1 & Girls Hostel
  {
    block: 'Activity Center (SAC)',
    label: 'SAC',
    sublabel: 'Activity Ctr',
    x: 114,
    y: 304,
    w: 102,
    h: 112,
    cx: 165,
    cy: 360,
    beaconY: 348,
    pillX: 165,
    pillY: 440,
    pillWidth: 132,
    variant: 'sac',
  },
  {
    block: 'Auditorium',
    label: 'Auditorium',
    sublabel: 'Main Hall',
    x: 218,
    y: 304,
    w: 118,
    h: 112,
    cx: 277,
    cy: 360,
    beaconY: 348,
    pillX: 277,
    pillY: 440,
    pillWidth: 136,
    variant: 'auditorium',
  },
  {
    block: 'Canteen / Food Court',
    label: 'Canteen',
    sublabel: 'Food Court',
    x: 362,
    y: 310,
    w: 124,
    h: 106,
    cx: 424,
    cy: 362,
    beaconY: 350,
    pillX: 424,
    pillY: 440,
    pillWidth: 168,
    variant: 'canteen',
  },
  {
    block: 'Library',
    label: 'Library',
    sublabel: 'Central Lib',
    x: 510,
    y: 304,
    w: 118,
    h: 112,
    cx: 569,
    cy: 360,
    beaconY: 348,
    pillX: 569,
    pillY: 440,
    pillWidth: 152,
    variant: 'library',
  },
  {
    block: 'Boys Hostel 1 & Girls Hostel',
    label: 'BH1 & Girls',
    sublabel: 'Hostel Complex',
    x: 652,
    y: 298,
    w: 120,
    h: 118,
    cx: 712,
    cy: 356,
    beaconY: 345,
    pillX: 712,
    pillY: 440,
    pillWidth: 148,
    variant: 'hostel-twin',
  },

  // Far Right: Boys Hostel 2 & Sports / Park
  {
    block: 'Boys Hostel 2',
    label: 'Boys Hostel 2',
    sublabel: 'North Residence',
    x: 800,
    y: 68,
    w: 128,
    h: 118,
    cx: 864,
    cy: 126,
    beaconY: 116,
    pillX: 864,
    pillY: 42,
    pillWidth: 138,
    variant: 'hostel-single',
  },
  {
    block: 'Sports / Park',
    label: 'Sports / Park',
    sublabel: 'Turf & Track',
    x: 798,
    y: 222,
    w: 134,
    h: 204,
    cx: 865,
    cy: 318,
    beaconY: 314,
    labelY: 404,
    pillX: 865,
    pillY: 444,
    pillWidth: 138,
    variant: 'sports',
  },

  // Left Side: Main Entrance Gate (Kanakapura Road)
  {
    block: 'Main Entrance Gate',
    label: 'Main Gate',
    sublabel: 'Kanakapura Rd',
    x: 46,
    y: 202,
    w: 44,
    h: 82,
    cx: 68,
    cy: 243,
    beaconX: 68,
    beaconY: 243,
    labelY: 182,
    pillX: 124,
    pillY: 280,
    pillWidth: 158,
    variant: 'gate',
  },
];

// Lush layered aerial tree canopy positions around roads, quads, and perimeter
const TREES: Array<{ x: number; y: number; r: number; tone: number }> = [
  // Kanakapura Entrance greenbelt
  { x: 96, y: 88, r: 13, tone: 0 },
  { x: 94, y: 112, r: 10, tone: 1 },
  { x: 98, y: 148, r: 12, tone: 2 },
  { x: 94, y: 314, r: 12, tone: 1 },
  { x: 96, y: 344, r: 14, tone: 0 },
  { x: 92, y: 378, r: 11, tone: 2 },
  { x: 98, y: 410, r: 10, tone: 1 },
  // Top forest fringe
  { x: 104, y: 38, r: 12, tone: 2 },
  { x: 270, y: 36, r: 13, tone: 0 },
  { x: 438, y: 36, r: 12, tone: 1 },
  { x: 602, y: 36, r: 11, tone: 2 },
  { x: 774, y: 42, r: 14, tone: 0 },
  { x: 940, y: 48, r: 13, tone: 1 },
  // Boulevard shade trees (top edge)
  { x: 144, y: 202, r: 8.5, tone: 1 },
  { x: 220, y: 203, r: 9.5, tone: 0 },
  { x: 318, y: 202, r: 8.5, tone: 2 },
  { x: 396, y: 202, r: 9, tone: 1 },
  { x: 492, y: 202, r: 8.5, tone: 0 },
  { x: 562, y: 203, r: 9, tone: 2 },
  { x: 656, y: 202, r: 8.5, tone: 1 },
  { x: 734, y: 202, r: 9, tone: 0 },
  // Boulevard shade trees (bottom edge)
  { x: 214, y: 276, r: 8, tone: 0 },
  { x: 332, y: 279, r: 8.5, tone: 1 },
  { x: 494, y: 279, r: 8.5, tone: 2 },
  { x: 636, y: 279, r: 9, tone: 0 },
  { x: 748, y: 278, r: 8, tone: 1 },
  // In-between courtyard trees
  { x: 270, y: 126, r: 7, tone: 2 },
  { x: 438, y: 124, r: 7.5, tone: 1 },
  { x: 602, y: 128, r: 7, tone: 0 },
  { x: 349, y: 356, r: 7.5, tone: 1 },
  { x: 497, y: 356, r: 7.5, tone: 0 },
  { x: 640, y: 352, r: 7, tone: 2 },
  // Right edge & Sports park trees
  { x: 822, y: 202, r: 9.5, tone: 0 },
  { x: 896, y: 202, r: 10, tone: 2 },
  { x: 942, y: 108, r: 11, tone: 1 },
  { x: 944, y: 162, r: 12, tone: 0 },
  { x: 944, y: 256, r: 12, tone: 2 },
  { x: 944, y: 318, r: 11, tone: 1 },
  { x: 942, y: 378, r: 13, tone: 0 },
  { x: 938, y: 428, r: 11, tone: 2 },
  // Bottom perimeter canopy
  { x: 100, y: 468, r: 13, tone: 0 },
  { x: 222, y: 470, r: 11, tone: 2 },
  { x: 342, y: 468, r: 12, tone: 1 },
  { x: 500, y: 470, r: 11, tone: 0 },
  { x: 636, y: 468, r: 12, tone: 2 },
  { x: 778, y: 464, r: 13, tone: 1 },
];

const TREE_PALETTES = [
  { outer: '#143A26', mid: '#1E5236', rim: '#2D734C' },
  { outer: '#194228', mid: '#255D39', rim: '#367F4F' },
  { outer: '#123424', mid: '#1B4A34', rim: '#28684B' },
];

const PRIORITY_RANK = { Critical: 4, High: 3, Medium: 2, Low: 1 };

const CATEGORY_ICON_MAP: Record<Category, typeof Droplet> = {
  Water: Droplet,
  Cleanliness: Trash2,
  'Wi-Fi': Wifi,
  Power: Zap,
  Safety: AlertTriangle,
  Labs: FlaskConical,
  Tech: Monitor,
  Maintenance: Wrench,
  Other: MapPin,
};

interface VisualTheme {
  stroke: string;
  fill: string;
  icon: string;
  glowId: string;
  pillText: string;
  badgeLabel: string;
  badgeClasses: string;
  pillBg: string;
  pillBorder: string;
}

function getHotspotVisualTheme(cluster: Hotspot, allResolved: boolean): VisualTheme {
  if (allResolved) {
    return {
      stroke: '#10B981',
      fill: '#064E3B',
      icon: '#A7F3D0',
      glowId: 'url(#glow-resolved)',
      pillText: `RESOLVED: ${cluster.category.toUpperCase()}`,
      badgeLabel: 'RESOLVED',
      badgeClasses: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
      pillBg: 'rgba(6, 78, 59, 0.9)',
      pillBorder: '#10B981',
    };
  }

  // Exact sector-coded radial colors & callout labels matching command-center legend
  if (cluster.category === 'Water' && cluster.priority === 'Critical') {
    return {
      stroke: '#EF4444',
      fill: '#450A0A',
      icon: '#FEE2E2',
      glowId: 'url(#glow-water-crit)',
      pillText: `CRITICAL: WATER · ${cluster.reportCount} Reports`,
      badgeLabel: 'CRITICAL',
      badgeClasses: 'border-rose-500/45 bg-rose-500/20 text-rose-200',
      pillBg: 'rgba(42, 10, 14, 0.92)',
      pillBorder: '#EF4444',
    };
  }
  if (cluster.category === 'Power') {
    return {
      stroke: '#F97316',
      fill: '#431407',
      icon: '#FFEDD5',
      glowId: 'url(#glow-power)',
      pillText: `HIGH: POWER & FANS · ${cluster.reportCount}`,
      badgeLabel: 'HIGH',
      badgeClasses: 'border-orange-500/45 bg-orange-500/20 text-orange-200',
      pillBg: 'rgba(42, 19, 8, 0.92)',
      pillBorder: '#F97316',
    };
  }
  if (cluster.category === 'Wi-Fi') {
    return {
      stroke: '#818CF8',
      fill: '#1E1B4B',
      icon: '#E0E7FF',
      glowId: 'url(#glow-wifi)',
      pillText: `WI-FI OUTAGE · ${cluster.reportCount}`,
      badgeLabel: cluster.reportCount >= 3 ? 'HIGH' : 'MONITORING',
      badgeClasses: 'border-indigo-400/45 bg-indigo-500/20 text-indigo-200',
      pillBg: 'rgba(19, 19, 52, 0.92)',
      pillBorder: '#818CF8',
    };
  }
  if (cluster.category === 'Cleanliness') {
    return {
      stroke: '#F59E0B',
      fill: '#451A03',
      icon: '#FEF3C7',
      glowId: 'url(#glow-amber)',
      pillText: `WASTE / DUSTBINS · ${cluster.reportCount}`,
      badgeLabel: cluster.isHotspot ? 'HIGH' : 'MONITORING',
      badgeClasses: 'border-amber-500/45 bg-amber-500/20 text-amber-200',
      pillBg: 'rgba(42, 24, 6, 0.92)',
      pillBorder: '#F59E0B',
    };
  }
  if (cluster.category === 'Safety') {
    return {
      stroke: '#EAB308',
      fill: '#422006',
      icon: '#FEF9C3',
      glowId: 'url(#glow-safety)',
      pillText: `ROADS & SAFETY · ${cluster.reportCount}`,
      badgeLabel: 'CRITICAL',
      badgeClasses: 'border-yellow-500/45 bg-yellow-500/20 text-yellow-200',
      pillBg: 'rgba(40, 28, 6, 0.92)',
      pillBorder: '#EAB308',
    };
  }

  // Fallback for any user-added hotspot in other categories
  if (cluster.priority === 'Critical') {
    return {
      stroke: '#EF4444',
      fill: '#450A0A',
      icon: '#FEE2E2',
      glowId: 'url(#glow-water-crit)',
      pillText: `CRITICAL: ${cluster.category.toUpperCase()} · ${cluster.reportCount}`,
      badgeLabel: 'CRITICAL',
      badgeClasses: 'border-rose-500/45 bg-rose-500/20 text-rose-200',
      pillBg: 'rgba(42, 10, 14, 0.92)',
      pillBorder: '#EF4444',
    };
  }
  if (cluster.priority === 'High' || cluster.priority === 'Medium') {
    return {
      stroke: '#F97316',
      fill: '#431407',
      icon: '#FFEDD5',
      glowId: 'url(#glow-power)',
      pillText: `HIGH: ${cluster.category.toUpperCase()} · ${cluster.reportCount}`,
      badgeLabel: 'HIGH',
      badgeClasses: 'border-orange-500/45 bg-orange-500/20 text-orange-200',
      pillBg: 'rgba(42, 19, 8, 0.92)',
      pillBorder: '#F97316',
    };
  }
  return {
    stroke: '#22D3EE',
    fill: '#083344',
    icon: '#CFFAFE',
    glowId: 'url(#glow-wifi)',
    pillText: `${cluster.category.toUpperCase()} · ${cluster.reportCount}`,
    badgeLabel: 'MONITORING',
    badgeClasses: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200',
    pillBg: 'rgba(8, 36, 52, 0.92)',
    pillBorder: '#22D3EE',
  };
}

export function CampusMap({
  clusters,
  heatmapGlow,
  onToggleHeatmapGlow,
  selectedClusterId,
  onSelectCluster,
  onInspectCluster,
}: CampusMapProps) {
  const clustersByBlock = new Map<Block, Hotspot[]>();
  for (const cluster of clusters) {
    const list = clustersByBlock.get(cluster.block) ?? [];
    list.push(cluster);
    clustersByBlock.set(cluster.block, list);
  }

  const selectedCluster =
    clusters.find((c) => c.id === selectedClusterId) ?? null;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-emerald-950/80 bg-[#0A131A]/90 shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
      {/* Map Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/75 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/12 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
            <MapPin className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">
              DSATM Satellite Campus Map
            </h2>
            <p className="text-[11px] text-slate-400">
              Live aerial view · Terracotta &amp; slate rooftops · Active radial heatmaps
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleHeatmapGlow}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
            heatmapGlow
              ? 'border-rose-500/40 bg-rose-500/15 text-rose-200 shadow-[0_0_14px_rgba(244,63,94,0.18)]'
              : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Heatmap Glow: {heatmapGlow ? 'On' : 'Off'}</span>
        </button>
      </div>

      {/* Rich Dark-Emerald Aerial Satellite SVG */}
      <div className="relative flex-1 bg-[#06110D] p-2 sm:p-3">
        <svg
          viewBox="0 0 964 494"
          role="img"
          aria-label="DSATM Bengaluru Satellite Campus Command Map"
          className="h-full w-full select-none rounded-xl border border-emerald-900/50 bg-[#0A1F17]"
        >
          <defs>
            {/* Satellite dark-emerald terrain gradient */}
            <linearGradient id="aerial-ground" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0E2A1E" />
              <stop offset="48%" stopColor="#102C20" />
              <stop offset="100%" stopColor="#091E16" />
            </linearGradient>

            <linearGradient id="turf-field" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#15442D" />
              <stop offset="50%" stopColor="#113825" />
              <stop offset="100%" stopColor="#0E2F1F" />
            </linearGradient>

            {/* Warm terracotta rooftop tile gradient */}
            <linearGradient id="roof-terracotta" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7C4636" />
              <stop offset="52%" stopColor="#5C3328" />
              <stop offset="100%" stopColor="#43241C" />
            </linearGradient>

            {/* Cool architectural slate rooftop gradient */}
            <linearGradient id="roof-slate" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#44556B" />
              <stop offset="55%" stopColor="#313E50" />
              <stop offset="100%" stopColor="#222C3A" />
            </linearGradient>

            {/* Warm sandstone/slate auditorium dome roof */}
            <linearGradient id="roof-auditorium" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6B5344" />
              <stop offset="50%" stopColor="#4A3C35" />
              <stop offset="100%" stopColor="#2E2A2B" />
            </linearGradient>

            {/* Library glass skylight rotunda */}
            <radialGradient id="roof-skylight" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#3B6B82" />
              <stop offset="60%" stopColor="#234252" />
              <stop offset="100%" stopColor="#152A36" />
            </radialGradient>

            {/* Terracotta tile hatching pattern for subtle aerial realism */}
            <pattern id="tile-ribs" width="6" height="6" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="6" stroke="#2D1611" strokeWidth="0.9" strokeOpacity="0.35" />
            </pattern>

            {/* Soft botanical noise lines */}
            <pattern id="lawn-stripes" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
              <rect width="8" height="16" fill="#184C33" fillOpacity="0.18" />
            </pattern>

            {/* Always-glowing radial heatmap halos */}
            <radialGradient id="glow-water-crit" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.62" />
              <stop offset="40%" stopColor="#F43F5E" stopOpacity="0.32" />
              <stop offset="72%" stopColor="#EF4444" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="glow-power" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F97316" stopOpacity="0.58" />
              <stop offset="42%" stopColor="#FB923C" stopOpacity="0.28" />
              <stop offset="74%" stopColor="#F59E0B" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="glow-wifi" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.6" />
              <stop offset="42%" stopColor="#3B82F6" stopOpacity="0.28" />
              <stop offset="75%" stopColor="#818CF8" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="glow-amber" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.55" />
              <stop offset="44%" stopColor="#FBBF24" stopOpacity="0.24" />
              <stop offset="76%" stopColor="#F59E0B" stopOpacity="0.07" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="glow-safety" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EAB308" stopOpacity="0.58" />
              <stop offset="45%" stopColor="#FACC15" stopOpacity="0.26" />
              <stop offset="76%" stopColor="#EAB308" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#EAB308" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="glow-resolved" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>

            {/* Drop shadow for floating callout pills */}
            <filter id="pill-shadow" x="-20%" y="-30%" width="140%" height="180%">
              <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#000000" floodOpacity="0.65" />
            </filter>
          </defs>

          {/* Base lush emerald satellite terrain */}
          <rect width="964" height="494" fill="url(#aerial-ground)" />

          {/* Organic darker foliage patches simulating real aerial imagery */}
          <ellipse cx="190" cy="85" rx="150" ry="70" fill="#0B2218" opacity="0.55" />
          <ellipse cx="640" cy="390" rx="210" ry="95" fill="#0B2218" opacity="0.5" />
          <ellipse cx="830" cy="140" rx="120" ry="90" fill="#143A28" opacity="0.4" />
          <ellipse cx="360" cy="350" rx="170" ry="85" fill="#133827" opacity="0.38" />

          {/* Campus manicured grounds boundary */}
          <rect
            x="80"
            y="24"
            width="868"
            height="450"
            rx="20"
            fill="#113123"
            fillOpacity="0.52"
            stroke="#24533C"
            strokeWidth="1.5"
          />

          {/* Top & Bottom lawn courts */}
          <rect x="104" y="54" width="664" height="140" rx="12" fill="url(#lawn-stripes)" />
          <rect x="104" y="286" width="676" height="150" rx="12" fill="url(#lawn-stripes)" />

          {/* KANAKAPURA ROAD (Left highway) */}
          <rect x="0" y="0" width="46" height="494" fill="#1B222C" />
          <rect x="46" y="0" width="4" height="494" fill="#3A4452" />
          <line x1="23" y1="0" x2="23" y2="494" stroke="#64748B" strokeWidth="1.8" strokeDasharray="12 10" />
          <text
            x="14"
            y="247"
            transform="rotate(-90 14 247)"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="2.4"
          >
            KANAKAPURA ROAD
          </text>

          {/* Main Paved Asphalt Boulevard (East-West) + Concrete Sidewalks */}
          <rect x="48" y="210" width="748" height="62" fill="#333E4B" />
          <rect x="48" y="216" width="748" height="50" fill="#1D242E" />
          <line x1="94" y1="241" x2="778" y2="241" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="10 9" strokeOpacity="0.5" />

          {/* Crosswalk zebra stripes near Main Gate */}
          {[220, 228, 236, 244, 252, 260].map((yPos) => (
            <rect key={yPos} x="95" y={yPos} width="10" height="4" rx="0.5" fill="#CBD5E1" opacity="0.55" />
          ))}

          {/* North-South paved connector roads */}
          <rect x="261" y="176" width="18" height="40" fill="#1D242E" stroke="#333E4B" strokeWidth="1.5" />
          <rect x="429" y="176" width="18" height="40" fill="#1D242E" stroke="#333E4B" strokeWidth="1.5" />
          <rect x="593" y="176" width="18" height="40" fill="#1D242E" stroke="#333E4B" strokeWidth="1.5" />
          <rect x="768" y="42" width="28" height="408" fill="#1D242E" stroke="#333E4B" strokeWidth="1.5" />
          <line x1="782" y1="54" x2="782" y2="438" stroke="#94A3B8" strokeWidth="1.1" strokeDasharray="7 7" strokeOpacity="0.4" />

          {/* Stone pedestrian walkways between bottom row buildings */}
          <rect x="338" y="266" width="22" height="156" fill="#2B3642" opacity="0.85" />
          <rect x="488" y="266" width="20" height="156" fill="#2B3642" opacity="0.85" />
          <rect x="630" y="266" width="20" height="156" fill="#2B3642" opacity="0.85" />

          {/* Shared Paved Courtyard Plaza in front of SAC & Auditorium */}
          <rect x="112" y="272" width="226" height="30" rx="5" fill="#323D49" stroke="#485666" strokeWidth="0.9" />
          <text
            x="225"
            y="290"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="8"
            fontWeight="700"
            letterSpacing="1.3"
          >
            SAC · AUDITORIUM PLAZA
          </text>

          {/* Central Landscaped Roundabout Courtyard */}
          <circle cx="438" cy="241" r="20" fill="#333E4B" stroke="#4E5D6D" strokeWidth="1.2" />
          <circle cx="438" cy="241" r="14" fill="#1A4D33" stroke="#2D734E" strokeWidth="1" />
          <circle cx="438" cy="241" r="6" fill="#2B6CB0" opacity="0.7" />
          <circle cx="438" cy="241" r="2.6" fill="#7DD3FC" />

          {/* Small subtle parking bay cars near A Block & BH2 */}
          {[142, 160, 178].map((cx) => (
            <rect key={cx} x={cx} y="191" width="12" height="6" rx="1.5" fill="#64748B" opacity="0.65" />
          ))}
          {[822, 840, 858].map((cx) => (
            <rect key={cx} x={cx} y="191" width="12" height="6" rx="1.5" fill="#94A3B8" opacity="0.55" />
          ))}

          {/* First Layer: Soft Satellite Tree Foliage Canopies (under heatmaps/pills) */}
          {TREES.map((tree, idx) => {
            const p = TREE_PALETTES[tree.tone];
            return (
              <g key={idx}>
                <circle cx={tree.x + 3} cy={tree.y + 4} r={tree.r} fill="#04110B" opacity="0.55" />
                <circle cx={tree.x} cy={tree.y} r={tree.r} fill={p.outer} />
                <circle cx={tree.x - tree.r * 0.14} cy={tree.y - tree.r * 0.14} r={tree.r * 0.72} fill={p.mid} />
                <circle cx={tree.x - tree.r * 0.28} cy={tree.y - tree.r * 0.28} r={tree.r * 0.34} fill={p.rim} opacity="0.7" />
              </g>
            );
          })}

          {/* Second Layer: Architectural Buildings (Warm Terracotta & Slate Rooftops) */}
          {ZONE_LAYOUTS.map((zone) => {
            const zoneClusters = clustersByBlock.get(zone.block) ?? [];
            const activeZoneClusters = zoneClusters.filter((c) => c.status !== 'Resolved');
            const sorted = [
              ...(activeZoneClusters.length > 0 ? activeZoneClusters : zoneClusters),
            ].sort((a, b) => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority]);
            const primary = sorted[0] ?? null;
            const isSelected = Boolean(
              primary && zoneClusters.some((c) => c.id === selectedClusterId)
            );
            const allResolved = zoneClusters.length > 0 && activeZoneClusters.length === 0;
            const theme = primary ? getHotspotVisualTheme(primary, allResolved) : null;
            const isSports = zone.variant === 'sports';
            const isGate = zone.variant === 'gate';

            return (
              <g
                key={zone.block}
                className={primary ? 'cursor-pointer' : undefined}
                onClick={() => (primary ? onSelectCluster(primary) : onSelectCluster(null))}
                onDoubleClick={() => primary && onInspectCluster(primary)}
              >
                <title>
                  {primary
                    ? `${zone.block} — ${primary.category} (${primary.reportCount} ${
                        primary.reportCount === 1 ? 'report' : 'linked reports'
                      } · ${theme?.badgeLabel})`
                    : `${zone.block} — No active reports`}
                </title>

                {/* Aerial directional drop shadow */}
                {!isGate && (
                  <rect
                    x={zone.x + 6}
                    y={zone.y + 8}
                    width={zone.w}
                    height={zone.h}
                    rx={isSports ? 14 : 7}
                    fill="#030D08"
                    opacity="0.65"
                  />
                )}

                {/* Building Roof Styles */}
                {zone.variant === 'academic-terracotta' && (
                  <>
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx="7"
                      fill="url(#roof-terracotta)"
                      stroke={isSelected ? '#22D3EE' : '#8F5947'}
                      strokeWidth={isSelected ? 2.5 : 1.2}
                    />
                    <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} rx="7" fill="url(#tile-ribs)" />
                    {/* Pitched roof ridge line */}
                    <line
                      x1={zone.x + 10}
                      y1={zone.y + zone.h / 2}
                      x2={zone.x + zone.w - 10}
                      y2={zone.y + zone.h / 2}
                      stroke="#A16A56"
                      strokeWidth="1.6"
                      strokeOpacity="0.65"
                    />
                    {/* Central skylight courtyard cutout */}
                    <rect x={zone.x + 34} y={zone.y + 22} width={zone.w - 68} height={zone.h - 56} rx="4" fill="#1D2E3B" stroke="#4D6E82" strokeWidth="1" />
                    {/* Small rooftop solar panel array */}
                    <rect x={zone.x + 12} y={zone.y + 12} width="16" height="22" rx="2" fill="#16283F" stroke="#3B82F6" strokeOpacity="0.55" strokeWidth="0.7" />
                  </>
                )}

                {zone.variant === 'academic-slate' && (
                  <>
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx="7"
                      fill="url(#roof-slate)"
                      stroke={isSelected ? '#22D3EE' : '#64748B'}
                      strokeWidth={isSelected ? 2.5 : 1.2}
                    />
                    <rect x={zone.x + 12} y={zone.y + 12} width={zone.w - 24} height={zone.h - 46} rx="4" fill="#232E3C" stroke="#475569" strokeWidth="0.9" />
                    <rect x={zone.x + 24} y={zone.y + 20} width="26" height="14" rx="2" fill="#172A42" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="0.7" />
                    <rect x={zone.x + zone.w - 50} y={zone.y + 20} width="26" height="14" rx="2" fill="#172A42" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="0.7" />
                  </>
                )}

                {zone.variant === 'sac' && (
                  <>
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx="6"
                      fill="url(#roof-slate)"
                      stroke={isSelected ? '#22D3EE' : '#64748B'}
                      strokeWidth={isSelected ? 2.5 : 1.2}
                    />
                    <rect x={zone.x + 10} y={zone.y + 12} width={zone.w - 20} height={zone.h - 46} rx="4" fill="#243140" stroke="#4B5D73" strokeWidth="0.9" />
                    {/* Shared adjacent wall seam next to Auditorium */}
                    <line x1={zone.x + zone.w} y1={zone.y + 4} x2={zone.x + zone.w} y2={zone.y + zone.h - 4} stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
                  </>
                )}

                {zone.variant === 'auditorium' && (
                  <>
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx="6"
                      fill="url(#roof-auditorium)"
                      stroke={isSelected ? '#22D3EE' : '#806A5B'}
                      strokeWidth={isSelected ? 2.5 : 1.2}
                    />
                    {/* Curved auditorium barrel roof rib lines */}
                    <path d={`M ${zone.x + 12} ${zone.y + 62} Q ${zone.cx} ${zone.y + 6} ${zone.x + zone.w - 12} ${zone.y + 62} Z`} fill="#3E322D" stroke="#8C7465" strokeWidth="0.9" />
                    <path d={`M ${zone.x + 26} ${zone.y + 62} Q ${zone.cx} ${zone.y + 20} ${zone.x + zone.w - 26} ${zone.y + 62}`} fill="none" stroke="#6E5A4D" strokeWidth="0.8" />
                  </>
                )}

                {zone.variant === 'canteen' && (
                  <>
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx="7"
                      fill="url(#roof-terracotta)"
                      stroke={isSelected ? '#22D3EE' : '#945B46'}
                      strokeWidth={isSelected ? 2.5 : 1.2}
                    />
                    <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} rx="7" fill="url(#tile-ribs)" />
                    <line x1={zone.x + 8} y1={zone.y + 42} x2={zone.x + zone.w - 8} y2={zone.y + 42} stroke="#A86E58" strokeWidth="1.4" opacity="0.65" />
                    {/* Outdoor café umbrellas along plaza side */}
                    <circle cx={zone.x + 20} cy={zone.y - 9} r="5.5" fill="#B45309" stroke="#FDE68A" strokeWidth="0.8" opacity="0.9" />
                    <circle cx={zone.x + 42} cy={zone.y - 9} r="5.5" fill="#0F766E" stroke="#99F6E4" strokeWidth="0.8" opacity="0.9" />
                    <circle cx={zone.x + 82} cy={zone.y - 9} r="5.5" fill="#B45309" stroke="#FDE68A" strokeWidth="0.8" opacity="0.9" />
                    <circle cx={zone.x + 104} cy={zone.y - 9} r="5.5" fill="#0F766E" stroke="#99F6E4" strokeWidth="0.8" opacity="0.9" />
                  </>
                )}

                {zone.variant === 'library' && (
                  <>
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx="7"
                      fill="url(#roof-slate)"
                      stroke={isSelected ? '#22D3EE' : '#64748B'}
                      strokeWidth={isSelected ? 2.5 : 1.2}
                    />
                    {/* Signature arched skylight rotunda */}
                    <circle cx={zone.cx} cy={zone.y + 46} r="32" fill="url(#roof-skylight)" stroke="#60A5FA" strokeOpacity="0.45" strokeWidth="1.2" />
                    <circle cx={zone.cx} cy={zone.y + 46} r="20" fill="none" stroke="#93C5FD" strokeOpacity="0.32" strokeWidth="0.8" strokeDasharray="4 3" />
                  </>
                )}

                {zone.variant === 'hostel-twin' && (
                  <>
                    {/* BH1 left wing + Girls Hostel right wing */}
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w / 2 - 2}
                      height={zone.h}
                      rx="5"
                      fill="url(#roof-terracotta)"
                      stroke={isSelected ? '#22D3EE' : '#8F5947'}
                      strokeWidth={isSelected ? 2.2 : 1.1}
                    />
                    <rect
                      x={zone.x + zone.w / 2 + 2}
                      y={zone.y}
                      width={zone.w / 2 - 2}
                      height={zone.h}
                      rx="5"
                      fill="url(#roof-terracotta)"
                      stroke={isSelected ? '#22D3EE' : '#8F5947'}
                      strokeWidth={isSelected ? 2.2 : 1.1}
                    />
                    <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} rx="5" fill="url(#tile-ribs)" />
                  </>
                )}

                {zone.variant === 'hostel-single' && (
                  <>
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx="7"
                      fill="url(#roof-terracotta)"
                      stroke={isSelected ? '#22D3EE' : '#8F5947'}
                      strokeWidth={isSelected ? 2.5 : 1.2}
                    />
                    <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} rx="7" fill="url(#tile-ribs)" />
                    <rect x={zone.x + 14} y={zone.y + 14} width={zone.w - 28} height="22" rx="3" fill="#2A1F1B" opacity="0.55" />
                    <rect x={zone.x + 14} y={zone.y + 44} width={zone.w - 28} height="22" rx="3" fill="#2A1F1B" opacity="0.55" />
                  </>
                )}

                {zone.variant === 'sports' && (
                  <>
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx="14"
                      fill="url(#turf-field)"
                      stroke={isSelected ? '#22D3EE' : '#2D734C'}
                      strokeWidth={isSelected ? 2.5 : 1.4}
                    />
                    {/* Clay running track oval */}
                    <rect
                      x={zone.x + 12}
                      y={zone.y + 14}
                      width={zone.w - 24}
                      height={zone.h - 56}
                      rx="38"
                      fill="#143D28"
                      stroke="#92503A"
                      strokeWidth="5"
                      strokeOpacity="0.58"
                    />
                    {/* Inner turf football/court markings */}
                    <rect x={zone.x + 28} y={zone.y + 38} width={zone.w - 56} height={zone.h - 104} rx="4" fill="none" stroke="#E2E8F0" strokeOpacity="0.35" strokeWidth="1" />
                    <line x1={zone.x + 28} y1={zone.y + 88} x2={zone.x + zone.w - 28} y2={zone.y + 88} stroke="#E2E8F0" strokeOpacity="0.35" strokeWidth="1" />
                    <circle cx={zone.cx} cy={zone.y + 88} r="12" fill="none" stroke="#E2E8F0" strokeOpacity="0.35" strokeWidth="1" />
                  </>
                )}

                {zone.variant === 'gate' && (
                  <>
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx="6"
                      fill="#2B3542"
                      stroke={isSelected ? '#22D3EE' : '#FACC15'}
                      strokeWidth={isSelected ? 2.4 : 1.4}
                      strokeOpacity="0.9"
                    />
                    {/* Overhead entrance arch roof */}
                    <rect x={zone.x + 6} y={zone.y + 8} width="32" height="10" rx="2" fill="#475569" />
                    <rect x={zone.x + 6} y={zone.y + 64} width="32" height="10" rx="2" fill="#475569" />
                  </>
                )}

                {/* Crisp building name backdrop pill for high satellite legibility */}
                <g pointerEvents="none">
                  <rect
                    x={zone.cx - 42}
                    y={(zone.labelY ?? zone.y + zone.h - 24) - 9}
                    width="84"
                    height="20"
                    rx="5"
                    fill="#071117"
                    fillOpacity="0.72"
                  />
                  <text
                    x={zone.cx}
                    y={(zone.labelY ?? zone.y + zone.h - 24) + 1}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="9.8"
                    fontWeight="700"
                  >
                    {zone.label}
                  </text>
                  <text
                    x={zone.cx}
                    y={(zone.labelY ?? zone.y + zone.h - 24) + 9}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="6.7"
                    fontWeight="600"
                    letterSpacing="0.3"
                  >
                    {zone.sublabel}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Third Layer: Always-Glowing Radial Heatmap Halos (above rooftops, beneath icons) */}
          {heatmapGlow &&
            ZONE_LAYOUTS.map((zone) => {
              const zoneClusters = clustersByBlock.get(zone.block) ?? [];
              const activeZoneClusters = zoneClusters.filter((c) => c.status !== 'Resolved');
              const sorted = [
                ...(activeZoneClusters.length > 0 ? activeZoneClusters : zoneClusters),
              ].sort((a, b) => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority]);
              const primary = sorted[0] ?? null;
              if (!primary) return null;
              const allResolved = zoneClusters.length > 0 && activeZoneClusters.length === 0;
              const theme = getHotspotVisualTheme(primary, allResolved);
              const bx = zone.beaconX ?? zone.cx;
              const by = zone.beaconY ?? zone.cy - 8;
              const haloRadius = primary.priority === 'Critical' ? 98 : primary.isHotspot ? 84 : 64;

              return (
                <circle
                  key={`halo-${zone.block}`}
                  cx={bx}
                  cy={by}
                  r={haloRadius}
                  fill={theme.glowId}
                  pointerEvents="none"
                />
              );
            })}

          {/* Fourth Layer: Pulsing Radar Beacons + Problem-Specific Icons + Callout Pills */}
          {ZONE_LAYOUTS.map((zone) => {
            const zoneClusters = clustersByBlock.get(zone.block) ?? [];
            const activeZoneClusters = zoneClusters.filter((c) => c.status !== 'Resolved');
            const sorted = [
              ...(activeZoneClusters.length > 0 ? activeZoneClusters : zoneClusters),
            ].sort((a, b) => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority]);
            const primary = sorted[0] ?? null;
            if (!primary) return null;

            const allResolved = zoneClusters.length > 0 && activeZoneClusters.length === 0;
            const theme = getHotspotVisualTheme(primary, allResolved);
            const IconComponent = CATEGORY_ICON_MAP[primary.category];
            const bx = zone.beaconX ?? zone.cx;
            const by = zone.beaconY ?? zone.cy - 8;
            const pinRadius = primary.priority === 'Critical' ? 16 : 14;
            const iconSize = primary.priority === 'Critical' ? 15 : 13.5;

            const dynamicPillWidth = Math.max(
              zone.pillWidth ?? 136,
              Math.ceil(theme.pillText.length * 6.3 + 30)
            );
            const pillX = Math.max(
              8,
              Math.min(964 - dynamicPillWidth - 8, (zone.pillX ?? zone.cx) - dynamicPillWidth / 2)
            );
            const pillY = (zone.pillY ?? zone.y - 22) - 11;

            return (
              <g
                key={`beacon-${zone.block}`}
                className="cursor-pointer"
                onClick={() => onSelectCluster(primary)}
                onDoubleClick={() => onInspectCluster(primary)}
              >
                <g className="echo-pin-hover">
                  {!allResolved && (
                    <>
                      <circle
                        cx={bx}
                        cy={by}
                        r={pinRadius + 4}
                        fill="none"
                        stroke={theme.stroke}
                        strokeWidth="2"
                        className="echo-pin-pulse"
                      />
                      <circle
                        cx={bx}
                        cy={by}
                        r={pinRadius + 4}
                        fill="none"
                        stroke={theme.stroke}
                        strokeWidth="1.4"
                        className="echo-pin-pulse-delay"
                      />
                    </>
                  )}
                  <circle
                    cx={bx}
                    cy={by}
                    r={pinRadius}
                    fill={theme.fill}
                    stroke={theme.stroke}
                    strokeWidth="2.3"
                  />
                  <IconComponent
                    x={bx - iconSize / 2}
                    y={by - iconSize / 2}
                    width={iconSize}
                    height={iconSize}
                    color={theme.icon}
                    strokeWidth={2.3}
                  />
                </g>

                {/* Crisp floating callout pill on active hotspot */}
                <g filter="url(#pill-shadow)">
                  <rect
                    x={pillX}
                    y={pillY}
                    width={dynamicPillWidth}
                    height="21"
                    rx="10.5"
                    fill={theme.pillBg}
                    stroke={theme.pillBorder}
                    strokeWidth="1.2"
                  />
                  <circle
                    cx={pillX + 10}
                    cy={pillY + 10.5}
                    r="3.2"
                    fill={theme.stroke}
                  />
                  <text
                    x={pillX + 18}
                    y={pillY + 13.8}
                    fill="#F8FAFC"
                    fontSize="8.3"
                    fontWeight="700"
                    letterSpacing="0.35"
                  >
                    {theme.pillText}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Sleek Bottom Preview Bar (never obscures bottom-row map pills) */}
        {selectedCluster && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-400/40 bg-[#08121E]/95 px-4 py-3 shadow-[0_10px_28px_rgba(0,0,0,0.55)] backdrop-blur-md">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {(() => {
                const Icon = CATEGORY_ICON_MAP[selectedCluster.category];
                const theme = getHotspotVisualTheme(
                  selectedCluster,
                  selectedCluster.status === 'Resolved'
                );
                return (
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: theme.fill,
                      borderColor: theme.stroke,
                    }}
                  >
                    <Icon className="h-5 w-5" style={{ color: theme.icon }} />
                  </div>
                );
              })()}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-xs font-bold text-white sm:text-sm">
                    {selectedCluster.category} @ {selectedCluster.block}
                  </span>
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                      getHotspotVisualTheme(
                        selectedCluster,
                        selectedCluster.status === 'Resolved'
                      ).badgeClasses
                    }`}
                  >
                    {
                      getHotspotVisualTheme(
                        selectedCluster,
                        selectedCluster.status === 'Resolved'
                      ).badgeLabel
                    }
                  </span>
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${STATUS_META[selectedCluster.status].bgClass} ${STATUS_META[selectedCluster.status].textClass} ${STATUS_META[selectedCluster.status].borderClass}`}
                  >
                    {selectedCluster.status}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-slate-300">
                  <span className="font-semibold text-cyan-300">
                    {selectedCluster.reportCount}{' '}
                    {selectedCluster.reportCount === 1
                      ? 'report'
                      : 'linked reports'}
                  </span>
                  <span className="mx-1.5 text-slate-600">·</span>
                  <span className="text-slate-400">
                    {selectedCluster.recommendedAction}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => onInspectCluster(selectedCluster)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-[0_0_16px_rgba(34,211,238,0.35)] transition hover:bg-cyan-300"
              >
                <span>Open Drawer</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onSelectCluster(null)}
                aria-label="Close preview bar"
                className="rounded-lg border border-slate-700/70 bg-slate-900/70 p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Color-Coded Sector Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/75 px-4 py-2.5 text-[11px] text-slate-300 sm:px-5">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.85)]" />
            Water (Critical)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.85)]" />
            Power &amp; Fans
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.85)]" />
            Wi-Fi Outage
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.85)]" />
            Waste / Dustbins
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(234,179,8,0.85)]" />
            Roads &amp; Safety
          </span>
        </div>
        <span className="text-[10.5px] text-slate-500">
          Click any glowing beacon to inspect
        </span>
      </div>
    </div>
  );
}
