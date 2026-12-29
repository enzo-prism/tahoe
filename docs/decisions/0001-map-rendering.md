# Load a Leaflet map alongside the Caltrans report

Accepted on 2026-12-29.

The original mobile page downloaded MapLibre in the initial bundle, then requested an uncached feed during hydration. Every checkpoint mounted a React marker. A static page could display a green verdict before either district answered.

Preload a scoped feed from the static page. Load Leaflet separately and fit the map to the first available report. Use MapTiler Streets v2 raster tiles and SVG circles with keyboard labels. Keep the report and map in a shared layout so corridor navigation can reuse both.

This keeps the interactive map as the default and removes the WebGL requirement. Raster tiles can look softer on high-density screens and affect transfer size, provider usage and largest contentful paint. Measure tile traffic alongside script size and time to the first report. Retain attribution and test the no-tiles path.
