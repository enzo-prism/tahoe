import type { Metadata } from "next";
import { ROUTE_FILTERS, type RouteFilter } from "./chainControls";
import type { VehicleMode } from "./effectiveStatus";
import { getPathForState } from "./routePaths";
import { getSiteUrl } from "./site";
import { routes } from "./routes";
import { answers, guides, type Guide } from "./guides";

export const siteName = "Tahoe Chain Control";
export const absoluteUrl = (path: string) => new URL(path, getSiteUrl()).href;
export const routePages = (["car", "truck"] as const).flatMap((mode) =>
  ROUTE_FILTERS.map((route) => ({
    mode,
    route,
    path: getPathForState(route, mode),
    description: answers[mode][route].description
  }))
);

export function routeMetadata(route: RouteFilter, mode: VehicleMode): Metadata {
  const truck = mode === "truck" ? "Truck " : "";
  const title =
    route === "All"
      ? `Lake Tahoe ${truck}Chain Control Map | I-80, US-50 & SR-88`
      : `${routes[route].name} ${truck}Chain Controls | Tahoe Map`;
  return pageMetadata(getPathForState(route, mode), title, answers[mode][route].description);
}

export function guideMetadata(guide: Guide): Metadata {
  const { path, title, description } = guides[guide];
  return pageMetadata(path, title, description);
}

function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = absoluteUrl(path);
  const images = [
    {
      url: absoluteUrl("/share"),
      width: 1200,
      height: 630,
      alt: "Tahoe Chain Control Map for I-80, US-50 and SR-88"
    }
  ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description, siteName, locale: "en_US", images },
    twitter: { card: "summary_large_image", title, description, images }
  };
}
