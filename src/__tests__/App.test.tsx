import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import sampleAgendasPayload from '../../public/sample-agendas.json';
import App from '../App';

const SAMPLE_JSON = JSON.stringify(sampleAgendasPayload);

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(clean.slice(i, i + 2), 16) / 255)
    .map((channel) =>
      channel <= 0.03928
        ? channel / 12.92
        : Math.pow((channel + 0.055) / 1.055, 2.4)
    );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Palmetto Civic Translator App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.lang = 'en';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (String(url).includes('docs.google.com')) {
          return Promise.reject(new Error('Offline in test'));
        }
        return Promise.resolve(new Response(SAMPLE_JSON, { status: 200 }));
      })
    );
  });

  it('meets WCAG 2.1 AA 4.5:1 contrast across all design token pairs', () => {
    const pairs: Array<[string, string]> = [
      ['#13294b', '#ffffff'],
      ['#13294b', '#faf7f0'],
      ['#13294b', '#f1ece1'],
      ['#3b4859', '#ffffff'],
      ['#3b4859', '#faf7f0'],
      ['#ffffff', '#13294b'],
      ['#e6edf7', '#13294b'],
      ['#ffffff', '#9e331e'],
      ['#ffffff', '#1a563e'],
      ['#154734', '#e8f3ee'],
      ['#8f2d19', '#faece8'],
      ['#0d414f', '#e5f3f6'],
      ['#ffffff', '#0f4c5c'],
    ];

    for (const [fg, bg] of pairs) {
      expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('supports 4-region filtering, jurisdiction dropdown, bilingual toggle, two-tier modal, and passes axe checks', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText(
          'Allow small shops and apartments on North Main Street in Eau Claire'
        )
      ).toBeInTheDocument();
    });

    expect(container.querySelector('header')).toBeInTheDocument();
    expect(container.querySelector('nav')).toBeInTheDocument();
    expect(container.querySelector('main')).toBeInTheDocument();
    expect(container.querySelector('footer')).toBeInTheDocument();

    const axeMain = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(axeMain.violations).toEqual([]);

    // Region toggle filters cards, updates jurisdiction dropdown, and updates neighborhood chips
    await user.click(screen.getByRole('button', { name: 'Upstate' }));
    expect(screen.getByText('Showing 6 of 15 agenda items')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Eau Claire' })
    ).not.toBeInTheDocument();

    const jurisdictionSelect = screen.getByLabelText('City or County');
    expect(
      within(jurisdictionSelect).getByRole('option', {
        name: 'Greenville County',
      })
    ).toBeInTheDocument();
    expect(
      within(jurisdictionSelect).queryByRole('option', {
        name: 'Charleston County',
      })
    ).not.toBeInTheDocument();

    await user.selectOptions(jurisdictionSelect, 'City of Greenville');
    expect(screen.getByText('Showing 2 of 15 agenda items')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'West Greenville' })
    ).toBeInTheDocument();

    // Multi-select topic chip
    await user.click(
      screen.getByRole('button', { name: 'Neighborhood Grants' })
    );
    expect(screen.getByText('Showing 1 of 15 agenda items')).toBeInTheDocument();

    // Clear filters restores all 15
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByText('Showing 15 of 15 agenda items')).toBeInTheDocument();

    // Bilingual toggle translates UI chrome and agenda summaries
    await user.click(screen.getByRole('button', { name: 'Español' }));
    expect(document.documentElement.lang).toBe('es');
    expect(window.localStorage.getItem('palmetto-civic-lang')).toBe('es');
    expect(
      screen.getByRole('heading', { name: 'Traductor Cívico Palmetto' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Los líderes de la ciudad votarán sobre cambiar/i)
    ).toBeInTheDocument();

    // Open "Cómo funcionan estos datos" modal and verify Tier 1, Tier 2, and regional portals
    const triggerBtn = screen.getAllByRole('button', {
      name: /Cómo funcionan estos datos/i,
    })[0];
    await user.click(triggerBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Nivel 1/i)
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Nivel 2/i)
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('link', { name: /SCPublicNotices\.com/i })
    ).toHaveAttribute('href', 'https://www.scpublicnotices.com/');
    expect(
      within(dialog).getByRole('link', { name: /SCAC/i })
    ).toHaveAttribute(
      'href',
      'https://www.sccounties.org/clerks-to-county-council'
    );
    expect(
      within(dialog).getByRole('link', { name: /CivicClerk/i })
    ).toHaveAttribute('href', 'https://columbiasc.portal.civicclerk.com/');
    expect(
      within(dialog).getByRole('link', { name: /Govinity/i })
    ).toHaveAttribute(
      'href',
      'https://public.govinity.com/portal/greenvillecounty'
    );
    expect(
      within(dialog).getByRole('link', { name: /Charleston County/i })
    ).toHaveAttribute(
      'href',
      'https://www.charlestoncounty.gov/departments/county-council/'
    );

    const axeModal = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(axeModal.violations).toEqual([]);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(triggerBtn);
  });

  it('supports both direct mailto emails and official web comment portal URLs in contact_email', async () => {
    const user = userEvent.setup();
    const csvWithEmailAndPortal = [
      'meeting_date,municipality,body,neighborhood_tags,topic,title_plain,summary_en,summary_es,pros_cons,contact_email,source_url',
      '2026-12-15,City of Columbia,Columbia City Council,Eau Claire,Zoning,Columbia email item,Summary in English,Resumen en español,Pros: Clear.,cityclerk@columbiasc.net,https://columbiasc.portal.civicclerk.com/',
      '2026-12-16,Greenville County,County Council,Greer,Transit,County portal item,County summary EN,Resumen del condado ES,Pros: Better transit.,https://www.greenvillecounty.org/apps/citizencomments/,https://public.govinity.com/portal/greenvillecounty',
    ].join('\n');

    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(new Response(csvWithEmailAndPortal, { status: 200 }))
    );

    const { container } = render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Columbia email item')).toBeInTheDocument();
    });

    const emailBtn = screen.getByRole('link', {
      name: /Draft public comment email about Columbia email item/i,
    });
    expect(emailBtn).toHaveTextContent('Draft Public Comment');
    expect(emailBtn.getAttribute('href')).toMatch(
      /^mailto:cityclerk%40columbiasc\.net\?/
    );
    expect(emailBtn).not.toHaveAttribute('target', '_blank');

    const portalBtn = screen.getByRole('link', {
      name: /Open official public comment form for County portal item/i,
    });
    expect(portalBtn).toHaveTextContent('Open Public Comment Form');
    expect(portalBtn).toHaveAttribute(
      'href',
      'https://www.greenvillecounty.org/apps/citizencomments/'
    );
    expect(portalBtn).toHaveAttribute('target', '_blank');
    expect(portalBtn).toHaveAttribute('rel', 'noopener noreferrer');

    const hintId = portalBtn.getAttribute('aria-describedby');
    expect(hintId).toBeTruthy();
    const hintEl = document.getElementById(hintId!);
    expect(hintEl).toHaveTextContent(
      /Opens an external official government portal in a new tab\./i
    );

    const axeResults = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(axeResults.violations).toEqual([]);

    await user.click(screen.getByRole('button', { name: 'Español' }));
    expect(
      screen.getByRole('link', {
        name: /Abrir el formulario oficial de comentario público sobre County portal item/i,
      })
    ).toHaveTextContent('Abrir formulario de comentario público');
    expect(hintEl).toHaveTextContent(
      /Abre un portal oficial externo del gobierno en una pestaña nueva\./i
    );
  });

  it('strips malicious javascript: and data: URLs from CSV rows so they never render as clickable links', async () => {
    const maliciousCsv = [
      'meeting_date,municipality,body,neighborhood_tags,topic,title_plain,summary_en,summary_es,pros_cons,contact_email,source_url',
      '2026-12-15,City of Columbia,Columbia City Council,Eau Claire,Zoning,Blocked XSS Links Item,Summary EN,Resumen ES,Pros: Safe.,javascript:alert(1),data:text/html,<script>alert(1)</script>',
    ].join('\n');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(maliciousCsv, { status: 200 }))
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Blocked XSS Links Item')).toBeInTheDocument();
    });

    expect(
      screen.queryByRole('link', { name: /Official agenda source/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /Draft Public Comment/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /Open Public Comment Form/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/No public comment email or portal listed for this item\./i)
    ).toBeInTheDocument();
  });
});
