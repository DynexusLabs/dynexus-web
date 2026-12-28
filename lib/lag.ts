/** Testnet advances roughly 16M versions a day (~185/s); only used to phrase the lag. */
const VERSIONS_PER_SECOND = 185;
/** Below this the indexer counts as live; scheduled runs normally stay within it. */
export const LAG_NOTICE_MINUTES = 15;

/** Estimated minutes the indexer trails the chain, or null when unknown. */
export function indexerLagMinutes(
  ledgerVersion: number | null | undefined,
  processedVersion: number | null | undefined,
): number | null {
  if (ledgerVersion == null || processedVersion == null) return null;
  const behind = Math.max(0, ledgerVersion - processedVersion);
  return Math.round(behind / VERSIONS_PER_SECOND / 60);
}

export type IndexerState =
  | { kind: "live" }
  | { kind: "delayed"; minutes: number }
  | { kind: "down" };

/** `healthFailed` wins: without the server, a cached processed version says nothing. */
export function indexerState(
  healthFailed: boolean,
  processedVersion: number | null | undefined,
  ledgerVersion: number | null | undefined,
): IndexerState {
  if (healthFailed) return { kind: "down" };
  const minutes = indexerLagMinutes(ledgerVersion, processedVersion);
  return minutes != null && minutes >= LAG_NOTICE_MINUTES
    ? { kind: "delayed", minutes }
    : { kind: "live" };
}

export function formatLag(minutes: number): string {
  const unit = (n: number, name: string) => `${n} ${name}${n === 1 ? "" : "s"}`;
  if (minutes < 60) return unit(minutes, "minute");
  if (minutes < 48 * 60) return unit(Math.round(minutes / 60), "hour");
  return unit(Math.round(minutes / (24 * 60)), "day");
}
