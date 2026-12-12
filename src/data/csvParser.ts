import type { AgendaItem, RawAgendaRow } from '../types/agenda';
import { sanitizeContactField, sanitizeHttpsUrl } from '../utils/validation';

const EXPECTED_HEADERS = [
  'meeting_date',
  'municipality',
  'body',
  'neighborhood_tags',
  'topic',
  'title_plain',
  'summary_en',
  'summary_es',
  'pros_cons',
  'contact_email',
  'source_url',
] as const;

/**
 * Parses RFC 4180 CSV text into a 2D array of trimmed cell strings.
 * Handles UTF-8 BOM, quoted fields, embedded commas, escaped quotes (""),
 * and CRLF/LF newlines inside quoted fields.
 */
export function parseCsv(csvText: string): string[][] {
  const cleaned = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const char = cleaned[i];
    const nextChar = cleaned[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentCell += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentCell += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if (char === '\r' && nextChar === '\n') {
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
      i += 1;
    } else if (char === '\n' || char === '\r') {
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += char;
    }
  }

  currentRow.push(currentCell.trim());
  if (currentRow.some((cell) => cell.length > 0)) {
    rows.push(currentRow);
  }

  return rows;
}

/**
 * Splits a comma- or semicolon-delimited neighborhood string into deduplicated tags.
 */
export function parseNeighborhoodTags(rawTags: string | undefined): string[] {
  if (!rawTags) return [];
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const part of rawTags.split(/[,;]/)) {
    const trimmed = part.trim();
    const key = trimmed.toLowerCase();
    if (trimmed && !seen.has(key)) {
      seen.add(key);
      tags.push(trimmed);
    }
  }

  return tags;
}

/**
 * Normalizes a raw CSV or JSON agenda row into a typed AgendaItem, or returns null
 * if essential fields (title and at least one summary) are missing.
 */
export function normalizeAgendaRow(
  raw: RawAgendaRow,
  index: number
): AgendaItem | null {
  const titlePlain = (raw.title_plain ?? '').trim();
  const summaryEn = (raw.summary_en ?? '').trim();
  const summaryEs = (raw.summary_es ?? '').trim();

  if (!titlePlain || (!summaryEn && !summaryEs)) {
    return null;
  }

  const meetingDate = (raw.meeting_date ?? '').trim();
  const municipality = (raw.municipality ?? '').trim();

  return {
    id: `${municipality || 'item'}-${meetingDate || 'undated'}-${index}`,
    meetingDate,
    municipality,
    body: (raw.body ?? '').trim(),
    neighborhoodTags: parseNeighborhoodTags(raw.neighborhood_tags),
    topic: (raw.topic ?? '').trim(),
    titlePlain,
    summaryEn: summaryEn || summaryEs,
    summaryEs: summaryEs || summaryEn,
    prosCons: (raw.pros_cons ?? '').trim(),
    contactEmail: sanitizeContactField(raw.contact_email),
    sourceUrl: sanitizeHttpsUrl(raw.source_url),
  };
}

/**
 * Parses CSV text matching the SC_Civic_Agenda_Feed column schema into AgendaItem[].
 */
export function parseAgendaCsv(csvText: string): AgendaItem[] {
  const table = parseCsv(csvText);
  if (table.length < 2) {
    return [];
  }

  const headerRow = table[0].map((col) => col.toLowerCase().trim());
  const hasKnownHeader = EXPECTED_HEADERS.some((expected) =>
    headerRow.includes(expected)
  );
  if (!hasKnownHeader) {
    return [];
  }

  const items: AgendaItem[] = [];

  for (let rowIndex = 1; rowIndex < table.length; rowIndex += 1) {
    const cells = table[rowIndex];
    const raw: RawAgendaRow = {};

    headerRow.forEach((header, colIndex) => {
      if (colIndex < cells.length) {
        (raw as Record<string, string>)[header] = cells[colIndex];
      }
    });

    const normalized = normalizeAgendaRow(raw, items.length);
    if (normalized) {
      items.push(normalized);
    }
  }

  return items;
}
