"use client";

import { useState, type ComponentProps } from "react";
import dynamic from "next/dynamic";
import { Expand, Layers, LocateFixed } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import type { ChainControlMap as MapComponent } from "../map/ChainControlMap";

const Map = dynamic(() => import("../map/ChainControlMap").then((m) => m.ChainControlMap), {
  ssr: false
});

type Props = ComponentProps<typeof MapComponent> & {
  ready: boolean;
  warning: string | null;
  direction: string;
  openKey: () => void;
};

export function MobileMap({ ready, warning, direction, openKey, ...props }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [reset, setReset] = useState(0);
  return (
    <div className="mobile-map">
      <div className="preview relative isolate h-[clamp(210px,32svh,330px)] overflow-hidden bg-slate-100">
        {ready ? (
          <Map {...props} compact />
        ) : (
          <p role="status" className="grid h-full place-items-center text-sm text-slate-600">
            {warning ? "Map unavailable" : "Checking Caltrans…"}
          </p>
        )}
        <button
          aria-label="Map key"
          className="absolute right-3 top-3 z-[1001] grid h-11 w-11 place-items-center rounded-full bg-white shadow-md"
          onClick={openKey}
        >
          <Layers size={20} />
        </button>
        <button
          disabled={!ready}
          onClick={() => setExpanded(true)}
          className="absolute left-3 top-3 z-[1001] flex h-11 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-semibold shadow-md disabled:text-slate-500"
        >
          <Expand size={17} aria-hidden />
          Full map
        </button>
      </div>
      <Sheet open={expanded} onOpenChange={setExpanded}>
        <SheetContent side="bottom" className="mobile-map flex h-[100dvh] flex-col gap-0 p-0">
          <div className="px-4 py-3 pr-14">
            <SheetTitle>
              {props.routeFilter === "All" ? "All routes" : props.routeFilter} ·{" "}
              {props.vehicleMode === "car" ? "Car/SUV" : "Truck"}
            </SheetTitle>
            <SheetDescription>
              {direction && direction + "bound · "}Tap a marker for reports. Pinch to zoom.
            </SheetDescription>
            {warning && (
              <p role="alert" className="mt-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-950">
                {warning}
              </p>
            )}
          </div>
          <div className="relative isolate flex-1">
            <Map {...props} fitKey={props.fitKey + "-" + reset} />
            <button
              onClick={() => setReset((n) => n + 1)}
              aria-label="Recenter map"
              className="absolute right-3 top-3 z-[1001] grid h-11 w-11 place-items-center rounded-full bg-white shadow"
            >
              <LocateFixed size={21} />
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
