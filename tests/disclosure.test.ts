import { describe, it, expect } from 'vitest';
import {
  DISCLOSURE_TEMPLATE,
  buildDisclosureText,
  validateDisclosure,
  findForbiddenHedges,
} from '../src/lib/disclosure';
import type { DisclosureTemplate, DisclosureEntity } from '../src/lib/disclosure';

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
});

describe('findForbiddenHedges', () => {
  it('finds hedging language in generated disclosure text', () => {
    const text = buildDisclosureText(ENTITY);

    expect(findForbiddenHedges(text)).toEqual([]);
  });
});
