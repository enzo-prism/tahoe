import type { RouteFilter } from "./chainControls";
import type { VehicleMode } from "./effectiveStatus";

export const routes = {
  All: {
    name: "Lake Tahoe",
    area: "Bay Area to Lake Tahoe"
  },
  "I-80": {
    name: "I-80 Donner Pass",
    area: "Auburn · Donner Summit · Truckee"
  },
  "US-50": {
    name: "US-50 Echo Summit",
    area: "Placerville · Echo Summit · South Lake Tahoe"
  },
  "SR-88": {
    name: "SR-88 Carson Pass",
    area: "Jackson · Kirkwood · Carson Pass"
  }
};

export function routeHeading(route: RouteFilter, mode: VehicleMode) {
  return `${routes[route].name} ${mode === "truck" ? "truck " : ""}chain controls`;
}
