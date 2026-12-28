"use client";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { useIndexerStatus } from "@/hooks/useDynexus";
import { formatLag } from "@/lib/lag";

/** History and totals come from the indexer; say so when it is unreachable or behind. */
export default function IndexerStatus() {
  const status = useIndexerStatus();

  if (status.kind === "delayed")
    return (
      <div role="status" className="border-b border-line bg-surface">
        <p className="mx-auto max-w-6xl px-4 py-1.5 text-xs text-subtle sm:px-6">
          History and totals are about {formatLag(status.minutes)} behind the chain. Balances,
          reserves and your own transactions are live.
        </p>
      </div>
    );

  if (status.kind !== "down") return null;
  return (
    <div role="status" className="border-b border-warn/30 bg-warn/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 text-sm text-warn sm:px-6">
        <ExclamationTriangleIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="flex-1">
          Our history server is down. Price charts, recent swaps and 24h stats are unavailable.
          Balances, reserves and transactions still work.
        </p>
        <button
          type="button"
          onClick={status.retry}
          disabled={status.retrying}
          className="rounded-lg border border-warn/40 bg-warn/15 px-3 py-1 text-xs font-semibold transition-colors hover:bg-warn/25 disabled:opacity-60"
        >
          {status.retrying ? "Checking…" : "Check again"}
        </button>
      </div>
    </div>
  );
}
