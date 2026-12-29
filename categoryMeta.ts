import {
  Cpu,
  Droplets,
  FlaskConical,
  HelpCircle,
  ShieldAlert,
  Trash2,
  Wifi,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { Category, Priority, Status } from '../types/echo';

export interface CategoryMeta {
  icon: LucideIcon;
  hex: string;
  chipClass: string;
  iconBgClass: string;
  iconColorClass: string;
  keywordsHint: string;
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  Water: {
    icon: Droplets,
    hex: '#38BDF8',
    chipClass: 'bg-sky-500/15 text-sky-300 ring-sky-400/30',
    iconBgClass: 'bg-sky-500/15 border-sky-400/30',
    iconColorClass: 'text-sky-300',
    keywordsHint: 'water, tap, pressure, washroom, leak, dry, drink, supply, pipeline',
  },
  'Wi-Fi': {
    icon: Wifi,
    hex: '#818CF8',
    chipClass: 'bg-indigo-500/15 text-indigo-300 ring-indigo-400/30',
    iconBgClass: 'bg-indigo-500/15 border-indigo-400/30',
    iconColorClass: 'text-indigo-300',
    keywordsHint: 'wifi, wi-fi, internet, network, slow, disconnect, router, lan',
  },
  Power: {
    icon: Zap,
    hex: '#F59E0B',
    chipClass: 'bg-amber-500/15 text-amber-300 ring-amber-400/30',
    iconBgClass: 'bg-amber-500/15 border-amber-400/30',
    iconColorClass: 'text-amber-300',
    keywordsHint: 'power, light, electricity, fan, cut, outage, voltage, fuse',
  },
  Maintenance: {
    icon: Wrench,
    hex: '#94A3B8',
    chipClass: 'bg-slate-500/20 text-slate-300 ring-slate-400/30',
    iconBgClass: 'bg-slate-500/20 border-slate-500/40',
    iconColorClass: 'text-slate-300',
    keywordsHint: 'lift, elevator, door, bench, ac, broken, hinge, lock',
  },
  Cleanliness: {
    icon: Trash2,
    hex: '#10B981',
    chipClass: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30',
    iconBgClass: 'bg-emerald-500/15 border-emerald-400/30',
    iconColorClass: 'text-emerald-300',
    keywordsHint: 'dustbin, garbage, waste, trash, hygiene, litter, overflowing, bin, sanitation, smell, sweep',
  },
  Safety: {
    icon: ShieldAlert,
    hex: '#EF4444',
    chipClass: 'bg-red-500/15 text-red-300 ring-red-400/35',
    iconBgClass: 'bg-red-500/15 border-red-400/35',
    iconColorClass: 'text-red-300',
    keywordsHint: 'pothole, damage, fall, slip, damaged roads, fire, hazard, spark, exposed wire, railing, wet floor',
  },
  'Tech Issues': {
    icon: Cpu,
    hex: '#06B6D4',
    chipClass: 'bg-cyan-500/15 text-cyan-300 ring-cyan-400/30',
    iconBgClass: 'bg-cyan-500/15 border-cyan-400/30',
    iconColorClass: 'text-cyan-300',
    keywordsHint: 'socket, plug, projector, hdmi, smartboard, computer lab, pc, monitor, keyboard, ups, server',
  },
  'Lab Issues': {
    icon: FlaskConical,
    hex: '#A855F7',
    chipClass: 'bg-purple-500/15 text-purple-300 ring-purple-400/30',
    iconBgClass: 'bg-purple-500/15 border-purple-400/30',
    iconColorClass: 'text-purple-300',
    keywordsHint: 'phy/physics/ece/mech/chem lab, oscilloscope, multimeter, breadboard, soldering, lathe, cnc, spectrometer, burette, titration, microscope, function generator, power supply',
  },
  Other: {
    icon: HelpCircle,
    hex: '#64748B',
    chipClass: 'bg-zinc-500/20 text-zinc-300 ring-zinc-400/30',
    iconBgClass: 'bg-zinc-500/20 border-zinc-500/35',
    iconColorClass: 'text-zinc-300',
    keywordsHint: 'Fallback when no preset keyword or phrase rule matches',
  },
};

export const PRIORITY_STYLES: Record<
  Priority,
  {
    label: string;
    hex: string;
    glowHex: string;
    badgeClass: string;
    dotClass: string;
    borderAccentClass: string;
    countBgClass: string;
  }
> = {
  Critical: {
    label: 'Critical',
    hex: '#EF4444',
    glowHex: 'rgba(239, 68, 68, 0.45)',
    badgeClass: 'bg-red-500/15 text-red-300 ring-1 ring-inset ring-red-400/35',
    dotClass: 'bg-red-500',
    borderAccentClass: 'border-l-red-500',
    countBgClass: 'bg-red-500/15 text-red-200 border-red-400/35',
  },
  High: {
    label: 'High',
    hex: '#F59E0B',
    glowHex: 'rgba(245, 158, 11, 0.38)',
    badgeClass: 'bg-amber-500/15 text-amber-300 ring-1 ring-inset ring-amber-400/35',
    dotClass: 'bg-amber-400',
    borderAccentClass: 'border-l-amber-400',
    countBgClass: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
  },
  Medium: {
    label: 'Medium',
    hex: '#7C3AED',
    glowHex: 'rgba(124, 58, 237, 0.30)',
    badgeClass: 'bg-violet-500/15 text-violet-300 ring-1 ring-inset ring-violet-400/35',
    dotClass: 'bg-violet-400',
    borderAccentClass: 'border-l-violet-500',
    countBgClass: 'bg-violet-500/15 text-violet-200 border-violet-400/35',
  },
};

export const STATUS_SELECT_STYLES: Record<Status, string> = {
  Open: 'border-slate-700 bg-slate-950 text-slate-100 hover:border-slate-500',
  'In Progress':
    'border-sky-500/40 bg-sky-500/15 text-sky-200 hover:border-sky-400/60',
  Resolved:
    'border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:border-emerald-400/60',
};

export const STATUS_BADGE_STYLES: Record<Status, string> = {
  Open: 'bg-slate-800 text-slate-200 ring-slate-700',
  'In Progress': 'bg-sky-500/15 text-sky-300 ring-sky-400/30',
  Resolved: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30',
};
