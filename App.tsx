import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Database, Filter, Inbox } from 'lucide-react';
import {
  FILTER_OPTIONS,
  type Block,
  type CategoryFilter,
  type Hotspot,
  type HotspotStatusMap,
  type NavTab,
  type Report,
  type Status,
} from './types/echo';
import {
  buildHotspots,
  categorizeReport,
  getPriorityForCluster,
  isGeminiConfigured,
} from './utils/clustering';
import { createReportId, makeHotspotKey } from './utils/format';
import { clearEchoData, loadEchoData, saveEchoData } from './utils/storage';
import {
  createSampleReports,
  SAMPLE_REPORT_COUNT,
} from './data/sampleReports';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { KpiBar } from './components/KpiBar';
import { CampusMap } from './components/CampusMap';
import { IntelligenceRail } from './components/IntelligenceRail';
import { CategoryDonutChart } from './components/CategoryDonutChart';
import { FilterBar, type ViewMode } from './components/FilterBar';
import { RecentReportsTable } from './components/RecentReportsTable';
import { HotspotCard } from './components/HotspotCard';
import { HotspotDrawer } from './components/HotspotDrawer';
import { ReportForm } from './components/ReportForm';
import { AboutView } from './components/AboutView';
import { ToastBanner, type ToastMessage } from './components/ToastBanner';
import { Footer } from './components/Footer';

export default function App() {
  const initialState = useMemo(() => loadEchoData(), []);

  const [reports, setReports] = useState<Report[]>(initialState.reports);
  const [statuses, setStatuses] = useState<HotspotStatusMap>(
    initialState.statuses
  );
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('All');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [heatmapGlow, setHeatmapGlow] = useState(true);
  const [selectedClusterId, setSelectedClusterId] = useState<string | null>(
    null
  );
  const [drawerClusterId, setDrawerClusterId] = useState<string | null>(null);
  const [highlightedClusterId, setHighlightedClusterId] = useState<
    string | null
  >(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const highlightTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const skipNextSaveRef = useRef(true);

  const aiEnabled = useMemo(() => isGeminiConfigured(), []);

  // Persist changes safely to browser-local localStorage
  useEffect(() => {
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    saveEchoData(reports, statuses);
  }, [reports, statuses]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback(
    (title: string, detail?: string, tone: 'success' | 'info' = 'success') => {
      setToast({ id: Date.now(), title, detail, tone });
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 5500);
    },
    []
  );

  const triggerHighlight = useCallback((clusterId: string) => {
    setHighlightedClusterId(clusterId);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedClusterId(null);
    }, 2800);
  }, []);

  // Location + Category clustering drives KPIs, map pins, rail, drawer, and cards
  const { hotspots, singleReports, allClusters } = useMemo(
    () => buildHotspots(reports, statuses),
    [reports, statuses]
  );

  // Active unresolved clusters for ECHO Insights + Other Alerts
  const activeClusters = useMemo(
    () => allClusters.filter((c) => c.status !== 'Resolved'),
    [allClusters]
  );

  const topHotspot = useMemo<Hotspot | null>(
    () =>
      activeClusters.find((c) => c.isHotspot) ?? activeClusters[0] ?? null,
    [activeClusters]
  );

  const otherAlerts = useMemo<Hotspot[]>(() => {
    if (!topHotspot) return [];
    return allClusters.filter((c) => c.id !== topHotspot.id);
  }, [allClusters, topHotspot]);

  // Live drawer lookup so status changes inside drawer stay reactive
  const drawerCluster = useMemo(
    () => allClusters.find((c) => c.id === drawerClusterId) ?? null,
    [allClusters, drawerClusterId]
  );

  // KPIs always reflect full dataset (never filtered subset)
  const kpis = useMemo(() => {
    let resolvedReports = 0;
    let activeReports = 0;
    for (const cluster of allClusters) {
      if (cluster.status === 'Resolved') {
        resolvedReports += cluster.reportCount;
      } else {
        activeReports += cluster.reportCount;
      }
    }

    const possibleHotspots = hotspots.filter(
      (h) => h.status !== 'Resolved'
    ).length;
    const criticalHotspots = hotspots.filter(
      (h) => h.status !== 'Resolved' && h.priority === 'Critical'
    ).length;

    return {
      totalReports: reports.length,
      activeReports,
      resolvedReports,
      possibleHotspots,
      criticalHotspots,
    };
  }, [allClusters, hotspots, reports.length]);

  const countsByFilter = useMemo(() => {
    const counts = Object.fromEntries(
      FILTER_OPTIONS.map((opt) => [opt, 0])
    ) as Record<CategoryFilter, number>;
    counts.All = reports.length;
    for (const report of reports) {
      counts[report.category] = (counts[report.category] ?? 0) + 1;
    }
    return counts;
  }, [reports]);

  const filteredReports = useMemo(
    () =>
      activeFilter === 'All'
        ? reports
        : reports.filter((r) => r.category === activeFilter),
    [reports, activeFilter]
  );

  const filteredClusters = useMemo(
    () =>
      activeFilter === 'All'
        ? [...hotspots, ...singleReports]
        : allClusters.filter((c) => c.category === activeFilter),
    [hotspots, singleReports, allClusters, activeFilter]
  );

  const allSamplesLoaded = useMemo(() => {
    const keys = new Set(reports.map((r) => r.sampleKey).filter(Boolean));
    const seedKeys = createSampleReports().map((s) => s.sampleKey);
    return seedKeys.every((key) => key && keys.has(key));
  }, [reports]);

  const handleOpenCluster = useCallback(
    (cluster: Hotspot) => {
      setSelectedClusterId(cluster.id);
      setDrawerClusterId(cluster.id);
      triggerHighlight(cluster.id);
    },
    [triggerHighlight]
  );

  const handleInspectReportCluster = useCallback(
    (report: Report) => {
      const clusterId = makeHotspotKey(report.block, report.category);
      const target = allClusters.find((c) => c.id === clusterId);
      if (target) {
        handleOpenCluster(target);
      }
    },
    [allClusters, handleOpenCluster]
  );

  const handleSubmitReport = useCallback(
    (block: Block, description: string) => {
      const cleaned = description.trim();
      if (!cleaned) return;

      const categorized = categorizeReport(cleaned);
      const clusterId = makeHotspotKey(block, categorized.category);

      const newReport: Report = {
        id: createReportId(),
        block,
        description: cleaned,
        normalizedText: categorized.normalizedText,
        category: categorized.category,
        matchedKeywords: categorized.matchedKeywords,
        matchType: categorized.matchType,
        explanation: categorized.explanation,
        createdAt: new Date().toISOString(),
      };

      const existingSameCluster = reports.filter(
        (r) => r.block === block && r.category === categorized.category
      );
      const nextCount = existingSameCluster.length + 1;
      const nextKeywords = Array.from(
        new Set([
          ...categorized.matchedKeywords,
          ...existingSameCluster.flatMap((r) => r.matchedKeywords),
        ])
      );
      const { priority, safetyEscalated } = getPriorityForCluster(
        nextCount,
        categorized.category,
        nextKeywords
      );

      setReports((prev) => [newReport, ...prev]);

      // Re-open cluster if previously marked Resolved
      setStatuses((prev) => {
        if (prev[clusterId] === 'Resolved') {
          return { ...prev, [clusterId]: 'Open' };
        }
        return prev;
      });

      if (activeFilter !== 'All' && activeFilter !== categorized.category) {
        setActiveFilter('All');
      }

      setActiveTab('dashboard');
      setSelectedClusterId(clusterId);
      triggerHighlight(clusterId);

      if (safetyEscalated) {
        showToast(
          `Safety alert escalated at ${block} (${categorized.category})`,
          'Flagged Critical immediately by safety/hazard keyword rule.'
        );
      } else if (existingSameCluster.length === 0) {
        showToast(
          `Logged ${categorized.category} report at ${block}`,
          `${categorized.explanation} Plotted on DSATM map.`
        );
      } else if (existingSameCluster.length === 1) {
        showToast(
          `New Hotspot triggered: ${categorized.category} @ ${block}`,
          `2 linked reports in same location & category · Severity: ${priority}.`
        );
      } else {
        showToast(
          `Updated ${categorized.category} @ ${block} (${nextCount} reports · ${priority})`,
          'Map glow, KPIs, and hotspot drawer updated live.'
        );
      }
    },
    [reports, activeFilter, triggerHighlight, showToast]
  );

  const handleLoadSamples = useCallback(() => {
    const seeds = createSampleReports();
    const existingKeys = new Set(
      reports.map((r) => r.sampleKey).filter(Boolean)
    );
    const missing = seeds.filter(
      (seed) => seed.sampleKey && !existingKeys.has(seed.sampleKey)
    );

    if (missing.length === 0) {
      showToast(
        `All ${SAMPLE_REPORT_COUNT} sample reports are already loaded`,
        'Use Reset Demo to clear localStorage and replay from scratch.',
        'info'
      );
      return;
    }

    setReports((prev) => [...missing, ...prev]);
    setActiveFilter('All');
    setActiveTab('dashboard');

    showToast(
      `Loaded ${missing.length} illustrative DSATM demo reports`,
      'Covering all 10 DSATM zones and 9 categories (labs, tech, safety, cleanliness, water, Wi-Fi, power, maintenance).'
    );
  }, [reports, showToast]);

  const handleStatusChange = useCallback(
    (hotspotId: string, label: string, status: Status) => {
      setStatuses((prev) => ({ ...prev, [hotspotId]: status }));
      showToast(
        `${label} marked as "${status}"`,
        'KPIs, map pin color, and heatmap glow updated live.',
        'info'
      );
    },
    [showToast]
  );

  const handleDeleteReport = useCallback(
    (reportId: string) => {
      const target = reports.find((r) => r.id === reportId);
      const remaining = reports.filter((r) => r.id !== reportId);

      setReports(remaining);

      if (target) {
        const key = makeHotspotKey(target.block, target.category);
        const stillExists = remaining.some(
          (r) => makeHotspotKey(r.block, r.category) === key
        );
        if (!stillExists) {
          setStatuses((prev) => {
            if (!(key in prev)) return prev;
            const next = { ...prev };
            delete next[key];
            return next;
          });
          if (selectedClusterId === key) setSelectedClusterId(null);
          if (drawerClusterId === key) setDrawerClusterId(null);
        }
      }

      showToast(
        'Report removed',
        'Map pins, donut chart, and KPI counts recalculated.',
        'info'
      );
    },
    [reports, selectedClusterId, drawerClusterId, showToast]
  );

  const handleResetData = useCallback(() => {
    setReports([]);
    setStatuses({});
    setActiveFilter('All');
    setSelectedClusterId(null);
    setDrawerClusterId(null);
    setHighlightedClusterId(null);
    clearEchoData();
    skipNextSaveRef.current = true;
    showToast(
      'Demo data reset cleanly',
      'Browser-local localStorage cleared. Ready for a fresh presentation.',
      'info'
    );
  }, [showToast]);

  const isDatasetEmpty = reports.length === 0;
  const isFilteredEmpty = !isDatasetEmpty && filteredReports.length === 0;

  return (
    <div className="min-h-screen bg-[#070B16] text-slate-100">
      {/* Persistent Desktop Left Sidebar + Mobile Drawer */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        totalReports={reports.length}
        activeHotspotCount={kpis.possibleHotspots}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area offset for left sidebar on desktop */}
      <div className="flex min-h-screen flex-col lg:pl-60">
        <Header
          totalReports={reports.length}
          allSamplesLoaded={allSamplesLoaded}
          aiEnabled={aiEnabled}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onLoadSamples={handleLoadSamples}
          onResetData={handleResetData}
        />

        <main className="w-full flex-1 space-y-5 px-4 py-5 sm:px-6 lg:px-7">
          <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

          {/* DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <>
              {/* Top KPI Summary Row (4 cards + ECHO Insights callout) */}
              <KpiBar
                totalReports={kpis.totalReports}
                activeReports={kpis.activeReports}
                resolvedReports={kpis.resolvedReports}
                possibleHotspots={kpis.possibleHotspots}
                criticalHotspots={kpis.criticalHotspots}
                topHotspot={topHotspot}
                onViewInsight={handleOpenCluster}
              />

              {/* Primary Upper Grid: Isometric SVG Map + Intelligence Rail */}
              <section
                aria-label="Live DSATM campus map and alerts"
                className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:gap-5"
              >
                <div className="min-w-0 xl:col-span-8">
                  <CampusMap
                    clusters={allClusters}
                    heatmapGlow={heatmapGlow}
                    onToggleHeatmapGlow={() => setHeatmapGlow((prev) => !prev)}
                    selectedClusterId={selectedClusterId}
                    onSelectCluster={(cluster) =>
                      setSelectedClusterId(cluster ? cluster.id : null)
                    }
                    onInspectCluster={handleOpenCluster}
                  />
                </div>
                <div className="min-w-0 xl:col-span-4">
                  <IntelligenceRail
                    topHotspot={topHotspot}
                    otherAlerts={otherAlerts}
                    selectedClusterId={selectedClusterId}
                    onViewCluster={handleOpenCluster}
                  />
                </div>
              </section>

              {/* Lower Analytics & Triage Grid: Reports / Form + Issue Categories Donut */}
              <section
                aria-label="Recent reports, submission form, and category breakdown"
                className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:gap-5"
              >
                {/* Left / Main Triage Column */}
                <div className="min-w-0 space-y-4 xl:col-span-8">
                  <FilterBar
                    activeFilter={activeFilter}
                    onFilterChange={setActiveFilter}
                    countsByFilter={countsByFilter}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                  />

                  {isDatasetEmpty && (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/80 bg-slate-900/60 px-6 py-12 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-sky-400">
                        <Inbox className="h-6 w-6" />
                      </div>
                      <h2 className="mt-4 text-base font-semibold text-white">
                        Command Center Ready
                      </h2>
                      <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-400 sm:text-sm">
                        Load {SAMPLE_REPORT_COUNT} illustrative DSATM demo reports to light up the
                        architectural campus map, or submit an issue directly below.
                      </p>
                      <button
                        type="button"
                        onClick={handleLoadSamples}
                        className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.22)] transition hover:bg-sky-400 sm:text-sm"
                      >
                        <Database className="h-4 w-4" />
                        <span>Load {SAMPLE_REPORT_COUNT} Sample Reports</span>
                      </button>
                    </div>
                  )}

                  {isFilteredEmpty && (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/80 bg-slate-900/60 px-6 py-10 text-center">
                      <Filter className="h-6 w-6 text-slate-500" />
                      <h2 className="mt-3 text-sm font-semibold text-white">
                        No {activeFilter} reports yet
                      </h2>
                      <p className="mt-1 max-w-sm text-xs text-slate-400">
                        KPI cards above reflect all {reports.length} campus
                        records.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveFilter('All')}
                        className="mt-4 inline-flex min-h-[34px] items-center rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
                      >
                        Show all categories
                      </button>
                    </div>
                  )}

                  {!isDatasetEmpty && !isFilteredEmpty && viewMode === 'table' && (
                    <RecentReportsTable
                      reports={filteredReports}
                      statuses={statuses}
                      onInspectReportCluster={handleInspectReportCluster}
                      onDeleteReport={handleDeleteReport}
                    />
                  )}

                  {!isDatasetEmpty &&
                    !isFilteredEmpty &&
                    viewMode === 'hotspots' && (
                      <div className="space-y-3">
                        {filteredClusters.map((cluster) => (
                          <HotspotCard
                            key={cluster.id}
                            hotspot={cluster}
                            isHighlighted={highlightedClusterId === cluster.id}
                            onStatusChange={handleStatusChange}
                            onDeleteReport={handleDeleteReport}
                            onOpenDrawer={handleOpenCluster}
                          />
                        ))}
                      </div>
                    )}
                </div>

                {/* Right Column: Category Donut + Quick Inline Report Form */}
                <div className="min-w-0 space-y-4 xl:col-span-4">
                  <CategoryDonutChart
                    reports={reports}
                    activeFilter={activeFilter}
                    onSelectCategory={setActiveFilter}
                  />
                  <ReportForm
                    onSubmitReport={handleSubmitReport}
                    onLoadSamples={handleLoadSamples}
                    allSamplesLoaded={allSamplesLoaded}
                  />
                </div>
              </section>
            </>
          )}

          {/* REPORT AN ISSUE VIEW */}
          {activeTab === 'report' && (
            <div className="py-2">
              <ReportForm
                fullPage
                onSubmitReport={handleSubmitReport}
                onLoadSamples={handleLoadSamples}
                allSamplesLoaded={allSamplesLoaded}
              />
            </div>
          )}

          {/* ABOUT VIEW */}
          {activeTab === 'about' && <AboutView />}
        </main>

        <Footer />
      </div>

      {/* Interactive Hotspot Slide-Over Drawer */}
      <HotspotDrawer
        hotspot={drawerCluster}
        onClose={() => setDrawerClusterId(null)}
        onStatusChange={handleStatusChange}
        onDeleteReport={handleDeleteReport}
      />
    </div>
  );
}
