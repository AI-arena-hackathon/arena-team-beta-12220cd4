import {
  aggregateTransfers,
  EMPTY_DISCLOSURE_STATS,
  type DisclosureStats,
  type TokenTransfer,
} from './transfers';
import raw from '../content/disclosureTemplate.json';
import plainLanguageRaw from '../content/plainLanguageDisclosureTemplate.json';

export interface DisclosureSection {
  id: string;
  title: string;
  body: string;
  required?: boolean;
}

export interface DisclosureTemplate {
  id: string;
  version: string;
  title: string;
  requiredSections: string[];
  sections: DisclosureSection[];
}

export interface DisclosureEntity {
  entityId: string;
  token: string;
  network: string;
  periodStart: string;
  periodEnd: string;
}

export interface DisclosureValidation {
  ok: boolean;
  missing: string[];
  emptySections: string[];
  forbiddenHedges: string[];
  draftMarkers: string[];
}

export interface GeneratedDisclosure {
  text: string;
  stats: DisclosureStats;
  validation: DisclosureValidation;
}

export const DISCLOSURE_TEMPLATE = raw as DisclosureTemplate;

export const DISCLOSURE_PLAIN_LANGUAGE_TEMPLATE = plainLanguageRaw as DisclosureTemplate;

export type { DisclosureStats, TokenTransfer } from './transfers';

const PLACEHOLDER_PATTERN = /\{\{\s*([A-Z_]+)\s*\}\}/g;
const DRAFT_MARKER_PATTERN = /\b(TODO|TBD|FIXME)\b/i;

const ENTITY_VALUES: Record<string, (entity: DisclosureEntity) => string> = {
  ENTITY_ID: (entity) => entity.entityId,
  TOKEN: (entity) => entity.token,
  NETWORK: (entity) => entity.network,
  PERIOD: (entity) => `${entity.periodStart} to ${entity.periodEnd}`,
};

const STAT_VALUES: Record<string, (stats: DisclosureStats) => string> = {
  TRANSACTION_COUNT: (stats) => String(stats.transferCount),
  TOTAL_VOLUME: (stats) => String(Math.round(stats.totalVolume * 100) / 100),
};

function render(
  template: DisclosureTemplate,
  entity?: DisclosureEntity,
  stats?: DisclosureStats,
): string {
  const text = template.sections
    .map((section) => `${section.title}\n${section.body}`)
    .join('\n\n');
  if (!entity) {
    return text;
  }
  const resolvedStats = stats ?? EMPTY_DISCLOSURE_STATS;
  return text.replace(PLACEHOLDER_PATTERN, (match, placeholder: string) => {
    const statValue = STAT_VALUES[placeholder];
    if (statValue) {
      return statValue(resolvedStats);
    }
    const resolve = ENTITY_VALUES[placeholder];
    if (!resolve) {
      throw new Error(`Unknown disclosure placeholder: {{${placeholder}}}`);
    }
    return resolve(entity);
  });
}

export function buildDisclosureText(
  entity: DisclosureEntity,
  template: DisclosureTemplate = DISCLOSURE_TEMPLATE,
  stats: DisclosureStats = EMPTY_DISCLOSURE_STATS,
): string {
  return render(template, entity, stats);
}

export function validateDisclosure(
  template: DisclosureTemplate,
  entity?: DisclosureEntity,
  stats?: DisclosureStats,
): DisclosureValidation {
  const text = render(template, entity, stats);

  const presentIds = new Set(template.sections.map((section) => section.id));
  const missing = template.requiredSections.filter(
    (id) => !presentIds.has(id),
  );
  const emptySections = template.sections
    .filter((section) => !section.body.trim())
    .map((section) => section.id);
  const forbiddenHedges = findForbiddenHedges(text);
  const draftMarkers = findDraftMarkers(text);

  const ok =
    missing.length === 0 &&
    emptySections.length === 0 &&
    forbiddenHedges.length === 0 &&
    draftMarkers.length === 0;

  return { ok, missing, emptySections, forbiddenHedges, draftMarkers };
}

function buildValidatedDisclosure(
  entity: DisclosureEntity,
  transfers: TokenTransfer[],
  template: DisclosureTemplate,
): GeneratedDisclosure {
  const stats = aggregateTransfers(
    transfers,
    entity.entityId,
    entity.periodStart,
    entity.periodEnd,
  );
  const text = buildDisclosureText(entity, template, stats);
  const validation = validateDisclosure(template, entity, stats);

  if (!validation.ok) {
    throw new Error(
      `Disclosure failed validation: missing=${validation.missing.join(', ')} empty=${validation.emptySections.join(', ')} forbiddenHedges=${validation.forbiddenHedges.join(', ')} draftMarkers=${validation.draftMarkers.join(', ')}`,
    );
  }

  return { text, stats, validation };
}

export function generateDisclosure(
  entity: DisclosureEntity,
  transfers: TokenTransfer[],
  template: DisclosureTemplate = DISCLOSURE_TEMPLATE,
): GeneratedDisclosure {
  return buildValidatedDisclosure(entity, transfers, template);
}

export function generatePlainLanguageDisclosure(
  entity: DisclosureEntity,
  transfers: TokenTransfer[],
  template: DisclosureTemplate = DISCLOSURE_PLAIN_LANGUAGE_TEMPLATE,
): GeneratedDisclosure {
  return buildValidatedDisclosure(entity, transfers, template);
}

const FORBIDDEN_HEDGES = [
  'might',
  'maybe',
  'possibly',
  'could be',
  'we think',
  'we believe',
  'we hope',
  "we're not sure",
];

export function findForbiddenHedges(text: string): string[] {
  const lower = text.toLowerCase();
  return FORBIDDEN_HEDGES.filter((hedge) => lower.includes(hedge));
}

export function findDraftMarkers(text: string): string[] {
  const matches = text.match(DRAFT_MARKER_PATTERN);
  if (!matches) {
    return [];
  }
  const unique = Array.from(new Set(matches.map((marker) => marker.toUpperCase())));
  return unique;
}
