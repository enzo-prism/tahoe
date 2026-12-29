"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, useRef } from "react";
import {
  ArrowLeft,
  Car,
  ChevronRight,
  Info,
  MountainSnow,
  RefreshCw,
  Search,
  Truck
} from "lucide-react";
import { getCorridorKeyForRoute, hasValidCoords, type RouteFilter } from "@/lib/chainControls";
import {
  computeEffectiveForCorridor,
  getDisplayPoints,
  getPointCode,
  getPointSeverity,
  isTruckOnly,
  sortPointsForMode,
  type EffectiveCorridor,
  type Severity,
  type VehicleMode
} from "@/lib/effectiveStatus";
import { getPathForState } from "@/lib/routePaths";
import type { ChainControlPoint, ChainControlResponse, CorridorKey } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { MobileMap } from "./MobileMap";
import { Detail, Reports, Status } from "./Reports";

const rows = [
  { key: "I80", route: "I-80", place: "Donner Summit" },
  { key: "US50", route: "US-50", place: "Echo Summit" },
  { key: "SR88", route: "SR-88", place: "Carson Pass" },
  { key: "CONNECTORS", route: "Around Tahoe", place: "SR-89, SR-267, SR-28" }
] as const;

const checkTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  hour: "numeric",
  minute: "2-digit"
});
type Panel = "key" | "search" | "connectors" | "group" | "offmap" | "truck" | "details";
type Props = {
  route: RouteFilter;
  mode: VehicleMode;
  report: ChainControlResponse | null;
  warning: string | null;
  refreshing: boolean;
  refresh: (manual?: boolean) => Promise<void>;
  corridors: EffectiveCorridor[];
  severities: Partial<Record<CorridorKey, Severity>>;
};
const titles = {
  key: "Map key",
  search: "Find a checkpoint",
  connectors: "Around Tahoe",
  group: "Nearby reports",
  offmap: "Reports without map pins",
  truck: "Truck advisories",
  details: "Checkpoint"
};

export function MobileDashboard({
  route,
  mode,
  report,
  warning,
  refreshing,
  refresh,
  corridors,
  severities
}: Props) {
  const panelHeading = useRef<HTMLHeadingElement>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [group, setGroup] = useState<string[]>([]);
  const [direction, setDirection] = useState("");
  const [showTrucks, setShowTrucks] = useState(false);
  const current = rows.find((row) => row.route === route);
  const home = route === "All";
  const reports = useMemo(() => getDisplayPoints(report?.points ?? [], route), [report, route]);
  const filtered = useMemo(
    () => reports.filter((p) => !direction || p.direction === direction || !p.direction),
    [reports, direction]
  );
  const sorted = useMemo(
    () =>
      sortPointsForMode(
        filtered.filter((p) => mode === "truck" || !isTruckOnly(getPointCode(p))),
        mode
      ),
    [filtered, mode]
  );
  const focus = useMemo(
    () => (current ? computeEffectiveForCorridor(filtered, current.key, mode) : null),
    [filtered, mode, current]
  );
  const tone =
    focus?.hasReports && !(warning && focus.severity === "GREEN") ? focus.severity : undefined;
  const mapTones = useMemo(
    () => (current ? { ...severities, [current.key]: tone } : severities),
    [current, tone, severities]
  );
  const truckPoints = useMemo(
    () =>
      sortPointsForMode(
        filtered.filter((p) => isTruckOnly(getPointCode(p))),
        "truck"
      ),
    [filtered]
  );
  const markers = useMemo(() => {
    const active = sorted.filter((p) => getPointSeverity(p, mode) !== "GREEN");
    return showTrucks && mode === "car" ? [...active, ...truckPoints] : active;
  }, [sorted, mode, showTrucks, truckPoints]);
  const offmap = markers.filter((p) => !hasValidCoords(p));
  const selected = reports.find((p) => p.index === chosen);
  const select = useCallback((point: ChainControlPoint) => setChosen(point.index), []);
  const openGroup = useCallback((points: ChainControlPoint[]) => {
    if (points.length === 1) {
      setChosen(points[0].index);
      setPanel("details");
    } else {
      setGroup(points.map((p) => p.index));
      setPanel("group");
    }
  }, []);
  const openList = (next: Panel) => {
    setChosen(null);
    setPanel(next);
  };
  const dismiss = () => {
    setPanel(null);
    setChosen(null);
  };
  const navigate = () => window.scrollTo({ top: 0, behavior: "instant" });
  const list =
    panel === "group"
      ? markers.filter((p) => group.includes(p.index))
      : panel === "connectors"
        ? sorted.filter((p) => getCorridorKeyForRoute(p.route) === "CONNECTORS")
        : panel === "truck"
          ? truckPoints
          : panel === "offmap"
            ? offmap
            : sorted;
  const loading = !report && !warning;
  const advisory = selected && isTruckOnly(getPointCode(selected));
  const checked = report && checkTime.format(new Date(report.updatedAt));
  const detailMode = advisory ? "truck" : mode;
  const rowStyle =
    "flex w-full min-h-[66px] items-center gap-2 py-2.5 text-left active:bg-slate-50";
  return (
    <div data-nosnippet="" className="mobile-dashboard bg-white text-[#102b40]">
      <header
        className={cn(
          "flex items-center gap-2.5 bg-[#102f46] px-4 py-3.5 text-white",
          !home && "sticky top-0 z-40"
        )}
      >
        {home ? (
          <MountainSnow
            aria-hidden
            className="mr-1 shrink-0 text-sky-200"
            size={31}
            strokeWidth={1.8}
          />
        ) : (
          <Link
            href={getPathForState("All", mode)}
            prefetch={false}
            scroll={false}
            onNavigate={navigate}
            aria-label="All routes"
            className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10"
          >
            <ArrowLeft size={23} />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[21px] font-semibold leading-6 tracking-tight max-[360px]:text-lg">
            {home ? "Tahoe chain controls" : route + " · " + current?.place}
          </p>
          <p
            role="status"
            className="mt-1 flex items-center gap-1.5 text-[13px] leading-4 text-slate-200"
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                warning ? "bg-amber-300" : checked ? "bg-emerald-300" : "bg-slate-300"
              )}
            />
            {refreshing
              ? "Checking Caltrans…"
              : checked
                ? (warning ? "Last check · " : "Caltrans · ") + checked + " PT"
                : loading
                  ? "Checking Caltrans…"
                  : "Reports unavailable"}
          </p>
        </div>
        <button
          aria-label="Refresh now"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 active:bg-white/20"
          disabled={refreshing}
          onClick={() => refresh(true)}
        >
          <RefreshCw className={refreshing ? "motion-safe:animate-spin" : ""} size={19} />
        </button>
      </header>
      {warning && (
        <p role="alert" className="bg-amber-50 px-4 py-3 text-sm text-amber-950">
          {warning}{" "}
          <a className="underline" href="https://quickmap.dot.ca.gov/">
            Check QuickMap
          </a>
        </p>
      )}
      <MobileMap
        ready={!!report}
        warning={warning}
        direction={direction}
        openKey={() => openList("key")}
        routeFilter={route}
        vehicleMode={mode}
        points={markers}
        corridorSeverities={mapTones}
        fitKey={route + direction + mode}
        onSelectPoint={select}
        onSelectGroup={openGroup}
      />
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between gap-2 pb-1 pt-3">
          <h2 className="text-xl font-semibold tracking-tight">{home ? "Routes" : "Conditions"}</h2>
          <nav
            aria-label="Vehicle"
            className="flex rounded-xl bg-slate-100 p-1 text-sm font-semibold"
          >
            {(["car", "truck"] as const).map((vehicle) => (
              <Link
                key={vehicle}
                href={getPathForState(route, vehicle)}
                prefetch={false}
                scroll={false}
                replace
                aria-current={mode === vehicle ? "page" : undefined}
                className="flex h-11 items-center gap-1.5 rounded-lg px-3 text-slate-600 aria-[current=page]:bg-[#10344d] aria-[current=page]:text-white max-[355px]:px-2"
              >
                {vehicle === "car" ? (
                  <>
                    <Car size={18} aria-hidden />
                    Car/SUV
                  </>
                ) : (
                  <>
                    <Truck size={18} aria-hidden />
                    Truck
                  </>
                )}
              </Link>
            ))}
          </nav>
        </div>
        {home ? (
          <nav className="divide-y divide-slate-100" aria-label="Corridor filter">
            {rows.map((row) => {
              const corridor = corridors.find((c) => c.key === row.key);
              const status = severities[row.key];
              const code = corridor?.reasons[0]?.code;
              const content = (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] font-semibold leading-5 tracking-tight">
                      {row.route}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-5 text-slate-600">
                      {row.place}
                    </span>
                  </span>
                  <Status tone={status} code={code} loading={loading} />
                  <ChevronRight className="shrink-0 text-slate-500" size={18} aria-hidden />
                </>
              );
              return row.key === "CONNECTORS" ? (
                <button key={row.key} className={rowStyle} onClick={() => openList("connectors")}>
                  {content}
                </button>
              ) : (
                <Link
                  key={row.key}
                  className={rowStyle}
                  href={getPathForState(row.route, mode)}
                  prefetch={false}
                  scroll={false}
                  onNavigate={navigate}
                >
                  {content}
                </Link>
              );
            })}
          </nav>
        ) : (
          <>
            <div
              className="my-3 grid grid-cols-3 gap-1 rounded-xl border border-slate-200 p-1"
              role="group"
              aria-label="Travel direction"
            >
              {["", "East", "West"].map((value) => (
                <button
                  key={value}
                  aria-pressed={direction === value}
                  onClick={() => setDirection(value)}
                  className="min-h-11 rounded-lg text-sm font-semibold text-slate-600 aria-pressed:bg-sky-100 aria-pressed:text-sky-950"
                >
                  {value ? value + "bound" : "Both ways"}
                </button>
              ))}
            </div>
            <div role="status" className="mb-4 rounded-xl bg-slate-50 p-3.5">
              <Status tone={tone} code={focus?.reasons[0]?.code} loading={loading} />
              {tone && sorted[0] ? (
                <p className="mt-2 text-sm leading-5 text-slate-700">
                  {tone === "GREEN" ? (
                    "Check signs for local changes."
                  ) : focus?.reasons[0]?.code === "R-2" && mode === "car" ? (
                    <>
                      <strong>R-2</strong> · Only AWD or 4WD vehicles with snow-tread tires on all
                      four wheels are exempt. You must still carry chains.
                    </>
                  ) : (
                    focus?.reasons[0]?.text
                  )}
                </p>
              ) : null}
            </div>
          </>
        )}
        {offmap.length > 0 && (
          <button
            className="mb-2 min-h-11 w-full rounded-xl bg-amber-50 p-2 text-sm font-semibold text-amber-950"
            onClick={() => openList("offmap")}
          >
            {offmap.length} {offmap.length === 1 ? "report" : "reports"} without map pins · View
          </button>
        )}
        {home ? (
          <button
            onClick={() => openList("search")}
            className="mt-2 flex min-h-12 w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[15px] font-medium text-slate-700"
          >
            <Search size={18} /> Find a checkpoint
          </button>
        ) : (
          report && (
            <section>
              <h2 className="mb-2 text-lg font-semibold">Checkpoints</h2>
              <Reports
                key={direction}
                points={sorted}
                mode={mode}
                uncertain={!!warning}
                onSelect={(point) => {
                  select(point);
                  setPanel("details");
                }}
              />
            </section>
          )
        )}
        <div className="mt-2 flex flex-wrap justify-between gap-x-3 text-sm font-semibold text-sky-900">
          <button className="flex min-h-11 items-center gap-1.5" onClick={() => openList("key")}>
            <Info size={16} /> Map &amp; chain codes
          </button>
          {mode === "car" && truckPoints.length > 0 && (
            <button
              className="flex min-h-11 items-center gap-1.5"
              onClick={() => openList("truck")}
            >
              <Truck size={17} /> Truck advisories
            </button>
          )}
        </div>
      </div>
      <Sheet
        open={!!panel}
        onOpenChange={(open) => {
          if (!open) dismiss();
        }}
      >
        <SheetContent
          side="bottom"
          className={cn(
            "flex max-h-[90dvh] flex-col gap-0 rounded-t-3xl bg-white p-0 text-[#102b40] motion-reduce:animate-none data-[state=open]:duration-200 data-[state=closed]:duration-150",
            (panel === "search" ||
              (panel && panel !== "key" && panel !== "details" && list.length > 8)) &&
              "h-[88dvh]"
          )}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            if (panel !== "search") panelHeading.current?.focus({ preventScroll: true });
          }}
        >
          <div className="flex min-h-[64px] shrink-0 items-center gap-2 border-b border-slate-100 py-3 pl-5 pr-14">
            {chosen && panel !== "details" && (
              <button
                className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-slate-100"
                aria-label="Back to reports"
                onClick={() => {
                  setChosen(null);
                  panelHeading.current?.focus({ preventScroll: true });
                }}
              >
                <ArrowLeft size={19} />
              </button>
            )}
            <SheetTitle
              ref={panelHeading}
              tabIndex={-1}
              className="break-words text-xl tracking-tight outline-none"
            >
              {chosen
                ? selected?.locationName || "Checkpoint"
                : panel === "group"
                  ? list.length + " nearby reports"
                  : titles[panel ?? "details"]}
            </SheetTitle>
            <SheetDescription className="sr-only">
              Caltrans reports for {route === "All" ? "Lake Tahoe" : route}
            </SheetDescription>
          </div>
          {warning && (
            <p className="mx-5 mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">{warning}</p>
          )}
          {chosen && (
            <div className="overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {selected ? (
                <Detail point={selected} mode={detailMode} uncertain={!!warning} />
              ) : (
                <p>This report is no longer available.</p>
              )}
            </div>
          )}
          {panel && panel !== "details" && (
            <div
              hidden={!!chosen}
              className="overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
            >
              {panel === "key" ? (
                <MapKey />
              ) : (
                <>
                  {panel === "truck" && (
                    <label className="mb-3 flex min-h-11 items-center gap-2 rounded-lg bg-slate-50 px-3 text-sm font-semibold">
                      <input
                        type="checkbox"
                        className="h-5 w-5"
                        checked={showTrucks}
                        onChange={(e) => setShowTrucks(e.target.checked)}
                      />
                      Show truck reports on the car map
                    </label>
                  )}
                  {loading ? (
                    <p>Checking Caltrans…</p>
                  ) : (
                    <Reports
                      points={list}
                      uncertain={!!warning}
                      mode={
                        panel === "truck" || panel === "group" || panel === "offmap"
                          ? "truck"
                          : mode
                      }
                      search={panel === "search" || list.length > 8}
                      initiallyFocus={panel === "search"}
                      onSelect={(point) => {
                        select(point);
                        panelHeading.current?.focus({ preventScroll: true });
                      }}
                    />
                  )}
                </>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function MapKey() {
  return (
    <div className="space-y-4 text-sm leading-relaxed">
      <p>
        Numbers count nearby reports. Tap a marker to see each location and direction. The color
        reflects the most restrictive report in the group. Dashed lines show approximate routes.
      </p>
      {(
        [
          ["GREEN", "R-0", "No chain controls reported. These checkpoints appear in the list."],
          ["YELLOW", "R-1", "Some vehicles need chains. MIN indicates a truck chain requirement."],
          ["ORANGE", "R-2", "Most vehicles need chains. MAX indicates a truck chain requirement."],
          [
            "RED",
            "RC",
            "Check for closures, holds, truck turnarounds or other major restrictions. R-3 means chains or traction devices for all vehicles."
          ]
        ] as const
      ).map(([tone, code, meaning]) => (
        <div className="flex items-start gap-3" key={code}>
          <Status tone={tone} code={code} short />
          <p className="flex-1">{meaning}</p>
        </div>
      ))}
      <p>Gray dots are optional truck advisories. Gray lines indicate incomplete data.</p>
      <p>
        Caltrans Districts 3 and 10 are checked every minute while the page is visible. Times are
        Pacific. Follow signs and checkpoint instructions.
      </p>
      <Link
        prefetch={false}
        href="/chain-requirements"
        className="block py-2 font-semibold text-sky-900 underline"
      >
        Compare R-1, R-2 and R-3 rules
      </Link>
      <a
        href="https://dot.ca.gov/travel/winter-driving-tips/chain-controls"
        className="block py-2 font-semibold text-sky-900 underline"
      >
        Read Caltrans chain requirements
      </a>
    </div>
  );
}
