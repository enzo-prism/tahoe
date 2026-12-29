import type { RouteFilter } from "./chainControls";
import type { VehicleMode } from "./effectiveStatus";

export const routes = {
  All: {
    name: "Lake Tahoe",
    area: "Bay Area to Lake Tahoe",
    guide:
      "Compare I-80 over Donner Summit, US-50 over Echo Summit and SR-88 over Carson Pass. The all-routes map also covers SR-89, SR-267 and SR-28. A restriction on one connector may not affect your chosen crossing."
  },
  "I-80": {
    name: "I-80 Donner Pass",
    area: "Auburn · Donner Summit · Truckee",
    guide:
      "I-80 crosses Donner Summit between the Sierra foothills and Truckee. Check the direction of travel at each checkpoint. For North Lake Tahoe, also check SR-267 toward Kings Beach or SR-89 toward Tahoe City on the all-routes map."
  },
  "US-50": {
    name: "US-50 Echo Summit",
    area: "Placerville · Echo Summit · South Lake Tahoe",
    guide:
      "Highway 50 climbs from Placerville through Pollock Pines and over Echo Summit to South Lake Tahoe. Look for separate reports on the approach to the summit and the descent into the Tahoe basin. Check SR-89 separately if continuing around the lake."
  },
  "SR-88": {
    name: "SR-88 Carson Pass",
    area: "Jackson · Kirkwood · Carson Pass",
    guide:
      "Highway 88 runs east from Jackson past Kirkwood and over Carson Pass. For South Lake Tahoe via Luther Pass, check the SR-89 reports on the all-routes map as well. That connection can have different controls from Carson Pass."
  }
};

export function routeHeading(route: RouteFilter, mode: VehicleMode) {
  return `${routes[route].name} ${mode === "truck" ? "truck " : ""}chain controls`;
}
