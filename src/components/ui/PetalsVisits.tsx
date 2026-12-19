"use client";

import { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";

export function PetalsVisits({ compact = false }: { compact?: boolean }) {
  const [visits, setVisits] = useState<number | null>(null);
  const [stale, setStale] = useState(false);

  useEffect(() => {
    let active = true;
    let pending = false;
    const controller = new AbortController();

    async function refresh() {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const response = await fetch("/api/petals-visits", {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
        });
        const count = response.ok ? (await response.json()).visits : null;
        if (!active) return;
        if (Number.isSafeInteger(count) && count >= 0) {
          setVisits(count);
          setStale(false);
        } else {
          setStale(true);
        }
      } catch {
        if (active) setStale(true);
      } finally {
        pending = false;
      }
    }

    refresh();
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  if (visits === null && stale) return null;

  return (
    <span
      className={compact
        ? "inline-flex items-center gap-2 text-sm text-ink"
        : "inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-rule bg-surface px-3 py-2 text-ink"}
    >
      <TrendingUp className="h-4 w-4 shrink-0" aria-hidden />
      <strong className={compact ? "tabular-nums" : "heading text-xl tabular-nums"}>
        {visits === null ? "…" : visits.toLocaleString("en-US")}
      </strong>
      <span className="text-[13px] text-ink-2">
        Roblox visits{stale && " (last known)"}
      </span>
    </span>
  );
}
