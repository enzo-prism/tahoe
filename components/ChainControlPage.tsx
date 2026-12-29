"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Car, Truck, RefreshCw, Map as MapIcon, List, Info } from "lucide-react";
import {
  formatTimestamp,
  getCorridorKeyForRoute,
  ROUTE_FILTERS,
  type RouteFilter
} from "@/lib/chainControls";
import { getPathForState, getRouteFilterFromSegment } from "@/lib/routePaths";
import { routes, routeHeading } from "@/lib/routes";
import type { ChainControlPoint, CorridorKey } from "@/lib/types";
import {
  computeEffectiveCorridors,
  getDisplayPoints,
  getMapPoints,
  getUnmappedAlerts,
  getPointCode,
  isTruckOnly,
  sortPointsForMode,
  type Severity
} from "@/lib/effectiveStatus";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MobileDashboard } from "./mobile/MobileDashboard";
import { useReport } from "./useReport";
import { MapLegend } from "./map/MapLegend";

const ChainControlMap = dynamic(
  () => import("./map/ChainControlMap").then((m) => m.ChainControlMap),
  {
    ssr: false,
    loading: () => <p className="p-6 text-sm">Loading street map…</p>
  }
);
const ReportTable = dynamic(() => import("./ReportTable").then((m) => m.ReportTable));
const CorridorCards = dynamic(() => import("./CorridorCards").then((m) => m.CorridorCards));
const PointDetailsSheet = dynamic(() =>
  import("./map/PointDetailsSheet").then((m) => m.PointDetailsSheet)
);
const UnmappedAlertsPanel = dynamic(() =>
  import("./map/UnmappedAlertsPanel").then((m) => m.UnmappedAlertsPanel)
);

const routeByKey: Record<CorridorKey, RouteFilter> = {
  I80: "I-80",
  US50: "US-50",
  SR88: "SR-88",
  CONNECTORS: "All"
};
const tones = {
  GREEN: "bg-emerald-600",
  YELLOW: "bg-yellow-400",
  ORANGE: "bg-orange-500",
  RED: "bg-red-600",
  UNKNOWN: "bg-slate-400"
};
const empty: ChainControlPoint[] = [];

const desktopMedia =
  "(min-width: 640px) and (min-height: 501px), (min-width: 640px) and (pointer: fine)";

function subscribeViewport(notify: () => void) {
  const desktop = window.matchMedia(desktopMedia);
  desktop.addEventListener("change", notify);
  return () => desktop.removeEventListener("change", notify);
}

function getViewport() {
  return window.matchMedia(desktopMedia).matches ? "desktop" : "mobile";
}

export default function ChainControlPage({ children }: { children: React.ReactNode }) {
  // Keep static navigation available before hydration. Mount only one live map.
  const viewport = React.useSyncExternalStore(subscribeViewport, getViewport, () => null);
  const pathname = usePathname();
  const router = useRouter();
  const mode = pathname.startsWith("/truck") ? "truck" : "car";
  const route = getRouteFilterFromSegment(pathname.split("/").pop() || "") ?? "All";
  const { report, warning, refreshing, refresh } = useReport();
  const [view, setView] = React.useState("map");
  const [trucks, setTrucks] = React.useState(false);
  const [selection, setSelection] = React.useState<string | null>(null);
  const [target, setTarget] = React.useState<string | null>(null);

  // Load map code alongside the feed, without requesting tiles for the wrong bounds.
  React.useEffect(() => {
    void import("./map/ChainControlMap");
  }, []);
  const points = report?.points ?? empty;
  const corridors = React.useMemo(() => computeEffectiveCorridors(points, mode), [points, mode]);
  const severities = React.useMemo(() => {
    const result: Partial<Record<CorridorKey, Severity>> = {};
    for (const c of corridors) {
      if (c.hasReports && !(c.severity === "GREEN" && warning)) result[c.key] = c.severity;
    }
    return result;
  }, [corridors, warning]);
  const markers = React.useMemo(
    () =>
      viewport === "mobile"
        ? empty
        : sortPointsForMode(getMapPoints(points, route, mode, trucks), mode),
    [points, route, mode, trucks, viewport]
  );
  const unmapped = React.useMemo(
    () => (viewport === "mobile" ? empty : getUnmappedAlerts(points, route, mode)),
    [points, route, mode, viewport]
  );
  const routePoints = React.useMemo(
    () => (view === "summary" ? getDisplayPoints(points, route) : empty),
    [points, route, view]
  );
  const connectors = corridors.find((c) => c.key === "CONNECTORS");
  const selected = markers.find((point) => point.index === selection);
  const select = React.useCallback((point: ChainControlPoint) => setSelection(point.index), []);
  const summary = (key?: CorridorKey, index?: string, truckOnly = false) => {
    setSelection(null);
    setTarget(index ?? null);
    setView("summary");
    if (key)
      router.replace(getPathForState(routeByKey[key], truckOnly ? "truck" : mode), {
        scroll: false
      });
  };
  const pending = warning ? "Reports unavailable" : "Checking Caltrans…";

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-amber-50">
      <h1 className="sr-only">{routeHeading(route, mode)}</h1>
      {viewport !== "desktop" && (
        <MobileDashboard
          key={route}
          route={route}
          mode={mode}
          report={report}
          warning={warning}
          refreshing={refreshing}
          refresh={refresh}
          corridors={corridors}
          severities={severities}
        />
      )}
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-8 sm:py-8">
        {viewport !== "mobile" && (
          <div data-nosnippet="" className="desktop-dashboard space-y-5">
            <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-sky-800">
                  Bay Area ↔ Lake Tahoe
                </p>
                <p aria-hidden="true" className="text-2xl font-semibold tracking-tight md:text-4xl">
                  {routeHeading(route, mode)}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {route === "All" ? "I-80 · US-50 · SR-88 · Tahoe connectors" : routes[route].area}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 md:flex-row-reverse md:gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refresh(true)}
                  disabled={refreshing}
                  aria-label="Refresh now"
                >
                  <RefreshCw
                    className={cn("mr-2 h-4 w-4", refreshing && "animate-spin")}
                    aria-hidden
                  />
                  Refresh
                </Button>
                <div className="text-xs text-slate-600 md:text-right">
                  <Popover>
                    <PopoverTrigger className="inline-flex items-center gap-1 font-semibold text-slate-800">
                      Caltrans reports <Info className="h-3.5 w-3.5" aria-label="About this data" />
                    </PopoverTrigger>
                    <PopoverContent className="space-y-2 text-sm">
                      <p>
                        We check Caltrans Districts 3 and 10 every minute while this page is
                        visible. Refresh requests both feeds directly.
                      </p>
                      <p>
                        Check times are Pacific. Status times show when each restriction changed.
                        Dashed lines show approximate corridors. Checkpoints apply to specific
                        locations and directions.
                      </p>
                    </PopoverContent>
                  </Popover>
                  <p>{report ? `Checked ${formatTimestamp(report.updatedAt)} PT` : pending}</p>
                </div>
              </div>
            </header>
            <Tabs
              value={view}
              onValueChange={(value) => {
                setView(value);
                setTarget(null);
                setSelection(null);
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 max-[355px]:[&_svg]:hidden max-[355px]:[&_a]:px-1 max-[355px]:[&_button]:px-1">
                <nav
                  className="flex rounded-lg border bg-white p-1 text-sm font-semibold"
                  aria-label="Vehicle"
                >
                  {(["car", "truck"] as const).map((vehicle) => (
                    <Link
                      key={vehicle}
                      href={getPathForState(route, vehicle)}
                      replace
                      scroll={false}
                      prefetch={false}
                      aria-current={mode === vehicle ? "page" : undefined}
                      className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-slate-600 aria-[current=page]:bg-slate-900 aria-[current=page]:text-white sm:px-4"
                    >
                      {vehicle === "car" ? (
                        <>
                          <Car size={16} aria-hidden />
                          Car/SUV
                        </>
                      ) : (
                        <>
                          <Truck size={16} aria-hidden />
                          Truck
                        </>
                      )}
                    </Link>
                  ))}
                </nav>
                <TabsList className="h-[42px] border bg-white">
                  <TabsTrigger
                    className="gap-1 px-2 [&>svg]:max-[380px]:hidden data-[state=active]:bg-sky-100"
                    value="map"
                  >
                    <MapIcon size={15} aria-hidden />
                    Map
                  </TabsTrigger>
                  <TabsTrigger
                    className="gap-1 px-2 [&>svg]:max-[380px]:hidden data-[state=active]:bg-sky-100"
                    value="summary"
                  >
                    <List size={15} aria-hidden />
                    Summary
                  </TabsTrigger>
                </TabsList>
              </div>
              {warning && (
                <p
                  role="alert"
                  className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
                >
                  {warning}{" "}
                  <a className="underline" href="https://quickmap.dot.ca.gov/">
                    Check QuickMap
                  </a>
                </p>
              )}
              <nav
                className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
                aria-label="Corridor filter"
              >
                {ROUTE_FILTERS.map((filter) => {
                  const corridor = corridors.find((c) => routeByKey[c.key] === filter);
                  const tone = corridor && severities[corridor.key];
                  const label = !report
                    ? pending
                    : filter === "All"
                      ? warning
                        ? "Partial reports"
                        : "With connectors"
                      : tone
                        ? corridor?.label
                        : "Status unknown";
                  return (
                    <Link
                      key={filter}
                      href={getPathForState(filter, mode)}
                      replace
                      scroll={false}
                      prefetch={false}
                      aria-current={route === filter ? "page" : undefined}
                      className="rounded-lg border bg-white px-3 py-2 shadow-sm transition hover:border-sky-600 aria-[current=page]:border-sky-700 aria-[current=page]:bg-sky-50 aria-[current=page]:ring-1 aria-[current=page]:ring-sky-700"
                    >
                      <span className="block font-semibold">
                        {filter === "All" ? "All routes" : filter}
                      </span>
                      <span className="flex min-h-5 items-center gap-1.5 text-xs leading-5 text-slate-700 sm:text-sm">
                        {filter !== "All" && (
                          <span
                            className={cn(
                              "h-2.5 w-2.5 shrink-0 rounded-full",
                              tones[tone ?? "UNKNOWN"]
                            )}
                          />
                        )}
                        {label}
                      </span>
                    </Link>
                  );
                })}
              </nav>

              <TabsContent value="map" className="space-y-3">
                {route === "All" && (
                  <button
                    className={cn(
                      "block min-h-[58px] w-full rounded-lg border px-3 py-2 text-left text-sm sm:min-h-[38px]",
                      severities.CONNECTORS === "RED"
                        ? "border-red-200 bg-red-50 text-red-900"
                        : "bg-white text-slate-700"
                    )}
                    onClick={() => summary()}
                  >
                    <strong>Tahoe connectors</strong> ·{" "}
                    {!report
                      ? pending
                      : (connectors?.reasons[0]?.text ??
                        (severities.CONNECTORS ? "No controls reported." : "Status unknown."))}{" "}
                    <span className="underline">See summary</span>
                  </button>
                )}
                {unmapped.length > 0 && (
                  <UnmappedAlertsPanel
                    alerts={unmapped}
                    onViewPoint={select}
                    onOpenDetails={() => summary()}
                    vehicleMode={mode}
                  />
                )}
                <div className="isolate relative h-[58svh] min-h-[340px] overflow-hidden rounded-xl border bg-slate-100 shadow-sm sm:h-[62vh]">
                  {report ? (
                    <ChainControlMap
                      points={markers}
                      onSelectPoint={select}
                      corridorSeverities={severities}
                      routeFilter={route}
                      vehicleMode={mode}
                    />
                  ) : (
                    <div
                      className="grid h-full place-items-center text-sm text-slate-600"
                      role="status"
                    >
                      {pending}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span>Dashed lines show approximate routes. Select a dot for details.</span>
                  {mode === "car" && (
                    <button
                      className="py-1 font-semibold text-sky-800 underline"
                      aria-pressed={trucks}
                      onClick={() => setTrucks(!trucks)}
                    >
                      {trucks ? "Hide" : "Show"} truck advisories
                    </button>
                  )}
                </div>
                <MapLegend />
                {selection && !selected && (
                  <p role="status">This report is no longer in the current view.</p>
                )}
                {selected && (
                  <PointDetailsSheet
                    point={selected}
                    corridorKey={getCorridorKeyForRoute(selected.route)}
                    open
                    onOpenChange={(open) => {
                      if (!open) setSelection(null);
                    }}
                    onViewCorridor={(key) =>
                      summary(key, undefined, isTruckOnly(getPointCode(selected)))
                    }
                    onJumpToTable={(point) =>
                      summary(
                        getCorridorKeyForRoute(point.route) ?? undefined,
                        point.index,
                        isTruckOnly(getPointCode(point))
                      )
                    }
                    vehicleMode={
                      mode === "car" && isTruckOnly(getPointCode(selected)) ? "truck" : mode
                    }
                  />
                )}
              </TabsContent>
              <TabsContent value="summary" className="space-y-5">
                {!report ? (
                  <p role="status">{pending}</p>
                ) : (
                  <>
                    <CorridorCards
                      corridors={corridors.filter(
                        (c) => route === "All" || routeByKey[c.key] === route
                      )}
                      vehicleMode={mode}
                      incomplete={!!warning}
                    />
                    <ReportTable
                      key={pathname}
                      routePoints={routePoints}
                      vehicleMode={mode}
                      target={target}
                    />
                  </>
                )}
              </TabsContent>
            </Tabs>
          </div>
        )}
        <noscript>
          <style>{".mobile-dashboard, .desktop-dashboard { display: none }"}</style>
          <p className="text-xl font-semibold">{routeHeading(route, mode)}</p>
          Enable JavaScript to view current reports or check{" "}
          <a className="underline" href="https://roads.dot.ca.gov/">
            Caltrans road conditions
          </a>
          .
        </noscript>
        {children}
        <footer className="text-center text-xs text-slate-600">
          <a
            href="https://www.design-prism.com"
            target="_blank"
            rel="noreferrer"
            className="hover:underline"
          >
            engineered by prism in silicon valley
          </a>
        </footer>
      </div>
    </main>
  );
}
