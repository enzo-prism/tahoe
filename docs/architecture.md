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

`lib/effectiveStatus.ts` handles passenger and truck rules, deduplication and sorting. Truck mode adds screening (TS), MIN and MAX configurations, truck-trailer holds (TH) and turnarounds (TTA, TTS and TTSD). VM indicates metered traffic in both modes. See the [Caltrans status chart](https://cwwp2.dot.ca.gov/documentation/cc/cc-chart.html). Optional gray truck markers on the car map do not change car severity. Severe reports without valid coordinates remain available in the unmapped panel and Summary.

Leaflet loads only on the client. The initial bounds use reported alerts, falling back to schematic corridor geometry. Refresh preserves pan and zoom in interactive maps. On desktop, Summary and detail code load on demand. The report table starts with 24 entries and searches the entire filtered set.

The phone view reuses the shared report, route URL and severity rules. The compact map fits again on resize and refresh. At each zoom, nearby reports share a 44-pixel target anchored at the highest-priority point. The selected direction filters both the route list and map. Unknown directions remain visible. When a new report arrives, open details resolve against current point IDs.

## Search and answer engines

The eight maps and two reference guides are the ten canonical pages. `lib/routes.ts` supplies the dashboard labels. `lib/guides.ts` holds the server-rendered questions, route descriptions and Caltrans sources. The two guides sit outside the dashboard layout so reading them starts no district requests. Each map links to the official road lookup for its highway and offers a phone fallback.

`lib/seo.ts` builds metadata and the shared map directory from the route and vehicle combinations. The sitemap and the optional Markdown directory at `/llms.txt` use those same paths and the guide registry. Robots rules allow public pages and exclude the API. `PageContext` renders a WebPage or AboutPage with a stable WebSite identifier, linked sources and breadcrumbs matching the visible trail on secondary pages.

Keep live orders, timestamps and summaries out of static titles, descriptions, JSON-LD, social images and guide copy. The dashboard uses `data-nosnippet` to discourage reuse of transient text by supporting crawlers. The no-script view hides pending controls and keeps directions, rules and official links accessible. A saved snippet cannot confirm current travel conditions.
