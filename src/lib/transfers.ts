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

export interface TransferValidation {
  ok: boolean;
  errors: string[];
}

export const EMPTY_DISCLOSURE_STATS: DisclosureStats = {
  entityId: '',
  periodStart: '',
  periodEnd: '',
  transferCount: 0,
  totalVolume: 0,
  firstActivity: null,
  lastActivity: null,
};

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?Z?)?$/;

export function validateTransfer(transfer: TokenTransfer): TransferValidation {
  const errors: string[] = [];

  const entityId = typeof transfer.entityId === 'string' ? transfer.entityId.trim() : '';
  if (!entityId) {
    errors.push('entityId is required');
  }

  const token = typeof transfer.token === 'string' ? transfer.token.trim() : '';
  if (!token) {
    errors.push('token is required');
  }

  const amount = transfer.amount;
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    errors.push('amount must be a positive number');
  }

  const timestamp = typeof transfer.timestamp === 'string' ? transfer.timestamp.trim() : '';
  if (!timestamp) {
    errors.push('timestamp is required');
  } else if (!ISO_DATE_PATTERN.test(timestamp) || Number.isNaN(Date.parse(timestamp))) {
    errors.push('timestamp must be a valid ISO date');
  }

  return { ok: errors.length === 0, errors };
}

function parseDate(dateString: string): Date {
  const parsed = Date.parse(dateString);
  if (Number.isNaN(parsed)) {
    throw new Error(`Invalid date string: ${dateString}`);
  }
  return new Date(parsed);
}

export function aggregateTransfers(
  transfers: TokenTransfer[],
  entityId: string,
  periodStart: string,
  periodEnd: string,
): DisclosureStats {
  const periodStartDate = parseDate(periodStart);
  const periodEndDate = parseDate(periodEnd);

  const inPeriod = transfers.filter((transfer) => {
    if (transfer.entityId !== entityId) {
      return false;
    }
    const transferDate = parseDate(transfer.timestamp);
    return transferDate >= periodStartDate && transferDate <= periodEndDate;
  });

  if (inPeriod.length === 0) {
    return { ...EMPTY_DISCLOSURE_STATS, entityId, periodStart, periodEnd };
  }

  const totalVolume = Math.round(
    inPeriod.reduce((sum, transfer) => sum + transfer.amount, 0) * 100,
  ) / 100;

  const sortedTransfers = [...inPeriod].sort(
    (a, b) => parseDate(a.timestamp).getTime() - parseDate(b.timestamp).getTime(),
  );

  return {
    entityId,
    periodStart,
    periodEnd,
    transferCount: inPeriod.length,
    totalVolume,
    firstActivity: sortedTransfers[0].timestamp,
    lastActivity: sortedTransfers[sortedTransfers.length - 1].timestamp,
  };
}
