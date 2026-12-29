import { test } from "node:test";
import assert from "node:assert/strict";
import { GET } from "../app/llms.txt/route";
import robots from "../app/robots";
import sitemap from "../app/sitemap";
import { answers, roadReport } from "../lib/guides";
import { absoluteUrl, guideMetadata, routeMetadata, routePages } from "../lib/seo";

test("all map and guide canonicals agree with discovery files and social previews", async () => {
  const pages = [
    ...routePages.map(({ route, mode }) => routeMetadata(route, mode)),
    guideMetadata("requirements"),
    guideMetadata("about")
  ];
  const urls = sitemap().map(({ url }) => url);
  assert.equal(new Set(urls).size, 10);
  assert.deepEqual(
    pages.map((p) => p.alternates?.canonical),
    urls
  );
  assert.deepEqual(
    pages.map((p) => p.openGraph?.url),
    urls
  );
  assert.equal(new Set(pages.map((p) => p.title)).size, urls.length);
  assert.equal(new Set(pages.map((p) => p.description)).size, urls.length);
  assert.equal(robots().sitemap, absoluteUrl("/sitemap.xml"));
  const index = await GET().text();
  const links = Array.from(index.matchAll(/\]\(([^)]+)\)/g), (m) => m[1]);
  assert.deepEqual(links.filter((url) => url.startsWith(absoluteUrl("/"))).sort(), urls.sort());
  assert.doesNotMatch(index, /\/api\//);
});

test("each vehicle and road has a distinct answer and the matching Caltrans lookup", () => {
  const entries = routePages.map(({ mode, route }) => answers[mode][route]);
  assert.equal(new Set(entries.map((a) => a.question)).size, 8);
  assert.equal(new Set(entries.map((a) => a.answer)).size, 8);
  for (const { route } of routePages) {
    const url = new URL(roadReport(route));
    assert.equal(url.hostname, "roads.dot.ca.gov");
    assert.equal(
      url.searchParams.get("roadnumber"),
      route === "All" ? null : route.replace(/\D/g, "")
    );
  }
});
