import type { MetadataRoute } from "next";
import { ROUTE_FILTERS } from "@/lib/chainControls";
import { getPathForState } from "@/lib/routePaths";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return (["car", "truck"] as const).flatMap((mode) =>
    ROUTE_FILTERS.map((route) => ({
      url: new URL(getPathForState(route, mode), getSiteUrl()).href
    }))
  );
}
