import { describe, it, expect } from 'vitest';
import { aggregateTransfers, validateTransfer } from '../src/lib/transfers';
import type { DisclosureStats, TokenTransfer, TransferValidation } from '../src/lib/transfers';

const TRANSFERS: TokenTransfer[] = [
  { id: 't1', entityId: 'ENT-001', token: 'USDY', amount: 10, timestamp: '2026-02-01T00:00:00Z' },
  { id: 't2', entityId: 'ENT-001', token: 'USDY', amount: 5.5, timestamp: '2026-03-15T00:00:00Z' },
  { id: 't3', entityId: 'ENT-002', token: 'USDY', amount: 99, timestamp: '2026-03-01T00:00:00Z' },
];

const TRANSFERS_WITH_VARIOUS_FORMATS: TokenTransfer[] = [
  { id: 't1', entityId: 'ENT-001', token: 'USDY', amount: 10, timestamp: '2026-02-01T00:00:00Z' },
  { id: 't2', entityId: 'ENT-001', token: 'USDY', amount: 5.5, timestamp: '2026-03-15T12:30:45.123Z' },
  { id: 't3', entityId: 'ENT-001', token: 'USDY', amount: 7, timestamp: '2026-04-01T00:00:00+00:00' },
  { id: 't4', entityId: 'ENT-001', token: 'USDY', amount: 3, timestamp: '2026-05-15T00:00:00-05:00' },
  { id: 't5', entityId: 'ENT-002', token: 'USDY', amount: 99, timestamp: '2026-03-01T00:00:00Z' },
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

  it('returns the full zeroed stats shape when the period has no activity', () => {
    const stats = aggregateTransfers(TRANSFERS, 'ENT-009', '2026-01-01', '2026-06-30');

    expect(stats).toEqual({
      entityId: 'ENT-009',
      periodStart: '2026-01-01',
      periodEnd: '2026-06-30',
      transferCount: 0,
      totalVolume: 0,
      firstActivity: null,
      lastActivity: null,
    });
  });
});

describe('aggregateTransfers with various ISO date formats', () => {
  it('handles timestamps with milliseconds and different timezone offsets', () => {
    const stats = aggregateTransfers(
      TRANSFERS_WITH_VARIOUS_FORMATS,
      'ENT-001',
      '2026-01-01T00:00:00Z',
      '2026-06-30T23:59:59Z',
    );

    expect(stats.transferCount).toBe(4);
    expect(stats.totalVolume).toBe(25.5);
    expect(stats.firstActivity).toBe('2026-02-01T00:00:00Z');
    expect(stats.lastActivity).toBe('2026-05-15T00:00:00-05:00');
  });

  it('correctly filters by period boundaries with timezone-aware parsing', () => {
    const stats = aggregateTransfers(
      TRANSFERS_WITH_VARIOUS_FORMATS,
      'ENT-001',
      '2026-03-01T00:00:00Z',
      '2026-04-30T23:59:59Z',
    );

    expect(stats.transferCount).toBe(2);
    expect(stats.totalVolume).toBe(12.5);
    expect(stats.firstActivity).toBe('2026-03-15T12:30:45.123Z');
    expect(stats.lastActivity).toBe('2026-04-01T00:00:00+00:00');
  });

  it('handles period boundaries at exact timestamp matches', () => {
    const stats = aggregateTransfers(
      TRANSFERS_WITH_VARIOUS_FORMATS,
      'ENT-001',
      '2026-03-15T12:30:45.123Z',
      '2026-03-15T12:30:45.123Z',
    );

    expect(stats.transferCount).toBe(1);
    expect(stats.totalVolume).toBe(5.5);
    expect(stats.firstActivity).toBe('2026-03-15T12:30:45.123Z');
    expect(stats.lastActivity).toBe('2026-03-15T12:30:45.123Z');
  });

  it('handles date-only period boundaries (no time component)', () => {
    const stats = aggregateTransfers(
      TRANSFERS_WITH_VARIOUS_FORMATS,
      'ENT-001',
      '2026-03-15',
      '2026-04-01',
    );

    expect(stats.transferCount).toBe(2);
    expect(stats.totalVolume).toBe(12.5);
  });
});

describe('validateTransfer', () => {
  it('accepts a well-formed token transfer', () => {
    const result: TransferValidation = validateTransfer({
      id: 't1',
      entityId: 'ENT-001',
      token: 'USDY',
      amount: 10,
      timestamp: '2026-02-01T00:00:00Z',
    });

    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('flags a missing entity identifier', () => {
    const result = validateTransfer({
      id: 't1',
      entityId: '',
      token: 'USDY',
      amount: 10,
      timestamp: '2026-02-01T00:00:00Z',
    });

    expect(result.ok).toBe(false);
    expect(result.errors).toContain('entityId is required');
  });

  it('flags a missing token symbol', () => {
    const result = validateTransfer({
      id: 't1',
      entityId: 'ENT-001',
      token: '',
      amount: 10,
      timestamp: '2026-02-01T00:00:00Z',
    });

    expect(result.ok).toBe(false);
    expect(result.errors).toContain('token is required');
  });

  it('flags a missing or non-positive amount', () => {
    const missing = validateTransfer({
      id: 't1',
      entityId: 'ENT-001',
      token: 'USDY',
      amount: 0,
      timestamp: '2026-02-01T00:00:00Z',
    });
    const negative = validateTransfer({
      id: 't1',
      entityId: 'ENT-001',
      token: 'USDY',
      amount: -5,
      timestamp: '2026-02-01T00:00:00Z',
    });

    expect(missing.ok).toBe(false);
    expect(missing.errors).toContain('amount must be a positive number');
    expect(negative.ok).toBe(false);
    expect(negative.errors).toContain('amount must be a positive number');
  });

  it('flags a missing or unparseable timestamp', () => {
    const missing = validateTransfer({
      id: 't1',
      entityId: 'ENT-001',
      token: 'USDY',
      amount: 10,
      timestamp: '',
    });
    const invalid = validateTransfer({
      id: 't1',
      entityId: 'ENT-001',
      token: 'USDY',
      amount: 10,
      timestamp: 'not-a-timestamp',
    });

    expect(missing.ok).toBe(false);
    expect(missing.errors).toContain('timestamp is required');
    expect(invalid.ok).toBe(false);
    expect(invalid.errors).toContain('timestamp must be a valid ISO date');
  });
});
