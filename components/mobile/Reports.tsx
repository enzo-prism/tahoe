"use client";

import { useState } from "react";
import { ChevronRight, Search, X } from "lucide-react";
import { formatTimestamp, hasValidCoords } from "@/lib/chainControls";
import {
  getPointCode,
  getPointSeverity,
  getPointStatusLabel,
  type VehicleMode,
  type Severity
} from "@/lib/effectiveStatus";
import type { ChainControlPoint } from "@/lib/types";
import { matchingReports, statusNames } from "@/lib/mobileReports";
import { cn } from "@/lib/utils";

const tones = {
  GREEN: "bg-emerald-50 text-emerald-800",
  ORANGE: "bg-orange-100 text-orange-950",
  RED: "bg-rose-100 text-rose-900",
  YELLOW: "bg-yellow-100 text-yellow-950",
  UNKNOWN: "bg-slate-100 text-slate-700"
};

export function Status({
  tone,
  code,
  loading = false,
  short = false
}: {
  tone?: Severity;
  code?: string;
  loading?: boolean;
  short?: boolean;
}) {
  const label = !tone
    ? loading
      ? "Checking…"
      : "Status unknown"
    : short && code && code !== "UNKNOWN"
      ? code === "RC"
        ? "Closed"
        : code
      : statusNames[code ?? "R-0"];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold leading-5",
        tones[tone ?? "UNKNOWN"]
      )}
    >
      {tone && (
        <span
          aria-hidden
          className={cn("h-2 w-2 shrink-0 rounded-full", {
            "bg-orange-600": tone === "ORANGE",
            "bg-rose-700": tone === "RED",
            "bg-yellow-500": tone === "YELLOW",
            "bg-emerald-600": tone === "GREEN"
          })}
        />
      )}
      {label}
    </span>
  );
}

function direction(point: ChainControlPoint) {
  return /^(East|West|North|South)$/i.test(point.direction)
    ? point.direction + "bound"
    : point.direction;
}

type ListProps = {
  points: ChainControlPoint[];
  mode: VehicleMode;
  onSelect: (point: ChainControlPoint) => void;
  search?: boolean;
  initiallyFocus?: boolean;
  uncertain: boolean;
};

export function Reports({
  points,
  mode,
  onSelect,
  search = true,
  initiallyFocus,
  uncertain
}: ListProps) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(16);
  const results = matchingReports(points, query);
  return (
    <div>
      {search && (
        <div className="mb-2 flex items-center rounded-xl border border-slate-200 bg-slate-50 pl-3 text-slate-600 focus-within:ring-2 focus-within:ring-sky-700">
          <Search size={19} aria-hidden />
          <input
            aria-label="Find a checkpoint"
            autoFocus={initiallyFocus}
            placeholder="Search by place or highway"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(16);
            }}
            className="h-12 min-w-0 flex-1 bg-transparent px-2 text-base text-slate-950 outline-none placeholder:text-slate-500"
          />
          {query && (
            <button
              type="button"
              className="grid h-11 w-11 place-items-center"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <X size={18} />
            </button>
          )}
        </div>
      )}
      {!results.length && (
        <p role="status" className="py-4 text-sm text-slate-600">
          {query
            ? "No matches. Try a different place or route."
            : "No reports available for this selection."}
        </p>
      )}
      <ul className="divide-y divide-slate-100">
        {results.slice(0, limit).map((point) => {
          const tone = getPointSeverity(point, mode);
          return (
            <li key={point.index}>
              <button
                onClick={() => onSelect(point)}
                className="flex min-h-16 w-full items-center gap-2 py-3 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-base font-semibold leading-5">
                    {point.locationName || point.nearbyPlace || point.route}
                  </span>
                  <span className="mt-0.5 block text-[13px] text-slate-600">
                    {point.route} · {direction(point)}
                    {!hasValidCoords(point) && " · Off map"}
                  </span>
                </span>
                <Status
                  short
                  tone={uncertain && tone === "GREEN" ? undefined : tone}
                  code={getPointCode(point)}
                />
                <ChevronRight size={17} className="shrink-0 text-slate-500" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
      {results.length > limit && (
        <button
          onClick={() => setLimit(limit + 20)}
          className="min-h-12 w-full rounded-xl bg-slate-100 px-4 font-semibold text-sky-900"
        >
          Show more ({results.length - limit} remaining)
        </button>
      )}
    </div>
  );
}

export function Detail({
  point,
  mode,
  uncertain
}: {
  point: ChainControlPoint;
  mode: VehicleMode;
  uncertain: boolean;
}) {
  const tone = getPointSeverity(point, mode);
  const unknown = uncertain && tone === "GREEN";
  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-slate-600">
        {point.route} · {direction(point)}
        {point.nearbyPlace &&
          point.nearbyPlace !== point.locationName &&
          " · Near " + point.nearbyPlace}
      </p>
      <div className="space-y-2 rounded-xl bg-slate-50 p-4">
        <Status tone={unknown ? undefined : tone} code={getPointCode(point)} />
        <p className="font-semibold">
          {point.status} · {unknown ? "Last reported status" : getPointStatusLabel(point)}
        </p>
        <p className="text-[15px] leading-relaxed text-slate-700">{point.statusDescription}</p>
      </div>
      <dl className="space-y-2 text-sm">
        {[
          ["County", point.county],
          [
            "Elevation",
            point.elevation !== null ? point.elevation.toLocaleString("en-US") + " ft" : null
          ],
          [
            "Status changed",
            point.statusTimestamp && formatTimestamp(point.statusTimestamp) + " PT"
          ],
          [
            "Caltrans record",
            point.recordTimestamp && formatTimestamp(point.recordTimestamp) + " PT"
          ]
        ].map(
          ([key, value]) =>
            value && (
              <div className="flex flex-wrap justify-between gap-1" key={key}>
                <dt className="text-slate-600">{key}</dt>
                <dd>{value}</dd>
              </div>
            )
        )}
      </dl>
    </div>
  );
}
