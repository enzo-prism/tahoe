import type { Metadata } from "next";
import type { RouteFilter } from "./chainControls";
import type { VehicleMode } from "./effectiveStatus";
import { getPathForState } from "./routePaths";
import { getSiteUrl } from "./site";
import { routeHeading, routes } from "./routes";

export function routeMetadata(route: RouteFilter, mode: VehicleMode): Metadata {
  const url = new URL(getPathForState(route, mode), getSiteUrl()).href;
  const title =
    route === "All"
      ? `Tahoe ${mode === "truck" ? "Truck " : ""}Chain Control Map | I-80, US-50 & SR-88`
      : `${routeHeading(route, mode)} | Live Tahoe Map`;
  const area = route === "All" ? "I-80, US-50 and SR-88" : routes[route].name;
  const description =
    mode === "truck"
      ? `Check ${area} for truck chain requirements, screening and turnarounds. See Caltrans reports by location and direction on the Tahoe map.`
      : `Check chain controls on ${area} for cars and SUVs. Map Caltrans checkpoints, closures and R-1, R-2 or R-3 restrictions by direction.`;
  const images = [
    {
      url: new URL("/share", getSiteUrl()).href,
      width: 1200,
      height: 630,
      alt: "Tahoe Chain Control Map for I-80, US-50 and SR-88"
    }
  ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: "Tahoe Chain Control",
      locale: "en_US",
      images
    },
    twitter: { card: "summary_large_image", title, description, images }
  };
}
