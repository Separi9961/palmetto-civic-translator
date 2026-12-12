import {
  JURISDICTION_ALIASES,
  REGION_JURISDICTIONS,
  SC_REGIONS,
} from '../data/config';
import {
  CORE_NEIGHBORHOODS,
  CORE_TOPICS,
  type AgendaItem,
  type ScRegion,
  type ScRegionName,
} from '../types/agenda';

export interface FilterCriteria {
  region: ScRegion;
  jurisdiction: string;
  neighborhoods: string[];
  topics: string[];
}

const REGION_BY_JURISDICTION_LOWER = new Map<string, ScRegionName>();
for (const region of SC_REGIONS) {
  for (const jurisdiction of REGION_JURISDICTIONS[region]) {
    REGION_BY_JURISDICTION_LOWER.set(jurisdiction.toLowerCase(), region);
  }
}

export function normalizeJurisdictionName(municipality: string): string {
  const trimmed = municipality.trim();
  const alias = JURISDICTION_ALIASES[trimmed.toLowerCase()];
  return alias ?? trimmed;
}

export function getRegionForJurisdiction(
  municipality: string
): ScRegionName | null {
  const canonical = normalizeJurisdictionName(municipality).toLowerCase();
  return REGION_BY_JURISDICTION_LOWER.get(canonical) ?? null;
}

export function matchesRegion(
  itemMunicipality: string,
  region: ScRegion
): boolean {
  if (region === 'All') {
    return true;
  }
  return getRegionForJurisdiction(itemMunicipality) === region;
}

export function matchesJurisdiction(
  itemMunicipality: string,
  selectedJurisdiction: string
): boolean {
  if (!selectedJurisdiction || selectedJurisdiction === 'All') {
    return true;
  }
  return (
    normalizeJurisdictionName(itemMunicipality).toLowerCase() ===
    normalizeJurisdictionName(selectedJurisdiction).toLowerCase()
  );
}

/**
 * Returns the unique jurisdictions present in the active feed for the chosen region,
 * sorted alphabetically.
 */
export function getAvailableJurisdictions(
  items: AgendaItem[],
  region: ScRegion
): string[] {
  const seen = new Map<string, string>();

  for (const item of items) {
    if (!matchesRegion(item.municipality, region)) {
      continue;
    }
    const canonical = normalizeJurisdictionName(item.municipality);
    const key = canonical.toLowerCase();
    if (canonical && !seen.has(key)) {
      seen.set(key, canonical);
    }
  }

  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
}

/**
 * Returns the available neighborhood/community filter chips for the active region and
 * jurisdiction selection. Orders core neighborhoods first, followed alphabetically
 * by additional tags present in the scoped items.
 */
export function getAvailableNeighborhoods(
  items: AgendaItem[],
  region: ScRegion,
  jurisdiction = 'All'
): string[] {
  const scopedItems = items.filter(
    (item) =>
      matchesRegion(item.municipality, region) &&
      matchesJurisdiction(item.municipality, jurisdiction)
  );

  const presentByLower = new Map<string, string>();
  for (const item of scopedItems) {
    for (const tag of item.neighborhoodTags) {
      const key = tag.toLowerCase();
      if (!presentByLower.has(key)) {
        presentByLower.set(key, tag);
      }
    }
  }

  const ordered: string[] = [];
  const used = new Set<string>();

  for (const core of CORE_NEIGHBORHOODS) {
    const key = core.toLowerCase();
    if (presentByLower.has(key)) {
      ordered.push(presentByLower.get(key)!);
      used.add(key);
    }
  }

  const extras = Array.from(presentByLower.entries())
    .filter(([key]) => !used.has(key))
    .map(([, label]) => label)
    .sort((a, b) => a.localeCompare(b));

  return [...ordered, ...extras];
}

/**
 * Returns topic filter chips: the five core SPEC.md topics plus any extra topics
 * discovered in the loaded feed.
 */
export function getAvailableTopics(items: AgendaItem[]): string[] {
  const seen = new Set<string>(CORE_TOPICS.map((t) => t.toLowerCase()));
  const extras: string[] = [];

  for (const item of items) {
    const topic = item.topic.trim();
    const key = topic.toLowerCase();
    if (topic && !seen.has(key)) {
      seen.add(key);
      extras.push(topic);
    }
  }

  extras.sort((a, b) => a.localeCompare(b));
  return [...CORE_TOPICS, ...extras];
}

export function filterAgendaItems(
  items: AgendaItem[],
  criteria: FilterCriteria
): AgendaItem[] {
  const selectedNeighborhoods = new Set(
    criteria.neighborhoods.map((n) => n.toLowerCase())
  );
  const selectedTopics = new Set(criteria.topics.map((t) => t.toLowerCase()));

  return items.filter((item) => {
    if (!matchesRegion(item.municipality, criteria.region)) {
      return false;
    }

    if (!matchesJurisdiction(item.municipality, criteria.jurisdiction)) {
      return false;
    }

    if (selectedNeighborhoods.size > 0) {
      const hasMatchingNeighborhood = item.neighborhoodTags.some((tag) =>
        selectedNeighborhoods.has(tag.toLowerCase())
      );
      if (!hasMatchingNeighborhood) {
        return false;
      }
    }

    if (selectedTopics.size > 0) {
      if (!selectedTopics.has(item.topic.toLowerCase())) {
        return false;
      }
    }

    return true;
  });
}
