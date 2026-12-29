import { getLatestTimestamp, parseTimestamp } from "./chainControls";
import type { ChainControlResponse } from "./types";

export const REPORT_URL = "/api/chain-controls?scope=tahoe";

export function coverageWarning(report: ChainControlResponse, now: number) {
  if (report.missingDistricts?.length) {
    return `Missing Caltrans district ${report.missingDistricts.join(" and ")}. Some restrictions may be missing.`;
  }
  for (const district of ["3", "10"]) {
    const records = report.points.filter((p) => p.district === district);
    const time = parseTimestamp(getLatestTimestamp(records, "recordTimestamp"));
    if (!time || now - time > 15 * 60_000) {
      return `District ${district} records may be out of date. Check Caltrans for current conditions.`;
    }
  }
  return null;
}
