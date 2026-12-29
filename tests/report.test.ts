import { groupMarkers, matchingReports } from "../lib/mobileReports";
import { test } from "node:test";
import assert from "node:assert/strict";
import { GET } from "../app/api/chain-controls/route";
import { normalizeFeed, parseTimestamp } from "../lib/chainControls";
import {
  computeEffectiveForCorridor,
  getMapPoints,
  getUnmappedAlerts
} from "../lib/effectiveStatus";
import { coverageWarning } from "../lib/report";
import type { CaltransFeed } from "../lib/types";

function feed(district: string, route: string, status: string): CaltransFeed {
  return {
    data: [
      {
        cc: {
          index: district + route + status,
          location: { district, route },
          recordTimestamp: { recordDate: "2026-12-29", recordTime: "09:00:00" },
          statusData: { status }
        }
      }
    ]
  };
}

const car = normalizeFeed(feed("3", "I-80", "R-2"));
const truck = normalizeFeed(feed("3", "I-80", "TTSD"));
const road = normalizeFeed(feed("10", "SR-88", "R-0"));

test("turnarounds for doubles do not close I-80 to passenger vehicles", () => {
  const all = [...truck, ...car];
  assert.equal(computeEffectiveForCorridor(all, "I80", "car").severity, "ORANGE");
  assert.equal(computeEffectiveForCorridor(all, "I80", "truck").severity, "RED");
  assert.deepEqual(getMapPoints(all, "I-80", "car", false), car);
  assert.equal(getMapPoints(all, "I-80", "car", true).length, 2);
  assert.deepEqual(getUnmappedAlerts(all, "I-80", "car"), car);
});

test("missing reports and truck-only coverage cannot establish a clear car route", () => {
  assert.equal(computeEffectiveForCorridor([], "I80", "car").hasReports, false);
  assert.equal(computeEffectiveForCorridor(truck, "I80", "car").hasReports, false);
  assert.equal(computeEffectiveForCorridor(road, "SR88", "car").hasReports, true);
});

test("detect missing and delayed district records even if the server just fetched them", () => {
  const report = {
    updatedAt: "2026-12-29T17:01:00Z",
    points: [...car, ...road],
    missingDistricts: []
  };
  const now = Date.parse(report.updatedAt);
  assert.equal(coverageWarning(report, now), null);
  assert.match(coverageWarning({ ...report, missingDistricts: ["3"] }, now)!, /district 3/);
  assert.match(coverageWarning({ ...report, points: car }, now)!, /District 10/);
  assert.match(coverageWarning(report, now + 16 * 60_000)!, /out of date/);
  assert.equal(parseTimestamp("2026-03-08 05:30:00"), Date.parse("2026-03-08T12:30:00Z"));
  assert.equal(parseTimestamp("2026-11-01 05:30:00"), Date.parse("2026-11-01T13:30:00Z"));
  assert.deepEqual(normalizeFeed({}), []);
});

test("cache complete snapshots only, preserve full API, bypass on manual refresh", async (t) => {
  let unavailable: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string) => {
    const district = url.includes("/d3/") ? "3" : "10";
    if (unavailable.includes(district)) return Response.json({ data: [] });
    return Response.json({
      data: [
        ...feed(district, district === "3" ? "US-50" : "SR-88", "R-1").data!,
        ...feed(district, "SR-4", "R-2").data!
      ]
    });
  });
  const query = (suffix: string) =>
    GET(new Request("https://example.test/api/chain-controls" + suffix));
  const full = await query("");
  assert.equal((await full.json()).points.length, 4);
  assert.match(full.headers.get("cache-control")!, /s-maxage=45/);
  const scoped = await query("?scope=tahoe");
  assert.equal((await scoped.json()).points.length, 2);
  assert.equal((await query("?scope=tahoe&fresh=1")).headers.get("cache-control"), "no-store");
  unavailable = ["10"];
  const partial = await query("");
  assert.equal(partial.status, 200);
  assert.deepEqual((await partial.json()).missingDistricts, ["10"]);
  assert.equal(partial.headers.get("cache-control"), "no-store");
  unavailable.push("3");
  const failed = await query("");
  assert.equal(failed.status, 502);
  assert.equal(failed.headers.get("cache-control"), "no-store");
});

test("Caltrans trailer holds and turnarounds apply only to trucks, metering applies to both modes", () => {
  for (const code of ["TH", "TTA", "TTS", "TTSD"]) {
    const reports = normalizeFeed(feed("3", "I-80", code));
    assert.equal(computeEffectiveForCorridor(reports, "I80", "car").hasReports, false);
    const result = computeEffectiveForCorridor(reports, "I80", "truck");
    assert.equal(result.severity, "RED");
    assert.equal(result.reasons[0].code, code);
    assert.match(result.reasons[0].text, code === "TH" ? /held/ : /turned back/);
  }
  for (const mode of ["car", "truck"] as const) {
    const reports = normalizeFeed(feed("3", "I-80", "VM"));
    assert.match(computeEffectiveForCorridor(reports, "I80", mode).reasons[0].text, /metered/);
  }
});

test("coincident mobile markers keep both directions and the highest priority status", () => {
  const points = [...truck, ...car, ...road];
  const groups = groupMarkers(points, "truck", (p) => ({
    x: p.route === "SR-88" ? 55 : 10,
    y: 10
  }));
  assert.equal(groups.length, 2);
  assert.equal(groups[0].tone, "RED");
  assert.deepEqual(groups[0].points, [...truck, ...car]);
  assert.deepEqual(
    groups.flatMap((g) => g.points),
    points
  );
  const advisory = groupMarkers(truck, "car", () => ({ x: 1, y: 2 }));
  assert.equal(advisory[0].tone, "TRUCK");
});

test("checkpoint search matches direction, route and location together", () => {
  const a = { ...car[0], locationName: "Donner Lake", direction: "East" };
  const b = { ...a, direction: "West" };
  assert.deepEqual(matchingReports([a, b], "I80 eastbound Donner"), [a]);
  assert.deepEqual(matchingReports([a, b], "west R2"), [b]);
  assert.deepEqual(matchingReports([a, b], "Nevada City"), []);
});
