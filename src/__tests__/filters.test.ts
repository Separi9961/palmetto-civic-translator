import { describe, expect, it } from 'vitest';
import { REGION_JURISDICTIONS, SC_REGIONS } from '../data/config';
import type { AgendaItem } from '../types/agenda';
import {
  filterAgendaItems,
  getAvailableJurisdictions,
  getAvailableNeighborhoods,
  getAvailableTopics,
  getRegionForJurisdiction,
} from '../utils/filters';

const SAMPLE_ITEMS: AgendaItem[] = [
  {
    id: '1',
    meetingDate: '2026-12-15',
    municipality: 'City of Columbia',
    body: 'City Council',
    neighborhoodTags: ['Eau Claire'],
    topic: 'Zoning',
    titlePlain: 'Columbia Zoning Item',
    summaryEn: 'English summary',
    summaryEs: 'Resumen',
    prosCons: 'Pros/Cons',
    contactEmail: 'cityclerk@columbiasc.net',
    sourceUrl: 'https://columbiasc.portal.civicclerk.com/',
  },
  {
    id: '2',
    meetingDate: '2026-12-16',
    municipality: 'Richland County',
    body: 'Richland County Council',
    neighborhoodTags: ['Lower Richland'],
    topic: 'Affordable Housing',
    titlePlain: 'Richland Housing Item',
    summaryEn: 'English summary',
    summaryEs: 'Resumen',
    prosCons: 'Pros/Cons',
    contactEmail: 'rccoco@richlandcountysc.gov',
    sourceUrl: 'https://www.richlandcountysc.gov/',
  },
  {
    id: '3',
    meetingDate: '2026-12-17',
    municipality: 'Greenville County',
    body: 'Planning Committee',
    neighborhoodTags: ['Greer', 'Nicholtown'],
    topic: 'Transit',
    titlePlain: 'County Transit Item',
    summaryEn: 'English summary',
    summaryEs: 'Resumen',
    prosCons: 'Pros/Cons',
    contactEmail: 'https://www.greenvillecounty.org/apps/citizencomments/',
    sourceUrl: 'https://public.govinity.com/portal/greenvillecounty',
  },
  {
    id: '4',
    meetingDate: '2026-12-18',
    municipality: 'Charleston County',
    body: 'Charleston County Council',
    neighborhoodTags: ['North Charleston'],
    topic: 'Affordable Housing',
    titlePlain: 'Charleston Housing Item',
    summaryEn: 'English summary',
    summaryEs: 'Resumen',
    prosCons: 'Pros/Cons',
    contactEmail: 'https://engage.charlestoncounty.gov/CouncilPortal',
    sourceUrl: 'https://www.charlestoncounty.gov/departments/county-council/',
  },
];

describe('filters and 4-region mapping', () => {
  it('maps City of Columbia, City of Greenville, and all 46 SC counties across 4 regions', () => {
    const allJurisdictions = SC_REGIONS.flatMap(
      (region) => REGION_JURISDICTIONS[region]
    );
    expect(allJurisdictions).toHaveLength(48);
    expect(new Set(allJurisdictions).size).toBe(48);

    expect(getRegionForJurisdiction('City of Greenville')).toBe('Upstate');
    expect(getRegionForJurisdiction('Spartanburg County')).toBe('Upstate');
    expect(getRegionForJurisdiction('Columbia')).toBe('Midlands');
    expect(getRegionForJurisdiction('Richland County')).toBe('Midlands');
    expect(getRegionForJurisdiction('Horry County')).toBe('Pee Dee');
    expect(getRegionForJurisdiction('Charleston County')).toBe('Lowcountry');
  });

  it('populates available jurisdictions and neighborhoods dynamically per region and jurisdiction', () => {
    expect(getAvailableJurisdictions(SAMPLE_ITEMS, 'All')).toEqual([
      'Charleston County',
      'City of Columbia',
      'Greenville County',
      'Richland County',
    ]);
    expect(getAvailableJurisdictions(SAMPLE_ITEMS, 'Midlands')).toEqual([
      'City of Columbia',
      'Richland County',
    ]);
    expect(getAvailableJurisdictions(SAMPLE_ITEMS, 'Pee Dee')).toEqual([]);

    expect(
      getAvailableNeighborhoods(SAMPLE_ITEMS, 'Midlands', 'All')
    ).toEqual(['Eau Claire', 'Lower Richland']);
    expect(
      getAvailableNeighborhoods(SAMPLE_ITEMS, 'Midlands', 'Richland County')
    ).toEqual(['Lower Richland']);
  });

  it('filters by region, jurisdiction, multi-select neighborhoods, and topics', () => {
    const topics = getAvailableTopics(SAMPLE_ITEMS);
    expect(topics).toContain('Public Safety');
    expect(topics).toContain('Neighborhood Grants');

    const filtered = filterAgendaItems(SAMPLE_ITEMS, {
      region: 'Midlands',
      jurisdiction: 'Richland County',
      neighborhoods: ['Lower Richland'],
      topics: ['Affordable Housing'],
    });
    expect(filtered.map((item) => item.id)).toEqual(['2']);
  });
});
