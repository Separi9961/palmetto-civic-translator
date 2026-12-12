import type { Translations } from '../i18n/useI18n';
import type { FeedSourceKind } from '../types/agenda';

interface FooterProps {
  sourceKind: FeedSourceKind;
  formattedTimestamp: string;
  onOpenModal: () => void;
  t: Translations;
}

export function Footer({
  sourceKind,
  formattedTimestamp,
  onOpenModal,
  t,
}: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p>{t.footer.sourceNote}</p>
        <p>
          {sourceKind === 'live' ? t.feedBannerLive : t.feedBannerFallback} ·{' '}
          <strong>{t.lastUpdatedLabel}</strong> {formattedTimestamp}
        </p>
        <p>{t.footer.accessibilityNote}</p>
        <button
          type="button"
          className="footer-link-btn"
          onClick={onOpenModal}
        >
          {t.howDataWorksBtn}
        </button>
      </div>
    </footer>
  );
}
