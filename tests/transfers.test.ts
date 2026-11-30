import { describe, it, expect } from 'vitest';
import { aggregateTransfers } from '../src/lib/transfers';
import type { DisclosureStats, TokenTransfer } from '../src/lib/transfers';

const TRANSFERS: TokenTransfer[] = [
  { id: 't1', entityId: 'ENT-001', token: 'USDY', amount: 10, timestamp: '2026-02-01T00:00:00Z' },
  { id: 't2', entityId: 'ENT-001', token: 'USDY', amount: 5.5, timestamp: '2026-03-15T00:00:00Z' },
  { id: 't3', entityId: 'ENT-002', token: 'USDY', amount: 99, timestamp: '2026-03-01T00:00:00Z' },
];

describe('aggregateTransfers', () => {
  it('aggregates in-period transfers into disclosure stats', () => {
    const stats: DisclosureStats = aggregateTransfers(
      TRANSFERS,
      'ENT-001',
      '2026-01-01',
      '2026-06-30',
    );

    expect(stats.transferCount).toBe(2);
    expect(stats.totalVolume).toBe(15.5);
    expect(stats.firstActivity).toBe('2026-02-01T00:00:00Z');
    expect(stats.lastActivity).toBe('2026-03-15T00:00:00Z');
  });

  it('ignores transfers outside the period', () => {
    const stats = aggregateTransfers(TRANSFERS, 'ENT-001', '2026-04-01', '2026-06-30');

    expect(stats.transferCount).toBe(0);
    expect(stats.totalVolume).toBe(0);
  });

  it('returns zeroed stats when the entity has no transfers', () => {
    const stats = aggregateTransfers([], 'ENT-009', '2026-01-01', '2026-06-30');

    expect(stats.transferCount).toBe(0);
    expect(stats.totalVolume).toBe(0);
    expect(stats.firstActivity).toBeNull();
    expect(stats.lastActivity).toBeNull();
  });
});
