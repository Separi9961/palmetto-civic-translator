import { describe, expect, it, vi } from 'vitest';
import sampleAgendasPayload from '../../public/sample-agendas.json';
import { loadAgendaFeed } from '../data/agendaService';
import { getRegionForJurisdiction } from '../utils/filters';

const SAMPLE_JSON = JSON.stringify(sampleAgendasPayload);

describe('agendaService', () => {
  it('loads live CSV data when the remote sheet responds with valid rows', async () => {
    const csvPayload = [
      'meeting_date,municipality,body,neighborhood_tags,topic,title_plain,summary_en,summary_es,pros_cons,contact_email,source_url',
      '2026-12-20,City of Columbia,City Council,Shandon,Transit,Upgrade bus signs,New signs at stops.,Nuevos letreros.,Pros: Clear info.,cityclerk@columbiasc.net,https://columbiasc.portal.civicclerk.com/',
    ].join('\n');

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(csvPayload, {
        status: 200,
        headers: { 'last-modified': 'Wed, 09 Dec 2026 12:00:00 GMT' },
      })
    );

    const result = await loadAgendaFeed({
      csvUrl: 'https://example.com/feed.csv',
      fallbackUrl: './sample-agendas.json',
      fetchFn: mockFetch,
    });

    expect(result.sourceKind).toBe('live');
    expect(result.items).toHaveLength(1);
    expect(result.items[0].titlePlain).toBe('Upgrade bus signs');
    expect(result.lastUpdated).toBe('2026-12-09T12:00:00.000Z');
  });

  it('falls back to sample-agendas.json when the CSV URL is blank', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(SAMPLE_JSON, { status: 200 })
    );

    const result = await loadAgendaFeed({
      csvUrl: '   ',
      fallbackUrl: './sample-agendas.json',
      fetchFn: mockFetch,
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith('./sample-agendas.json');
    expect(result.sourceKind).toBe('fallback');
    expect(result.items).toHaveLength(15);
  });

  it('falls back to sample-agendas.json covering all 4 SC regions when live CSV fails', async () => {
    const mockFetch = vi
      .fn()
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce(new Response(SAMPLE_JSON, { status: 200 }));

    const result = await loadAgendaFeed({
      csvUrl: 'https://example.com/feed.csv',
      fallbackUrl: './sample-agendas.json',
      fetchFn: mockFetch,
    });

    expect(result.sourceKind).toBe('fallback');
    expect(result.fallbackReason).toBe('Network down');
    expect(result.items).toHaveLength(15);

    const regions = new Set(
      result.items.map((item) => getRegionForJurisdiction(item.municipality))
    );
    expect(regions).toEqual(
      new Set(['Upstate', 'Midlands', 'Pee Dee', 'Lowcountry'])
    );

    const municipalities = new Set(result.items.map((item) => item.municipality));
    for (const expected of [
      'City of Columbia',
      'City of Greenville',
      'Greenville County',
      'Richland County',
      'Lexington County',
      'Spartanburg County',
      'Anderson County',
      'York County',
      'Charleston County',
      'Beaufort County',
      'Horry County',
      'Florence County',
    ]) {
      expect(municipalities.has(expected)).toBe(true);
    }

    for (const item of result.items) {
      expect(item.summaryEn.length).toBeGreaterThan(20);
      expect(item.summaryEs.length).toBeGreaterThan(20);
    }
  });
});
