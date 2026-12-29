import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Flame,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  CAMPUS_TREE_CLUSTERS,
  DSATM_LOCATIONS,
  DSATM_MAP_VIEWBOX,
  LOCATION_MAP,
  type CampusLocationId,
} from '../config/dsatmLocations';
import type { Hotspot } from '../types/echo';
import { CATEGORY_META, PRIORITY_STYLES } from './categoryMeta';

interface CampusMapProps {
  clusters: Hotspot[];
  heatmapGlow: boolean;
  onToggleHeatmapGlow: () => void;
  selectedClusterId: string | null;
  onSelectCluster: (cluster: Hotspot | null) => void;
  onInspectCluster: (cluster: Hotspot) => void;
}

interface PositionedPin {
  cluster: Hotspot;
  x: number;
  y: number;
  color: string;
  badgeLabel: string;
  isResolved: boolean;
}

const ZOOM_STEPS = [1, 1.32, 1.65, 2.0] as const;

function getPinOffset(index: number, total: number): { dx: number; dy: number } {
  if (total <= 1) return { dx: 0, dy: 0 };
  if (total === 2) return index === 0 ? { dx: -26, dy: -12 } : { dx: 26, dy: 14 };
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  return { dx: Math.cos(angle) * 30, dy: Math.sin(angle) * 20 };
}

function getPinColor(cluster: Hotspot): string {
  if (cluster.status === 'Resolved') return '#059669';
  if (cluster.priority === 'Critical') return '#DC2626';
  if (cluster.priority === 'High') return '#D97706';
  return '#7C3AED';
}

function getTreeFill(tone: 'light' | 'mid' | 'deep'): {
  fill: string;
  stroke: string;
} {
  if (tone === 'light') return { fill: '#7EC892', stroke: '#5EAD74' };
  if (tone === 'mid') return { fill: '#5FAE75', stroke: '#45905A' };
  return { fill: '#478E5D', stroke: '#357448' };
}

function getBadgeText(cluster: Hotspot): string {
  const shortCat =
    cluster.category === 'Cleanliness'
      ? 'Waste'
      : cluster.category === 'Tech Issues'
        ? 'Tech'
        : cluster.category === 'Lab Issues'
          ? 'Lab'
          : cluster.category === 'Maintenance'
            ? 'Maint.'
            : cluster.category;
  return `${shortCat} • ${cluster.reportCount}`;
}

export function CampusMap({
  clusters,
  heatmapGlow,
  onToggleHeatmapGlow,
  selectedClusterId,
  onSelectCluster,
  onInspectCluster,
}: CampusMapProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Group and offset pins cleanly per location
  const positionedPins = useMemo<PositionedPin[]>(() => {
    const byLoc = new Map<CampusLocationId, Hotspot[]>();
    for (const cluster of clusters) {
      const list = byLoc.get(cluster.block) ?? [];
      list.push(cluster);
      byLoc.set(cluster.block, list);
    }

    const result: PositionedPin[] = [];
    for (const [locId, locClusters] of byLoc.entries()) {
      const loc = LOCATION_MAP[locId];
      if (!loc) continue;
      // Draw resolved/medium first, critical last so urgent pins float on top
      const ordered = [...locClusters].sort((a, b) => {
        const rank = (c: Hotspot) =>
          c.status === 'Resolved'
            ? 0
            : c.priority === 'Critical'
              ? 3
              : c.priority === 'High'
                ? 2
                : 1;
        return rank(a) - rank(b);
      });

      ordered.forEach((cluster, idx) => {
        const { dx, dy } = getPinOffset(idx, ordered.length);
        result.push({
          cluster,
          x: loc.pinX + dx,
          y: loc.pinY + dy,
          color: getPinColor(cluster),
          badgeLabel: getBadgeText(cluster),
          isResolved: cluster.status === 'Resolved',
        });
      });
    }

    return result;
  }, [clusters]);

  // Strongest active cluster per location drives building tint highlight
  const buildingHighlightByLoc = useMemo(() => {
    const map = new Map<CampusLocationId, { color: string; priority: Hotspot['priority'] }>();
    for (const pin of positionedPins) {
      if (pin.isResolved) continue;
      const existing = map.get(pin.cluster.block);
      const rank = (p: Hotspot['priority']) =>
        p === 'Critical' ? 3 : p === 'High' ? 2 : 1;
      if (!existing || rank(pin.cluster.priority) > rank(existing.priority)) {
        map.set(pin.cluster.block, {
          color: pin.color,
          priority: pin.cluster.priority,
        });
      }
    }
    return map;
  }, [positionedPins]);

  const selectedPin = useMemo(
    () =>
      positionedPins.find((p) => p.cluster.id === selectedClusterId) ?? null,
    [positionedPins, selectedClusterId]
  );

  // Smooth zoom & center focus whenever a pin or right-rail hotspot card is selected
  useEffect(() => {
    if (!selectedPin) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }

    const focusZoom = 1.42;
    const cx = DSATM_MAP_VIEWBOX.width / 2;
    const cy = DSATM_MAP_VIEWBOX.height / 2;
    const tx = ((cx - selectedPin.x) / DSATM_MAP_VIEWBOX.width) * 100 * 0.62;
    const ty = ((cy - selectedPin.y) / DSATM_MAP_VIEWBOX.height) * 100 * 0.62;

    // Clamp pan so map edges never expose awkward blank space
    setZoom(focusZoom);
    setPan({
      x: Math.max(-22, Math.min(22, tx)),
      y: Math.max(-18, Math.min(18, ty)),
    });
  }, [selectedPin?.cluster.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleZoomIn = () => {
    const next = ZOOM_STEPS.find((s) => s > zoom + 0.05) ?? ZOOM_STEPS[ZOOM_STEPS.length - 1];
    setZoom(next);
  };

  const handleZoomOut = () => {
    const reversed = [...ZOOM_STEPS].reverse();
    const next = reversed.find((s) => s < zoom - 0.05) ?? 1;
    setZoom(next);
    if (next === 1) setPan({ x: 0, y: 0 });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    onSelectCluster(null);
  };

  const activeCount = clusters.filter((c) => c.status !== 'Resolved').length;
  const criticalCount = clusters.filter(
    (c) => c.status !== 'Resolved' && c.priority === 'Critical'
  ).length;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/95 shadow-xl">
      {/* Clean Map Header Toolbar */}
      <div className="flex flex-col gap-2.5 border-b border-slate-800/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-emerald-400" />
            <h2 className="text-sm font-semibold text-white sm:text-[15px]">
              DSATM Live Campus Map
            </h2>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
              Architectural View
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Click any pin or alert card to smoothly zoom &amp; inspect ·{' '}
            <span className="text-slate-500">
              Illustrative demo layout pending survey coordinates
            </span>
          </p>
        </div>

        {/* Top-Right Controls: Heatmap Glow + Zoom +/- */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleHeatmapGlow}
            aria-pressed={heatmapGlow}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              heatmapGlow
                ? 'border-red-400/45 bg-red-500/15 text-red-200 shadow-[0_0_14px_rgba(239,68,68,0.18)]'
                : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600 hover:text-slate-200'
            }`}
          >
            <Flame
              className={`h-3.5 w-3.5 ${
                heatmapGlow ? 'text-red-400' : 'text-slate-500'
              }`}
            />
            <span>Heatmap Glow: {heatmapGlow ? 'ON' : 'OFF'}</span>
          </button>

          <div
            className="inline-flex items-center overflow-hidden rounded-lg border border-slate-700 bg-slate-950"
            role="group"
            aria-label="Map zoom controls"
          >
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={zoom <= 1}
              aria-label="Zoom out"
              className="inline-flex h-[32px] w-8 items-center justify-center text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[40px] border-x border-slate-800 px-1.5 text-center font-mono text-[10.5px] font-semibold tabular-nums text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= 2}
              aria-label="Zoom in"
              className="inline-flex h-[32px] w-8 items-center justify-center text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            {(zoom > 1 || selectedClusterId) && (
              <button
                type="button"
                onClick={handleResetView}
                title="Reset map zoom"
                aria-label="Reset map zoom"
                className="inline-flex h-[32px] w-8 items-center justify-center border-l border-slate-800 text-sky-300 transition hover:bg-slate-800 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bright Lush Greenery Architectural SVG Map Viewport */}
      <div className="relative overflow-hidden bg-[#CFE8D5]">
        <div
          className="origin-center transition-all duration-500 ease-out"
          style={{
            transform: `scale(${zoom}) translate(${pan.x}%, ${pan.y}%)`,
          }}
        >
          <svg
            viewBox={`0 0 ${DSATM_MAP_VIEWBOX.width} ${DSATM_MAP_VIEWBOX.height}`}
            role="img"
            aria-label="Clean architectural greenery and road campus map of DSATM Bengaluru with animated issue hotspot pins"
            className="block h-auto w-full select-none"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                onSelectCluster(null);
              }
            }}
          >
            <defs>
              {/* Soft bright lawn & park gradients */}
              <linearGradient id="campus-base-lawn" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#DCEFE0" />
                <stop offset="50%" stopColor="#CBE7D2" />
                <stop offset="100%" stopColor="#B8DDBF" />
              </linearGradient>

              <linearGradient id="campus-inner-courtyard" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E6F4E8" />
                <stop offset="100%" stopColor="#D3EBDA" />
              </linearGradient>

              {/* Warm terracotta / coral architectural roof gradients */}
              <linearGradient id="terracotta-roof" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#EDA98F" />
                <stop offset="100%" stopColor="#DA8164" />
              </linearGradient>

              <linearGradient id="terracotta-wing" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F6C8B6" />
                <stop offset="100%" stopColor="#E8A28A" />
              </linearGradient>

              {/* Radial hotspot glows */}
              <radialGradient id="arch-glow-critical" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.52" />
                <stop offset="48%" stopColor="#EF4444" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
              </radialGradient>

              <radialGradient id="arch-glow-high" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.46" />
                <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>

              <radialGradient id="arch-glow-medium" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.32" />
                <stop offset="55%" stopColor="#7C3AED" stopOpacity="0.10" />
                <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
              </radialGradient>

              {/* Soft building drop shadow */}
              <filter id="bldg-shadow" x="-15%" y="-15%" width="130%" height="140%">
                <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#1E3A2F" floodOpacity="0.22" />
              </filter>

              <filter id="badge-shadow" x="-20%" y="-25%" width="140%" height="160%">
                <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#0F172A" floodOpacity="0.28" />
              </filter>

              {/* Subtle architectural drafting pattern on lawn */}
              <pattern id="lawn-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="#5A9A6B"
                  strokeOpacity="0.09"
                  strokeWidth="0.8"
                />
              </pattern>
            </defs>

            {/* Lush greenery base */}
            <rect
              x="0"
              y="0"
              width={DSATM_MAP_VIEWBOX.width}
              height={DSATM_MAP_VIEWBOX.height}
              fill="url(#campus-base-lawn)"
              onClick={() => onSelectCluster(null)}
            />
            <rect
              x="0"
              y="0"
              width={DSATM_MAP_VIEWBOX.width}
              height={DSATM_MAP_VIEWBOX.height}
              fill="url(#lawn-grid)"
              pointerEvents="none"
            />

            {/* Main Campus manicured lawn boundary */}
            <rect
              x="140"
              y="72"
              width="556"
              height="360"
              rx="18"
              fill="url(#campus-inner-courtyard)"
              stroke="#7AB38A"
              strokeWidth="2"
              strokeOpacity="0.65"
              pointerEvents="none"
            />

            {/* Secondary lawn zone for Boys Hostel 2 (far right across the road) */}
            <rect
              x="764"
              y="246"
              width="148"
              height="154"
              rx="16"
              fill="#E1F1E4"
              stroke="#7AB38A"
              strokeWidth="1.6"
              strokeOpacity="0.6"
              pointerEvents="none"
            />

            {/* Soft green park pockets / athletic quad lawns */}
            <g pointerEvents="none" fill="#B8E0C2" fillOpacity="0.65">
              <ellipse cx="472" cy="112" rx="48" ry="18" />
              <ellipse cx="290" cy="408" rx="44" ry="14" />
              <ellipse cx="836" cy="442" rx="68" ry="26" />
              <ellipse cx="182" cy="182" rx="22" ry="44" />
            </g>

            {/* ===== REALISTIC PAVED GREY/WHITE CAMPUS ROADS ===== */}
            <g pointerEvents="none" strokeLinecap="round" strokeLinejoin="round">
              {/* Outer West Main Avenue (vertical road alongside Main Entrance Gate) */}
              <path d="M 96 -10 L 96 550" stroke="#94A3B8" strokeWidth="44" />
              <path d="M 96 -10 L 96 550" stroke="#CBD5E1" strokeWidth="38" />
              <path d="M 96 -10 L 96 550" stroke="#FFFFFF" strokeWidth="2.4" strokeDasharray="14 12" strokeOpacity="0.92" />

              {/* Campus Perimeter Loop Road (Top, East, South) */}
              <path
                d="M 102 68 L 702 68 L 702 436 L 102 436"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="28"
              />
              <path
                d="M 102 68 L 702 68 L 702 436 L 102 436"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="23"
              />
              <path
                d="M 102 68 L 702 68 L 702 436 L 102 436"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.6"
                strokeDasharray="10 10"
              />

              {/* Connector road across east flank to Boys Hostel 2 */}
              <path d="M 702 324 L 786 324" stroke="#94A3B8" strokeWidth="24" />
              <path d="M 702 324 L 786 324" stroke="#E2E8F0" strokeWidth="19" />
              <path d="M 702 324 L 786 324" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="8 8" />

              {/* South road continuing east below Boys Hostel 2 */}
              <path d="M 702 436 L 748 486 L 970 486" fill="none" stroke="#94A3B8" strokeWidth="24" />
              <path d="M 702 436 L 748 486 L 970 486" fill="none" stroke="#CBD5E1" strokeWidth="19" />
              <path d="M 702 436 L 748 486 L 970 486" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeDasharray="10 10" />

              {/* Central Horizontal Campus Avenue (Main Entrance Gate -> Academic / Hostel split) */}
              <path d="M 106 300 L 702 300" stroke="#94A3B8" strokeWidth="30" />
              <path d="M 106 300 L 702 300" stroke="#F1F5F9" strokeWidth="25" />
              <path d="M 106 300 L 702 300" stroke="#CBD5E1" strokeWidth="1.4" strokeDasharray="8 8" />

              {/* Internal campus pedestrian walkways */}
              <path d="M 380 128 L 380 300" stroke="#E2E8F0" strokeWidth="12" />
              <path d="M 548 110 L 548 300" stroke="#E2E8F0" strokeWidth="12" />
              <path d="M 326 300 L 326 420" stroke="#E2E8F0" strokeWidth="10" />
              <path d="M 424 300 L 424 420" stroke="#E2E8F0" strokeWidth="10" />
              <path d="M 538 300 L 538 420" stroke="#E2E8F0" strokeWidth="10" />
              <path d="M 178 148 L 178 396" stroke="#E2E8F0" strokeWidth="11" />
            </g>

            {/* Centered campus name plaque along the main avenue */}
            <g pointerEvents="none">
              <rect
                x="266"
                y="289"
                width="318"
                height="22"
                rx="11"
                fill="#0F172A"
                fillOpacity="0.9"
                stroke="#FFFFFF"
                strokeWidth="1.2"
                strokeOpacity="0.85"
              />
              <text
                x="425"
                y="303.8"
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize="9.8"
                fontWeight="700"
                letterSpacing="0.2"
              >
                Dayananda Sagar Academy of Technology and Management
              </text>
            </g>

            {/* Subtle tree clusters with ground contact shadows */}
            <g pointerEvents="none">
              {CAMPUS_TREE_CLUSTERS.map((tree, idx) => {
                const palette = getTreeFill(tree.tone);
                return (
                  <g key={idx}>
                    <circle
                      cx={tree.x + 1.5}
                      cy={tree.y + 3}
                      r={tree.r}
                      fill="#1E3A2F"
                      fillOpacity="0.16"
                    />
                    <circle
                      cx={tree.x}
                      cy={tree.y}
                      r={tree.r}
                      fill={palette.fill}
                      stroke={palette.stroke}
                      strokeWidth="1"
                      fillOpacity="0.92"
                    />
                    <circle
                      cx={tree.x - tree.r * 0.28}
                      cy={tree.y - tree.r * 0.28}
                      r={tree.r * 0.34}
                      fill="#A7DFB4"
                      fillOpacity="0.45"
                    />
                  </g>
                );
              })}
            </g>

            {/* Heatmap radial glow circles (behind pins) */}
            {heatmapGlow && (
              <g pointerEvents="none">
                {positionedPins.map((pin) => {
                  if (pin.isResolved) return null;
                  const gradId =
                    pin.cluster.priority === 'Critical'
                      ? 'url(#arch-glow-critical)'
                      : pin.cluster.priority === 'High'
                        ? 'url(#arch-glow-high)'
                        : 'url(#arch-glow-medium)';
                  const radius =
                    pin.cluster.priority === 'Critical'
                      ? 84
                      : pin.cluster.priority === 'High'
                        ? 64
                        : 44;
                  return (
                    <circle
                      key={`glow-${pin.cluster.id}`}
                      cx={pin.x}
                      cy={pin.y}
                      r={radius}
                      fill={gradId}
                    />
                  );
                })}
              </g>
            )}

            {/* Warm terracotta / coral-tinted architectural building footprints */}
            <g filter="url(#bldg-shadow)" pointerEvents="none">
              {DSATM_LOCATIONS.filter((loc) => loc.kind === 'building' && loc.rect).map(
                (loc) => {
                  const r = loc.rect!;
                  const highlight = buildingHighlightByLoc.get(loc.id);
                  const isSelected = selectedPin?.cluster.block === loc.id;
                  const strokeColor = isSelected
                    ? '#0F172A'
                    : highlight
                      ? highlight.color
                      : '#B55B40';

                  return (
                    <g key={loc.id}>
                      {/* Primary terracotta footprint */}
                      <rect
                        x={r.x}
                        y={r.y}
                        width={r.width}
                        height={r.height}
                        rx={r.rx ?? 6}
                        fill="url(#terracotta-roof)"
                        stroke={strokeColor}
                        strokeWidth={isSelected ? '3' : highlight ? '2.2' : '1.4'}
                      />
                      {/* Roof wing panels for architectural depth */}
                      {loc.wings?.map((w, wi) => (
                        <rect
                          key={wi}
                          x={w.x}
                          y={w.y}
                          width={w.width}
                          height={w.height}
                          rx={w.rx ?? 3}
                          fill="url(#terracotta-wing)"
                          stroke="#C97358"
                          strokeWidth="0.9"
                          strokeOpacity="0.6"
                        />
                      ))}
                      {/* Subtle severity wash over buildings with active hotspots */}
                      {highlight && (
                        <rect
                          x={r.x}
                          y={r.y}
                          width={r.width}
                          height={r.height}
                          rx={r.rx ?? 6}
                          fill={highlight.color}
                          fillOpacity={isSelected ? '0.26' : '0.16'}
                        />
                      )}
                    </g>
                  );
                }
              )}
            </g>

            {/* Main Entrance Gate structure along left avenue */}
            <g pointerEvents="none">
              <rect
                x="110"
                y="282"
                width="18"
                height="42"
                rx="4"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="1.6"
              />
              <rect x="114" y="290" width="10" height="10" rx="2" fill="#DE8467" />
              <rect x="114" y="306" width="10" height="10" rx="2" fill="#DE8467" />
            </g>

            {/* Crisp Building / Landmark Labels */}
            <g pointerEvents="none" textAnchor="middle">
              {DSATM_LOCATIONS.map((loc) => {
                const labelWidth = Math.max(58, loc.displayName.length * 6.3 + 16);
                return (
                  <g key={`label-${loc.id}`}>
                    <rect
                      x={loc.labelX - labelWidth / 2}
                      y={loc.labelY - 8.5}
                      width={labelWidth}
                      height={17}
                      rx="8.5"
                      fill="#FFFFFF"
                      fillOpacity="0.92"
                      stroke="#334155"
                      strokeOpacity="0.28"
                      strokeWidth="0.9"
                    />
                    <text
                      x={loc.labelX}
                      y={loc.labelY + 3.4}
                      fill="#0F172A"
                      fontSize="9.8"
                      fontWeight="700"
                      letterSpacing="0.1"
                    >
                      {loc.displayName}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Animated Clickable Hotspot Pins with Concentric Ripple Rings + Floating Badges */}
            <g>
              {positionedPins.map((pin) => {
                const { cluster, x, y, color, badgeLabel, isResolved } = pin;
                const isSelected = selectedClusterId === cluster.id;
                const Icon = CATEGORY_META[cluster.category].icon;
                const pillWidth = Math.max(66, badgeLabel.length * 6.0 + 28);
                // Place pill above pin cleanly, keeping inside top map boundary
                const pillY = y < 130 ? y + 19 : y - 37;

                return (
                  <g
                    key={cluster.id}
                    transform={`translate(${x}, ${y})`}
                    className="echo-pin-hover"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCluster(isSelected ? null : cluster);
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${cluster.category} at ${cluster.shortBlocksLabel}: ${cluster.reportCount} reports, ${isResolved ? 'Resolved' : cluster.priority}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectCluster(isSelected ? null : cluster);
                      }
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    {/* Expanding concentric radar ripple rings */}
                    {!isResolved && (
                      <>
                        <circle
                          cx="0"
                          cy="0"
                          r="16"
                          fill="none"
                          stroke={color}
                          strokeWidth="2.4"
                          className="echo-pin-pulse"
                        />
                        <circle
                          cx="0"
                          cy="0"
                          r="16"
                          fill="none"
                          stroke={color}
                          strokeWidth="1.6"
                          className="echo-pin-pulse-delay"
                        />
                      </>
                    )}

                    {/* Selection dashed focus halo */}
                    {isSelected && (
                      <circle
                        cx="0"
                        cy="0"
                        r="22"
                        fill="none"
                        stroke="#0F172A"
                        strokeWidth="2.4"
                        strokeDasharray="4 3"
                      />
                    )}

                    {/* Main pin disc */}
                    <circle
                      cx="0"
                      cy="0"
                      r="14"
                      fill={color}
                      stroke="#FFFFFF"
                      strokeWidth={isSelected ? '3' : '2.4'}
                      filter="url(#badge-shadow)"
                    />

                    {/* Category Icon inside pin */}
                    <g transform="translate(-7, -7)" color="#FFFFFF">
                      <Icon size={14} strokeWidth={2.3} />
                    </g>

                    {/* Crisp Floating Pill Badge ("Water • 3", "Power • 2", etc.) */}
                    <g transform={`translate(${-pillWidth / 2}, ${pillY - y})`} filter="url(#badge-shadow)">
                      <rect
                        x="0"
                        y="0"
                        width={pillWidth}
                        height="20"
                        rx="10"
                        fill={isResolved ? '#065F46' : '#0F172A'}
                        stroke={color}
                        strokeWidth="1.5"
                      />
                      <circle cx="10" cy="10" r="3.4" fill={color} />
                      <text
                        x="18"
                        y="13.5"
                        fill="#FFFFFF"
                        fontSize="10"
                        fontWeight="700"
                        letterSpacing="0.1"
                      >
                        {badgeLabel}
                      </text>
                    </g>
                  </g>
                );
              })}
            </g>

            {/* Subtle North Compass + Status Chip (light architectural style) */}
            <g pointerEvents="none">
              <rect
                x="14"
                y="14"
                width="196"
                height="28"
                rx="14"
                fill="#FFFFFF"
                fillOpacity="0.92"
                stroke="#CBD5E1"
                strokeWidth="1"
              />
              <circle cx="28" cy="28" r="4" fill={criticalCount > 0 ? '#DC2626' : '#059669'} />
              <text x="38" y="31.5" fill="#0F172A" fontSize="10" fontWeight="700">
                {activeCount} Active · {criticalCount} Critical Zones
              </text>

              <g transform="translate(926, 36)">
                <circle cx="0" cy="0" r="16" fill="#FFFFFF" fillOpacity="0.92" stroke="#CBD5E1" strokeWidth="1" />
                <path d="M 0 -10 L 3.8 1 L 0 -1.5 L -3.8 1 Z" fill="#0F172A" />
                <path d="M 0 10 L 3.8 1 L 0 3 L -3.8 1 Z" fill="#94A3B8" />
                <text x="0" y="-19" textAnchor="middle" fill="#0F172A" fontSize="8.5" fontWeight="800">
                  N
                </text>
              </g>
            </g>
          </svg>
        </div>

        {/* Empty map helper overlay */}
        {clusters.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
            <div className="rounded-xl border border-slate-300 bg-white/95 px-4 py-3 text-center shadow-lg">
              <p className="text-xs font-semibold text-slate-900">
                No active pins on the campus map
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600">
                Click <strong className="text-sky-700">Load Sample Reports</strong> or submit an issue to plot live hotspots.
              </p>
            </div>
          </div>
        )}

        {/* Floating Tooltip when a Pin is Clicked */}
        {selectedPin && (
          <div className="animate-fade-in-up border-t border-slate-800/90 bg-slate-950/95 p-3.5 text-slate-100 backdrop-blur sm:absolute sm:bottom-3 sm:left-3 sm:max-w-sm sm:rounded-xl sm:border sm:border-slate-700/90 sm:shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                      selectedPin.isResolved
                        ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30'
                        : PRIORITY_STYLES[selectedPin.cluster.priority].badgeClass
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        selectedPin.isResolved
                          ? 'bg-emerald-400'
                          : PRIORITY_STYLES[selectedPin.cluster.priority].dotClass
                      }`}
                    />
                    {selectedPin.isResolved
                      ? 'Resolved'
                      : PRIORITY_STYLES[selectedPin.cluster.priority].label}
                  </span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10.5px] font-semibold tabular-nums text-slate-200">
                    {selectedPin.cluster.reportCount}{' '}
                    {selectedPin.cluster.reportCount === 1 ? 'report' : 'reports'}
                  </span>
                </div>

                <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-white">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>
                    {selectedPin.cluster.shortBlocksLabel} ·{' '}
                    {selectedPin.cluster.category}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={handleResetView}
                aria-label="Close pin tooltip and reset zoom"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-300">
              {selectedPin.cluster.explanation}
            </p>

            <div className="mt-2.5 flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-medium text-slate-400">
                Status:{' '}
                <strong className="text-slate-200">
                  {selectedPin.cluster.status}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => onInspectCluster(selectedPin.cluster)}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-500/20 px-2.5 py-1 text-[11px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/35 transition hover:bg-sky-500/30 hover:text-white"
              >
                <span>Inspect Cluster</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Clean Legend Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 bg-[#0B1120]/95 px-4 py-2.5 text-[11px] text-slate-300 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600 shadow-[0_0_8px_rgba(220,38,38,0.6)]" />
            <span>Critical (3+ / Safety)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(217,119,6,0.55)]" />
            <span>High (2 reports)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(124,58,237,0.55)]" />
            <span>Medium (1 report)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span>Resolved</span>
          </span>
        </div>
        <span className="text-[10.5px] text-slate-500">
          {DSATM_LOCATIONS.length} DSATM zones · Clean architectural map
        </span>
      </div>
    </div>
  );
}
