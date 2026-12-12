import type { Translations } from '../i18n/useI18n';
import type { AgendaItem, Language } from '../types/agenda';
import { getRegionForJurisdiction } from '../utils/filters';
import { resolvePublicCommentAction } from '../utils/mailto';

interface AgendaCardProps {
  item: AgendaItem;
  language: Language;
  t: Translations;
}

function getCardVariant(municipality: string): string {
  const region = getRegionForJurisdiction(municipality);
  if (region === 'Upstate') return 'upstate';
  if (region === 'Midlands') return 'midlands';
  if (region === 'Pee Dee') return 'pee-dee';
  if (region === 'Lowcountry') return 'lowcountry';
  return 'midlands';
}

function formatMeetingDate(dateStr: string, language: Language): string {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return dateStr;
  }
  return new Intl.DateTimeFormat(language === 'es' ? 'es-US' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
}

export function AgendaCard({ item, language, t }: AgendaCardProps) {
  const variant = getCardVariant(item.municipality);
  const summary = language === 'es' ? item.summaryEs : item.summaryEn;
  const formattedDate = formatMeetingDate(item.meetingDate, language);
  const topicLabel =
    t.topicNames[item.topic as keyof typeof t.topicNames] ?? item.topic;
  const commentAction = resolvePublicCommentAction(item, t);
  const dateForAria = item.meetingDate || formattedDate;
  const draftAriaLabel = t.card.draftCommentAria
    .replace('{title}', item.titlePlain)
    .replace('{date}', dateForAria);
  const portalAriaLabel = t.card.openCommentFormAria
    .replace('{title}', item.titlePlain)
    .replace('{date}', dateForAria);
  const portalHintId = `comment-portal-hint-${item.id}`;

  return (
    <article className={`agenda-card agenda-card--${variant}`}>
      <div>
        <div className="card-top-meta">
          <span className={`muni-badge muni-badge--${variant}`}>
            {item.municipality}
          </span>
          {formattedDate && (
            <time className="meeting-date" dateTime={item.meetingDate}>
              {formattedDate}
            </time>
          )}
        </div>

        {item.body && <p className="card-body-name">{item.body}</p>}

        <h3 className="card-title">{item.titlePlain}</h3>

        <div className="card-tags">
          {item.topic && <span className="topic-pill">{topicLabel}</span>}
          {item.neighborhoodTags.map((tag) => (
            <span key={tag} className="neighborhood-pill">
              {tag}
            </span>
          ))}
        </div>

        <p className="card-summary">{summary}</p>

        {item.prosCons && (
          <div className="pros-cons-box">
            <h4 className="pros-cons-heading">{t.card.prosConsHeading}</h4>
            <p className="pros-cons-text">{item.prosCons}</p>
          </div>
        )}
      </div>

      <div className="card-footer">
        {item.sourceUrl && (
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="source-link"
          >
            {t.card.officialSource}
          </a>
        )}

        {commentAction.kind === 'mailto' && (
          <a
            href={commentAction.href}
            className="draft-comment-btn"
            aria-label={draftAriaLabel}
          >
            {t.card.draftComment}
          </a>
        )}

        {commentAction.kind === 'portal' && (
          <div className="comment-portal-action">
            <a
              href={commentAction.href}
              target="_blank"
              rel="noopener noreferrer"
              className="draft-comment-btn draft-comment-btn--portal"
              aria-label={portalAriaLabel}
              aria-describedby={portalHintId}
            >
              <span>{t.card.openCommentForm}</span>
              <span aria-hidden="true">↗</span>
            </a>
            <p id={portalHintId} className="comment-portal-hint">
              {t.card.commentPortalHint}
            </p>
          </div>
        )}

        {commentAction.kind === 'none' && (
          <p className="no-email-note">{t.card.noEmailNotice}</p>
        )}
      </div>
    </article>
  );
}
