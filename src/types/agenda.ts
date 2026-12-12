export type Language = 'en' | 'es';

export type ScRegion =
  | 'All'
  | 'Upstate'
  | 'Midlands'
  | 'Pee Dee'
  | 'Lowcountry';

export type ScRegionName = Exclude<ScRegion, 'All'>;

export const CORE_TOPICS = [
  'Zoning',
  'Affordable Housing',
  'Transit',
  'Public Safety',
  'Neighborhood Grants',
] as const;

export const CORE_NEIGHBORHOODS = [
  'Eau Claire',
  'Five Points',
  'Rosewood',
  'Shandon',
  'West Greenville',
  'Nicholtown',
  'Greer',
] as const;

export interface RawAgendaRow {
  meeting_date?: string;
  municipality?: string;
  body?: string;
  neighborhood_tags?: string;
  topic?: string;
  title_plain?: string;
  summary_en?: string;
  summary_es?: string;
  pros_cons?: string;
  contact_email?: string;
  source_url?: string;
}

export interface AgendaItem {
  id: string;
  meetingDate: string;
  municipality: string;
  body: string;
  neighborhoodTags: string[];
  topic: string;
  titlePlain: string;
  summaryEn: string;
  summaryEs: string;
  prosCons: string;
  contactEmail: string;
  sourceUrl: string;
}

export type FeedSourceKind = 'live' | 'fallback';

export interface AgendaFeedResult {
  items: AgendaItem[];
  sourceKind: FeedSourceKind;
  sourceLabel: string;
  lastUpdated: string;
  fallbackReason?: string;
}
