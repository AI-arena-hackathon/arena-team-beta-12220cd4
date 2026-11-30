export interface TokenTransfer {
  id: string;
  entityId: string;
  token: string;
  amount: number;
  timestamp: string;
}

export interface DisclosureStats {
  entityId: string;
  periodStart: string;
  periodEnd: string;
  transferCount: number;
  totalVolume: number;
  firstActivity: string | null;
  lastActivity: string | null;
}

export function aggregateTransfers(
  transfers: TokenTransfer[],
  entityId: string,
  periodStart: string,
  periodEnd: string,
): DisclosureStats {
  const inPeriod = transfers.filter(
    (transfer) =>
      transfer.entityId === entityId &&
      transfer.timestamp >= periodStart &&
      transfer.timestamp <= periodEnd,
  );

  const totalVolume = Math.round(
    inPeriod.reduce((sum, transfer) => sum + transfer.amount, 0) * 100,
  ) / 100;
  const timestamps = inPeriod.map((transfer) => transfer.timestamp).sort();

  return {
    entityId,
    periodStart,
    periodEnd,
    transferCount: inPeriod.length,
    totalVolume,
    firstActivity: timestamps.length > 0 ? timestamps[0] : null,
    lastActivity: timestamps.length > 0 ? timestamps[timestamps.length - 1] : null,
  };
}
