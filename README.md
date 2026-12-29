# Tahoe Chain Control

[Chain Map](https://chain-map.live/) shows Caltrans chain controls for I-80, US-50, SR-88 and Tahoe connectors. Choose Car/SUV or Truck, select a highway, then open a map dot for the direction, status code and original Caltrans notes. On phones, the map and route list share one screen. Pick a highway, then choose Eastbound, Westbound or Both ways. Find a checkpoint searches all routes from the home screen. On desktop, Summary lists reports by severity and supports location, route and county searches.

A number on the phone map counts nearby reports across locations and directions. Its color reflects the most serious report in that group. Tap to inspect each one. The preview allows page scrolling. Open Full map to pan, pinch to zoom or recenter.

A color describes the most serious reported restriction for that corridor and vehicle. A red warning can mean a closure, a hold, an escort or another major restriction. Read the checkpoint notes. Dashed lines indicate approximate corridors. Always check [Caltrans QuickMap](https://quickmap.dot.ca.gov/) and follow posted instructions.

## Driver guides

- [California chain requirements](https://chain-map.live/chain-requirements) compares R-1 through R-3, AWD and 4WD, towing and truck restrictions.
- [How the map works](https://chain-map.live/about) explains coverage, update times and missing reports.

Both guides and the route questions below each map work without JavaScript. Live reports require JavaScript. For an individual highway, the route guide also links directly to its Caltrans road report.

## Run locally

Use Node.js 24 and npm. Copy `.env.example` to `.env.local` and configure the public MapTiler key to see street tiles. The dashboard, schematic lines and report list still work without it.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For the production build, run `npm run build` and then `npm start`.

## Data

- [Caltrans District 3](https://cwwp2.dot.ca.gov/data/d3/cc/ccStatusD03.json)
- [Caltrans District 10](https://cwwp2.dot.ca.gov/data/d10/cc/ccStatusD10.json)

The dashboard preloads `/api/chain-controls?scope=tahoe`. A complete response can be shared for 45 seconds. Visible tabs check every minute. Refresh requests uncached reports. The unfiltered `/api/chain-controls` endpoint remains available.

## Project guides

- [Product and coverage](docs/overview.md)
- [Architecture and failure behavior](docs/architecture.md)
- [Development, verification and release](docs/development.md)
- [Map rendering decision](docs/decisions/0001-map-rendering.md)
- [Measurement backlog](docs/roadmap.md)
