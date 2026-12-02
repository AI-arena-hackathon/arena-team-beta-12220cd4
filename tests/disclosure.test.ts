import { describe, it, expect } from 'vitest';
import {
  DISCLOSURE_TEMPLATE,
  buildDisclosureText,
  generateDisclosure,
  validateDisclosure,
  findForbiddenHedges,
} from '../src/lib/disclosure';
import type { DisclosureTemplate, DisclosureEntity, DisclosureStats } from '../src/lib/disclosure';

const ENTITY: DisclosureEntity = {
  entityId: 'ENT-001',
  token: 'USDY',
  network: 'Ethereum',
  periodStart: '2026-01-01',
  periodEnd: '2026-06-30',
};

describe('validateDisclosure', () => {
  it('accepts the shipped class-relief template', () => {
    expect(validateDisclosure(DISCLOSURE_TEMPLATE, ENTITY)).toEqual({
      ok: true,
      missing: [],
      emptySections: [],
      forbiddenHedges: [],
      draftMarkers: [],
    });
  });

  it('flags a required section that is missing', () => {
    const broken: DisclosureTemplate = {
      ...DISCLOSURE_TEMPLATE,
      sections: DISCLOSURE_TEMPLATE.sections.filter((s) => s.id !== 'relief'),
    };

    const result = validateDisclosure(broken, ENTITY);

    expect(result.ok).toBe(false);
    expect(result.missing).toContain('relief');
  });

  it('flags hedging language in the disclosure copy', () => {
    const hedged: DisclosureTemplate = {
      ...DISCLOSURE_TEMPLATE,
      sections: DISCLOSURE_TEMPLATE.sections.map((s) =>
        s.id === 'relief'
          ? { ...s, body: 'The regulator might review this activity.' }
          : s,
      ),
    };

    const result = validateDisclosure(hedged, ENTITY);

    expect(result.ok).toBe(false);
    expect(result.forbiddenHedges).toContain('might');
  });

  it('flags draft markers in the disclosure copy', () => {
    const draft: DisclosureTemplate = {
      ...DISCLOSURE_TEMPLATE,
      sections: DISCLOSURE_TEMPLATE.sections.map((s) =>
        s.id === 'relief'
          ? { ...s, body: 'The regulator TODO must approve this relief before it applies.' }
          : s,
      ),
    };

    const result = validateDisclosure(draft, ENTITY);

    expect(result.ok).toBe(false);
    expect(result.draftMarkers).toContain('TODO');
  });
});

describe('buildDisclosureText', () => {
  it('injects entity identifiers into the disclosure text', () => {
    const text = buildDisclosureText(ENTITY);

    expect(text).toContain('ENT-001');
    expect(text).toContain('USDY');
    expect(text).toContain('Ethereum');
    expect(text).toContain('2026-01-01');
    expect(text).toContain('2026-06-30');
  });

  it('rejects unknown placeholders', () => {
    const broken: DisclosureTemplate = {
      ...DISCLOSURE_TEMPLATE,
      sections: [
        {
          ...DISCLOSURE_TEMPLATE.sections[0],
          body: 'Token {{TOKEN}} issued by {{NEXUS}} failed.',
        },
      ],
    };

    expect(() => buildDisclosureText(ENTITY, broken)).toThrow(
      'Unknown disclosure placeholder: {{NEXUS}}',
    );
  });

  it('renders issuer reserve obligations with correct possessive copy', () => {
    const text = buildDisclosureText(ENTITY);

    expect(text).toContain("the issuer's reserves");
  });
});

describe('findForbiddenHedges', () => {
  it('finds hedging language in generated disclosure text', () => {
    const text = buildDisclosureText(ENTITY);

    expect(findForbiddenHedges(text)).toEqual([]);
  });
});

describe('generateDisclosure', () => {
  it('builds validated disclosure text from the entity transfers', () => {
    const result = generateDisclosure(ENTITY, [
      { id: 't1', entityId: 'ENT-001', token: 'USDY', amount: 4, timestamp: '2026-02-01T00:00:00Z' },
    ]);

    expect(result.validation.ok).toBe(true);
    expect(result.stats.transferCount).toBe(1);
    expect(result.text).toContain('ENT-001');
  });

  it('throws when the generated disclosure fails validation', () => {
    const broken: DisclosureTemplate = {
      ...DISCLOSURE_TEMPLATE,
      sections: DISCLOSURE_TEMPLATE.sections.filter((s) => s.id !== 'relief'),
    };

    expect(() => generateDisclosure(ENTITY, [], broken)).toThrow(/Disclosure failed validation/);
  });
});

describe('buildDisclosureText with statistics', () => {
  it('injects computed transfer statistics into the disclosure text', () => {
    const stats: DisclosureStats = {
      entityId: 'ENT-001',
      periodStart: '2026-01-01',
      periodEnd: '2026-06-30',
      transferCount: 2,
      totalVolume: 15.5,
      firstActivity: '2026-02-01T00:00:00Z',
      lastActivity: '2026-03-15T00:00:00Z',
    };

    const text = buildDisclosureText(ENTITY, DISCLOSURE_TEMPLATE, stats);

    expect(text).toContain('2 transactions totalling 15.5');
  });
});
