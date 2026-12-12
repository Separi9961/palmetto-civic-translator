import { FALLBACK_JSON_URL, LIVE_CSV_URL } from './config';
import { normalizeAgendaRow, parseAgendaCsv } from './csvParser';
import type { AgendaFeedResult, AgendaItem, RawAgendaRow } from '../types/agenda';

interface SampleJsonPayload {
  last_updated?: string;
  items?: RawAgendaRow[];
}

export interface LoadAgendaFeedOptions {
  csvUrl?: string;
  fallbackUrl?: string;
  fetchFn?: typeof fetch;
  timeoutMs?: number;
}

function parseFallbackPayload(payload: unknown): {
  items: AgendaItem[];
  lastUpdated: string;
} {
  let rawRows: RawAgendaRow[] = [];
  let lastUpdated = new Date().toISOString();

  if (Array.isArray(payload)) {
    rawRows = payload as RawAgendaRow[];
  } else if (payload && typeof payload === 'object') {
    const typed = payload as SampleJsonPayload;
    if (Array.isArray(typed.items)) {
      rawRows = typed.items;
    }
    if (typeof typed.last_updated === 'string' && typed.last_updated.trim()) {
      lastUpdated = typed.last_updated.trim();
    }
  }

  const items = rawRows
    .map((row, idx) => normalizeAgendaRow(row, idx))
    .filter((item): item is AgendaItem => item !== null);

  return { items, lastUpdated };
}

async function fetchWithTimeout(
  url: string,
  fetchFn: typeof fetch,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetchFn(url, { signal: controller.signal });
  } finally {
    clearTimeout(timerId);
  }
}

/**
 * Loads agenda items from the published Google Sheets CSV URL and falls back
 * automatically to local sample-agendas.json if the URL is blank or unreachable.
 */
export async function loadAgendaFeed(
  options: LoadAgendaFeedOptions = {}
): Promise<AgendaFeedResult> {
  const csvUrl = (options.csvUrl ?? LIVE_CSV_URL).trim();
  const fallbackUrl = options.fallbackUrl ?? FALLBACK_JSON_URL;
  const fetchFn = options.fetchFn ?? fetch;
  const timeoutMs = options.timeoutMs ?? 8000;

  let fallbackReason: string | undefined;

  if (csvUrl) {
    try {
      const response = await fetchWithTimeout(csvUrl, fetchFn, timeoutMs);
      if (!response.ok) {
        fallbackReason = `HTTP ${response.status}`;
      } else {
        const csvText = await response.text();
        const items = parseAgendaCsv(csvText);
        if (items.length > 0) {
          const headerDate = response.headers?.get?.('last-modified');
          const lastUpdated = headerDate
            ? new Date(headerDate).toISOString()
            : new Date().toISOString();

          return {
            items,
            sourceKind: 'live',
            sourceLabel: 'SC_Civic_Agenda_Feed (Google Sheets CSV)',
            lastUpdated,
          };
        }
        fallbackReason = 'Live CSV returned zero valid rows';
      }
    } catch (error) {
      fallbackReason =
        error instanceof Error ? error.message : 'Network request failed';
    }
  } else {
    fallbackReason = 'Live CSV URL is blank';
  }

  const fallbackResponse = await fetchFn(fallbackUrl);
  if (!fallbackResponse.ok) {
    throw new Error(
      `Failed to load fallback sample-agendas.json (HTTP ${fallbackResponse.status})`
    );
  }

  const jsonPayload: unknown = await fallbackResponse.json();
  const { items, lastUpdated } = parseFallbackPayload(jsonPayload);

  return {
    items,
    sourceKind: 'fallback',
    sourceLabel: 'sample-agendas.json',
    lastUpdated,
    fallbackReason,
  };
}
