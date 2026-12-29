import { getPointCode, getPointSeverity, isTruckOnly, type VehicleMode } from "./effectiveStatus";
import type { ChainControlPoint } from "./types";

export const statusNames: Record<string, string> = {
  "R-0": "No controls reported",
  "R-1": "Chains for some",
  "R-2": "Chains required",
  "R-3": "Chains for all",
  RC: "Road closure",
  HT: "Traffic hold",
  ESC: "CHP escort",
  VM: "Metered traffic",
  TH: "Truck hold",
  TTA: "Truck turnaround",
  TTS: "Truck turnaround",
  TS: "Truck screening",
  TTSD: "Truck turnaround",
  MIN: "Truck chains",
  MAX: "Truck chains",
  TRUCK: "Truck advisory",
  UNKNOWN: "Check report"
};

export function matchingReports(points: ChainControlPoint[], query: string) {
  const words = query.trim().toLowerCase().replaceAll("-", "").split(/\s+/);
  if (!words[0]) return points;
  return points.filter((point) => {
    const haystack = [
      point.route,
      point.locationName,
      point.nearbyPlace,
      point.county,
      point.status,
      point.direction,
      point.direction && point.direction + "bound"
    ]
      .join(" ")
      .toLowerCase()
      .replaceAll("-", "");
    return words.every((word) => haystack.includes(word));
  });
}

// Anchor each group on its highest priority report. Only group on-screen
// neighbours, so opposite directions at the same location are both reachable.
export function groupMarkers(
  points: ChainControlPoint[],
  mode: VehicleMode,
  project: (point: ChainControlPoint) => { x: number; y: number }
) {
  const groups: { x: number; y: number; points: ChainControlPoint[] }[] = [];
  for (const point of points) {
    const { x, y } = project(point);
    const nearby = groups.find((group) => Math.abs(group.x - x) < 44 && Math.abs(group.y - y) < 44);
    if (nearby) nearby.points.push(point);
    else groups.push({ x, y, points: [point] });
  }
  return groups.map((group) => {
    const first = group.points[0];
    const tone =
      mode === "car" && isTruckOnly(getPointCode(first)) ? "TRUCK" : getPointSeverity(first, mode);
    return { points: group.points, tone };
  });
}
