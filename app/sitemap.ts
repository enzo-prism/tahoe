import type { MetadataRoute } from "next";
import { guides } from "@/lib/guides";
import { absoluteUrl, routePages } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...routePages, ...Object.values(guides)].map(({ path }) => ({ url: absoluteUrl(path) }));
}
