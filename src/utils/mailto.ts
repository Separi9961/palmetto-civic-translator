import type { Translations } from '../i18n/useI18n';
import type { AgendaItem } from '../types/agenda';
import { sanitizeEmailAddress, sanitizeHttpsUrl } from './validation';

export type PublicCommentAction =
  | { kind: 'mailto'; href: string }
  | { kind: 'portal'; href: string }
  | { kind: 'none' };

/**
 * Checks whether a contact_email value is a valid https:// web portal URL.
 */
export function isWebPortalUrl(value: string): boolean {
  return sanitizeHttpsUrl(value) !== '';
}

/**
 * Builds a pre-filled mailto: URL for an agenda item using the exact subject format
 * required by SPEC.md: "Public Comment: [title_plain] ([meeting_date])".
 */
export function buildPublicCommentMailto(
  item: AgendaItem,
  t: Translations
): string {
  const recipient = sanitizeEmailAddress(item.contactEmail);
  if (!recipient) {
    return '';
  }

  const subject = `${t.mailto.subjectPrefix} ${item.titlePlain} (${item.meetingDate})`;
  const bodyLines = [
    `${t.mailto.greeting} ${item.body || item.municipality},`,
    '',
    t.mailto.opening,
    `${t.mailto.itemLabel} ${item.titlePlain}`,
    `${t.mailto.dateLabel} ${item.meetingDate}`,
    '',
    t.mailto.commentPrompt,
    '',
    t.mailto.closing,
    '',
    t.mailto.signOff,
    t.mailto.namePlaceholder,
  ];

  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(bodyLines.join('\n'));

  return `mailto:${encodeURIComponent(recipient)}?subject=${encodedSubject}&body=${encodedBody}`;
}

/**
 * Resolves whether an agenda item's contact_email column represents a valid email
 * address (mailto:) or a strict https:// official web comment portal.
 */
export function resolvePublicCommentAction(
  item: AgendaItem,
  t: Translations
): PublicCommentAction {
  const portalUrl = sanitizeHttpsUrl(item.contactEmail);
  if (portalUrl) {
    return { kind: 'portal', href: portalUrl };
  }

  const email = sanitizeEmailAddress(item.contactEmail);
  if (email) {
    return { kind: 'mailto', href: buildPublicCommentMailto(item, t) };
  }

  return { kind: 'none' };
}
