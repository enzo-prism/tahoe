"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import type { ChainControlPoint, CorridorKey } from "@/lib/types";
import { hasValidCoords, type RouteFilter } from "@/lib/chainControls";
import {
  getPointCode,
  getPointSeverity,
  isTruckOnly,
  type Severity,
  type VehicleMode
} from "@/lib/effectiveStatus";
import corridors from "@/data/corridors.json";

const colors = {
  GREEN: "#059669",
  YELLOW: "#facc15",
  ORANGE: "#f97316",
  RED: "#dc2626",
  TRUCK: "#64748b",
  UNKNOWN: "#94a3b8"
};

interface MapProps {
  points: ChainControlPoint[];
  onSelectPoint: (point: ChainControlPoint) => void;
  routeFilter: RouteFilter;
  vehicleMode: VehicleMode;
  corridorSeverities: Partial<Record<CorridorKey, Severity>>;
}

export function ChainControlMap({
  points,
  onSelectPoint,
  routeFilter,
  vehicleMode,
  corridorSeverities
}: MapProps) {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const fitted = useRef<string | null>(null);
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    const element = host.current!;
    const instance = L.map(element, {
      scrollWheelZoom: true,
      zoomControl: false,
      minZoom: 5,
      maxZoom: 18
    });
    map.current = instance;
    L.control.zoom({ position: "topright" }).addTo(instance);
    instance.attributionControl.setPrefix(false);
    // Allow page scrolling until the visitor deliberately engages the map.
    instance.scrollWheelZoom.disable();
    instance.on("focus click", () => instance.scrollWheelZoom.enable());
    instance.on("blur mouseout", () => instance.scrollWheelZoom.disable());
    const key = process.env.NEXT_PUBLIC_MAPTILER_KEY?.trim();
    if (key) {
      L.tileLayer(
        `https://api.maptiler.com/maps/streets-v2/256/{z}/{x}/{y}.png?key=${encodeURIComponent(key)}`,
        {
          attribution:
            '<a href="https://www.maptiler.com/copyright/">© MapTiler</a> <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>',
          maxZoom: 18,
          keepBuffer: 1
        }
      )
        .on("tileerror", () => setTileError(true))
        .addTo(instance);
    }
    const observer = new ResizeObserver(() => instance.invalidateSize());
    observer.observe(element);
    return () => {
      observer.disconnect();
      instance.remove();
      fitted.current = null;
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = map.current!;
    const overlay = L.layerGroup().addTo(instance);
    const bounds = L.latLngBounds([]);
    for (const feature of corridors.features) {
      const { name, key } = feature.properties;
      if (routeFilter !== "All" && routeFilter !== name) continue;
      const coords = feature.geometry.coordinates.map(([lng, lat]) => L.latLng(lat, lng));
      const severity = corridorSeverities[key as CorridorKey];
      L.polyline(coords, {
        color: colors[severity ?? "UNKNOWN"],
        weight: 3,
        dashArray: "6 6",
        opacity: 0.75,
        interactive: false
      }).addTo(overlay);
      if (!points.length) coords.forEach((coord) => bounds.extend(coord));
    }

    const located = points.filter(hasValidCoords);
    located.forEach((point) => bounds.extend([point.latitude, point.longitude]));
    // Fit before mounting paths so Leaflet creates their interactive SVG elements immediately.
    if (fitted.current !== routeFilter) {
      const target = bounds.isValid() ? bounds : L.latLngBounds([37.7, -122.3], [39.5, -119.7]);
      instance.fitBounds(target, { padding: [24, 36], maxZoom: 11, animate: false });
      fitted.current = routeFilter;
    }
    // Mount high-priority alerts last so they remain clickable above advisories.
    for (const point of located.reverse()) {
      const code = getPointCode(point);
      const tone =
        vehicleMode === "car" && isTruckOnly(code) ? "TRUCK" : getPointSeverity(point, vehicleMode);
      const position = L.latLng(point.latitude, point.longitude);

      const marker = L.circleMarker(position, {
        radius: 7,
        weight: 1.5,
        color: "#172554",
        fillColor: colors[tone],
        fillOpacity: 0.95
      })
        .addTo(overlay)
        .on("click", () => onSelectPoint(point));
      const icon = marker.getElement();
      if (icon) {
        icon.setAttribute("role", "button");
        icon.setAttribute("tabindex", "0");
        icon.setAttribute(
          "aria-label",
          `${point.route} ${point.direction} at ${point.locationName}, ${code}`
        );
        icon.addEventListener("keydown", (event) => {
          if (event instanceof KeyboardEvent && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onSelectPoint(point);
          }
        });
      }
    }
    return () => {
      overlay.remove();
    };
  }, [points, routeFilter, vehicleMode, corridorSeverities, onSelectPoint]);

  return (
    <>
      <div ref={host} className="h-full w-full" role="region" aria-label="Chain control map" />
      {(!process.env.NEXT_PUBLIC_MAPTILER_KEY || tileError) && (
        <p className="absolute bottom-6 left-2 z-[1000] max-w-[85%] rounded bg-white p-2 text-xs">
          Street tiles unavailable. See Summary for checkpoint locations.
        </p>
      )}
    </>
  );
}
