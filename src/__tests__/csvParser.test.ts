import { describe, expect, it } from 'vitest';
import {
  parseAgendaCsv,
  parseCsv,
  parseNeighborhoodTags,
} from '../data/csvParser';

describe('csvParser', () => {
  it('parses RFC 4180 CSV with quoted commas, escaped quotes, and BOM', () => {
    const csv =
      '\uFEFFmeeting_date,municipality,body,neighborhood_tags,topic,title_plain,summary_en,summary_es,pros_cons,contact_email,source_url\r\n' +
      '2026-12-15,"City of Columbia","City Council","Eau Claire, Five Points",Zoning,"Allow ""corner"" cafes","Plain summary, with comma.\nSecond line.","Resumen en español.","Pros: Jobs. Cons: Parking.",council@columbiasc.gov,https://columbiasc.portal.civicclerk.com/';

    const rows = parseCsv(csv);
    expect(rows).toHaveLength(2);
    expect(rows[1][5]).toBe('Allow "corner" cafes');
    expect(rows[1][6]).toBe('Plain summary, with comma.\nSecond line.');

    const items = parseAgendaCsv(csv);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      meetingDate: '2026-12-15',
      municipality: 'City of Columbia',
      body: 'City Council',
      neighborhoodTags: ['Eau Claire', 'Five Points'],
      topic: 'Zoning',
      titlePlain: 'Allow "corner" cafes',
      contactEmail: 'council@columbiasc.gov',
    });
  });

  it('deduplicates neighborhood tags across commas and semicolons', () => {
    expect(
      parseNeighborhoodTags('Eau Claire, Five Points; eau claire; Rosewood')
    ).toEqual(['Eau Claire', 'Five Points', 'Rosewood']);
  });

  it('returns empty array for HTML error pages or missing headers', () => {
    expect(parseAgendaCsv('<html><body>Error</body></html>')).toEqual([]);
    expect(
      parseAgendaCsv(
        'meeting_date,municipality,title_plain,summary_en,summary_es\n2026-12-15,Columbia,,,'
      )
    ).toEqual([]);
  });

  it('rejects javascript:, data:, http:, and malformed URLs or emails in CSV rows', () => {
    const maliciousCsv = [
      'meeting_date,municipality,body,neighborhood_tags,topic,title_plain,summary_en,summary_es,pros_cons,contact_email,source_url',
      '2026-12-15,City of Columbia,City Council,Eau Claire,Zoning,XSS URL test,Summary EN,Resumen ES,Pros: None,javascript:alert(1),javascript:alert(document.cookie)',
      '2026-12-16,Richland County,County Council,Lower Richland,Transit,Data URL test,Summary EN,Resumen ES,Pros: None,data:text/html;base64,PHNjcmlwdD4=,http://insecure.example.gov/agenda',
      '2026-12-17,Charleston County,County Council,North Charleston,Zoning,Valid HTTPS test,Summary EN,Resumen ES,Pros: Safe,https://engage.charlestoncounty.gov/CouncilPortal,https://www.charlestoncounty.gov/departments/county-council/',
    ].join('\n');

    const items = parseAgendaCsv(maliciousCsv);
    expect(items).toHaveLength(3);

    expect(items[0].contactEmail).toBe('');
    expect(items[0].sourceUrl).toBe('');

    expect(items[1].contactEmail).toBe('');
    expect(items[1].sourceUrl).toBe('');

    expect(items[2].contactEmail).toBe(
      'https://engage.charlestoncounty.gov/CouncilPortal'
    );
    expect(items[2].sourceUrl).toBe(
      'https://www.charlestoncounty.gov/departments/county-council/'
    );
  });
});
