import { NextResponse } from "next/server";

import { filterPointsForRoute, normalizeFeed } from "@/lib/chainControls";
import type { ChainControlResponse } from "@/lib/types";

const districts = ["3", "10"];

async function readDistrict(district: string) {
  const response = await fetch(
    `https://cwwp2.dot.ca.gov/data/d${district}/cc/ccStatusD${district.padStart(2, "0")}.json`,
    { cache: "no-store", signal: AbortSignal.timeout(8000) }
  );
  if (!response.ok) throw new Error("Caltrans unavailable");

  const points = normalizeFeed(await response.json());
  if (!points.length) throw new Error("Empty district feed");
  return points;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const results = await Promise.allSettled(districts.map(readDistrict));
  const missingDistricts = districts.filter((_, i) => results[i].status === "rejected");
  const points = results.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
  const payload: ChainControlResponse = {
    updatedAt: new Date().toISOString(),
    missingDistricts,
    // Preserve the full public API for existing consumers.
    points: searchParams.get("scope") === "tahoe" ? filterPointsForRoute(points, "All") : points
  };

  // One shared cache, with no stale upstream layer and no caching of failures.
  const bypass = searchParams.get("fresh") === "1" || missingDistricts.length > 0;
  return NextResponse.json(payload, {
    status: points.length ? 200 : 502,
    headers: { "Cache-Control": bypass ? "no-store" : "public, max-age=0, s-maxage=45" }
  });
}
