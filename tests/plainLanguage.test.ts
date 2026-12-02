import { describe, it, expect } from 'vitest';
import {
  DISCLOSURE_PLAIN_LANGUAGE_TEMPLATE,
  generatePlainLanguageDisclosure,
  validateDisclosure,
} from '../src/lib/disclosure';
import type { DisclosureTemplate, DisclosureEntity } from '../src/lib/disclosure';

const ENTITY: DisclosureEntity = {
  entityId: 'ENT-001',
  token: 'USDY',
  network: 'Ethereum',
  periodStart: '2026-01-01',
  periodEnd: '2026-06-30',
};

describe('generatePlainLanguageDisclosure', () => {
  it('renders a plain-language summary for the entity', () => {
    const result = generatePlainLanguageDisclosure(ENTITY, []);

    expect(result.text).toContain('ASIC');
    expect(result.text).not.toContain('{{');
  });

  it('resolves computed transfer statistics into the plain-language text', () => {
    const result = generatePlainLanguageDisclosure(ENTITY, [
      { id: 't1', entityId: 'ENT-001', token: 'USDY', amount: 4, timestamp: '2026-02-01T00:00:00Z' },
      { id: 't2', entityId: 'ENT-001', token: 'USDY', amount: 11.5, timestamp: '2026-03-15T00:00:00Z' },
    ]);

    expect(result.stats.transferCount).toBe(2);
    expect(result.stats.totalVolume).toBe(15.5);
    expect(result.text).toContain('2 transactions totalling 15.5');
  });

  it('passes the shared validation gate for the shipped plain-language template', () => {
    const result = generatePlainLanguageDisclosure(ENTITY, []);

    expect(result.validation.ok).toBe(true);
    expect(result.validation.missing).toEqual([]);
  });

  it('throws when the plain-language disclosure fails validation', () => {
    const broken: DisclosureTemplate = {
      ...DISCLOSURE_PLAIN_LANGUAGE_TEMPLATE,
      requiredSections: ['summary', 'conditions', 'reporting', 'attestation', 'nonexistent'],
    };

    expect(() => generatePlainLanguageDisclosure(ENTITY, [], broken)).toThrow(
      /Disclosure failed validation/,
    );
  });

  it('flags forbidden hedging language in the plain-language summary', () => {
    const hedged: DisclosureTemplate = {
      ...DISCLOSURE_PLAIN_LANGUAGE_TEMPLATE,
      sections: DISCLOSURE_PLAIN_LANGUAGE_TEMPLATE.sections.map((section) =>
        section.id === 'summary'
          ? { ...section, body: 'The regulator might ask about this.' }
          : section,
      ),
    };

    const result = validateDisclosure(hedged, ENTITY);

    expect(result.ok).toBe(false);
    expect(result.forbiddenHedges).toContain('might');
  });
});
