# Development and release

Use Node.js 24 with npm and the committed lockfile. See the [README](../README.md) for setup. Only public configuration belongs in variables prefixed with `NEXT_PUBLIC_`. Keep local environment files and Vercel credentials out of Git.

- `NEXT_PUBLIC_MAPTILER_KEY` loads the Streets v2 raster tiles. If the map shows a fallback, check tile responses and allowed origins.
- `NEXT_PUBLIC_SITE_URL` sets the canonical origin. Production uses `https://chain-map.live`.

## Verification

```sh
npm ci
npm run lint
npm test
npm run typecheck
npm run build
npm start
```

Tests mock district responses. The production build prerenders the pages without calling Caltrans. For a browser check, block analytics collection in the test browser so the run does not create visits.

1. On mobile and desktop, confirm one scoped report request on entry. Switch highway and vehicle. Check the URL, heading, filters and markers with no new report request.
2. On a phone, open a group, search for a checkpoint, open details and go back. Confirm the query survives. Switch directions, rotate the phone and try Full map. On desktop open a marker by pointer and keyboard. Follow Jump to table, search and switch back to the map. Check new tiles and attribution. Use Refresh and confirm an uncached request with `fresh=1`.
3. Simulate a missing district, both feeds offline and recovery. Check that unknown conditions never show a clear route.
4. Read all sitemap URLs without JavaScript. Confirm one unique heading, title, description and self-canonical per page, valid JSON-LD, all route links and a working social image. An invalid highway should return 404.
5. For performance comparisons, use fresh browser contexts and the same viewport, network and CPU settings. Track time until the report appears separately from largest contentful paint. Inspect the first data request and the total script transfer including map code.

## Production

Vercel project `tahoe` is connected to `enzo-prism/tahoe` on `main`. After pushing, check that the deployment assigned to chain-map.live is Ready and matches the commit SHA. Repeat the browser and crawl checks on the custom domain. Verify that a second normal API request can hit the edge cache and a manual request bypasses it. If the release fails, use the last verified deployment for rollback and reconcile the branch before releasing again.
