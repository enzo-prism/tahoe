# Architecture

## Request path

Next.js statically renders the eight dashboard URLs, metadata, route guides and navigation. A shared layout keeps the client dashboard mounted while changing corridors and vehicle modes. The URL determines both filters. An early script starts the report request and hands the in-flight response to the client. This avoids duplicate WebKit fetches observed with a link preload. The hook falls back to a normal fetch when the initial request was skipped or has expired. The first HTML contains no driving verdict.

The Node route handler reads both Caltrans districts concurrently with independent eight-second timeouts. It normalizes records and returns a shared snapshot. The dashboard requests the Tahoe scope, including connectors. The full API also contains unrelated district highways. Automatic requests use a 45-second CDN cache with upstream caching disabled. Manual refresh adds `fresh=1`. Manual, incomplete and failed responses use `no-store`.

## Time and coverage

- `updatedAt` records the API check in UTC. The interface shows Pacific time.
- `recordTimestamp` indicates when Caltrans generated each district record. A missing district timestamp or a newest record older than 15 minutes triggers a warning. This threshold is an application heuristic.
- `statusTimestamp` indicates the last change to the restriction. A long-running closure may have a much older status time.
- An absent or unusable district appears in `missingDistricts`. Two failed districts return HTTP 502. A failed poll keeps the previous snapshot with a warning. Partial results show only the available points.
- Loading, empty corridors, incomplete results and stale records cannot produce a green corridor verdict. A green result describes reported chain controls only.

## Rendering and search

`lib/effectiveStatus.ts` handles passenger and truck rules, deduplication and sorting. Truck mode adds truck screening, MIN, MAX and TTSD. Optional gray truck markers on the car map do not change car severity. Severe reports without valid coordinates remain available in the unmapped panel and Summary.

Leaflet loads only on the client. The initial bounds use reported alerts, falling back to schematic corridor geometry. Refresh preserves pan and zoom in interactive maps. On desktop, Summary and detail code load on demand. The report table starts with 24 entries and searches the entire filtered set.

The phone view reuses the shared report, route URL and severity rules. The compact map fits again on resize and refresh. At each zoom, nearby reports share a 44-pixel target anchored at the highest-priority point. The selected direction filters both the route list and map. Unknown directions remain visible. When a new report arrives, open details resolve against current point IDs.

`lib/routes.ts`, `lib/routePaths.ts` and `lib/seo.ts` supply route content, URL mapping and metadata. The sitemap uses those same paths. It omits synthetic update dates. Each guide includes direct links, WebPage structured data and official references. The shared social image at `/share` contains no traffic status that could expire in a social cache.
