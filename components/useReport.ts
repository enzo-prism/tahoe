"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { coverageWarning, REPORT_URL } from "@/lib/report";
import type { ChainControlResponse } from "@/lib/types";

const INTERVAL = 60_000;

declare global {
  interface Window {
    tahoeFirstReport?: {
      started: number;
      controller: AbortController;
      response: Promise<Response | null>;
    };
  }
}

export function useReport() {
  const [report, setReport] = useState<ChainControlResponse | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const checked = useRef(0);
  const latest = useRef<ChainControlResponse | null>(null);

  const refresh = useCallback(async (manual = false) => {
    if (pending.current) return;
    const first = window.tahoeFirstReport;
    delete window.tahoeFirstReport;
    const reuse = first && !manual && Date.now() - first.started < INTERVAL;
    if (first && !reuse) first.controller.abort();
    const controller = reuse ? first.controller : new AbortController();
    pending.current = controller;
    setRefreshing(true);
    const timeout = setTimeout(() => controller.abort(), 14_000);
    try {
      const response = reuse
        ? await first.response
        : await fetch(manual ? REPORT_URL + "&fresh=1" : REPORT_URL, {
            signal: controller.signal
          });
      if (!response?.ok) throw new Error("Feed unavailable");
      const data: ChainControlResponse = await response.json();
      if (!data.points.length) throw new Error("No points");
      if (pending.current !== controller) return;
      // Keep the report and its coverage warning in sync after a manual refresh.
      const current = latest.current;
      const next = current && data.updatedAt < current.updatedAt ? current : data;
      const warning = coverageWarning(next, Date.now());
      latest.current = next;
      setReport(next);
      setWarning(warning);
      checked.current = Date.now();
    } catch {
      if (pending.current === controller) {
        setWarning("Caltrans could not be reached. Any reports shown are from an earlier check.");
      }
    } finally {
      clearTimeout(timeout);
      if (pending.current === controller) {
        setRefreshing(false);
        pending.current = null;
      }
    }
  }, []);

  useEffect(() => {
    const check = () => {
      if (!document.hidden && Date.now() - checked.current >= INTERVAL - 1000) {
        if (checked.current) setWarning("Checking for updated reports…");
        void refresh();
      }
    };
    const interval = setInterval(() => {
      if (!document.hidden) void refresh();
    }, INTERVAL);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check);
    window.addEventListener("online", check);
    check();
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
      window.removeEventListener("online", check);
      pending.current?.abort();
      pending.current = null;
    };
  }, [refresh]);

  return { report, warning, refreshing, refresh };
}
