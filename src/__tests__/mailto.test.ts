import { describe, expect, it } from 'vitest';
import en from '../i18n/en.json';
import es from '../i18n/es.json';
import type { AgendaItem } from '../types/agenda';
import {
  buildPublicCommentMailto,
  isWebPortalUrl,
  resolvePublicCommentAction,
} from '../utils/mailto';

const ITEM: AgendaItem = {
  id: '1',
  meetingDate: '2026-12-15',
  municipality: 'City of Columbia',
  body: 'Columbia City Council',
  neighborhoodTags: ['Eau Claire'],
  topic: 'Zoning',
  titlePlain: 'Allow small shops on North Main',
  summaryEn: 'Summary EN',
  summaryEs: 'Summary ES',
  prosCons: 'Pros: walkable. Cons: parking.',
  contactEmail: 'citycouncil@columbiasc.gov',
  sourceUrl: 'https://columbiasc.portal.civicclerk.com/',
};

describe('mailto and public comment portal helpers', () => {
  it('builds a mailto URL with the SPEC.md subject format and polite English template', () => {
    const href = buildPublicCommentMailto(ITEM, en);
    expect(href.startsWith('mailto:citycouncil%40columbiasc.gov?')).toBe(true);

    const decoded = decodeURIComponent(href);
    expect(decoded).toContain(
      'subject=Public Comment: Allow small shops on North Main (2026-12-15)'
    );
    expect(decoded).toContain('Dear Members of the Columbia City Council,');
    expect(decoded).toContain('Meeting Date: 2026-12-15');
  });

  it('localizes the constituent body template when Spanish is selected', () => {
    const href = buildPublicCommentMailto(ITEM, es);
    const decoded = decodeURIComponent(href);
    expect(decoded).toContain('Estimados miembros de Columbia City Council,');
    expect(decoded).toContain('Fecha de la reunión: 2026-12-15');
  });

  it('returns empty string when contactEmail is missing, malformed, or is a web URL', () => {
    expect(buildPublicCommentMailto({ ...ITEM, contactEmail: '' }, en)).toBe(
      ''
    );
    expect(
      buildPublicCommentMailto(
        {
          ...ITEM,
          contactEmail: 'https://public.govinity.com/portal/greenvillecounty',
        },
        en
      )
    ).toBe('');
    expect(
      buildPublicCommentMailto(
        { ...ITEM, contactEmail: 'javascript:alert(1)@evil.com' },
        en
      )
    ).toBe('');
    expect(
      buildPublicCommentMailto(
        { ...ITEM, contactEmail: 'user?cc=evil@example.com' },
        en
      )
    ).toBe('');
  });

  it('resolves valid emails to mailto actions and strict https:// URLs to portal actions', () => {
    expect(isWebPortalUrl('https://example.org/comment')).toBe(true);
    expect(isWebPortalUrl('http://example.org/comment')).toBe(false);
    expect(isWebPortalUrl('javascript:alert(1)')).toBe(false);
    expect(isWebPortalUrl('data:text/html,<script>alert(1)</script>')).toBe(
      false
    );
    expect(isWebPortalUrl('council@greenvillesc.gov')).toBe(false);

    const emailAction = resolvePublicCommentAction(ITEM, en);
    expect(emailAction.kind).toBe('mailto');
    if (emailAction.kind === 'mailto') {
      expect(emailAction.href.startsWith('mailto:citycouncil%40columbiasc.gov?')).toBe(
        true
      );
    }

    const portalHttpsAction = resolvePublicCommentAction(
      {
        ...ITEM,
        contactEmail: '  https://public.govinity.com/portal/greenvillecounty  ',
      },
      en
    );
    expect(portalHttpsAction).toEqual({
      kind: 'portal',
      href: 'https://public.govinity.com/portal/greenvillecounty',
    });

    // Reject insecure http://, javascript:, data:, credentialed URLs, and malformed values
    for (const unsafeValue of [
      'http://www.greenvillecounty.org/comment',
      'javascript:alert(1)',
      'JAVASCRIPT:alert(1)',
      'data:text/html,evil',
      'https://user:pass@evil.example.com/',
      'not-an-email',
      '   ',
    ]) {
      expect(
        resolvePublicCommentAction({ ...ITEM, contactEmail: unsafeValue }, en)
      ).toEqual({ kind: 'none' });
    }
  });
});
