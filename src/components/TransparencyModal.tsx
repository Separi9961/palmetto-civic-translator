import { useEffect, useRef } from 'react';
import {
  REGIONAL_PORTALS,
  SC_REGIONS,
  TIER2_PORTALS,
} from '../data/config';
import type { Translations } from '../i18n/useI18n';
import type { FeedSourceKind, Language } from '../types/agenda';

interface TransparencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  sourceKind: FeedSourceKind;
  formattedTimestamp: string;
  language: Language;
  t: Translations;
}

export function TransparencyModal({
  isOpen,
  onClose,
  sourceKind,
  formattedTimestamp,
  t,
}: TransparencyModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="transparency-modal-title"
      >
        <div className="modal-header">
          <h2 id="transparency-modal-title" className="modal-title">
            {t.modal.title}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="modal-close-btn"
            onClick={onClose}
          >
            {t.modal.close}
          </button>
        </div>

        <div className="modal-section">
          <h3>{t.modal.processHeading}</h3>
          <p>{t.modal.processBody}</p>
          <div className="tier-list">
            <div className="tier-box">
              <h4>{t.modal.tier1Heading}</h4>
              <p>{t.modal.tier1Body}</p>
            </div>
            <div className="tier-box">
              <h4>{t.modal.tier2Heading}</h4>
              <p>{t.modal.tier2Body}</p>
              <ul className="portal-links">
                <li>
                  <a
                    href={TIER2_PORTALS.scPublicNotices}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.modal.scPublicNoticesLink}
                  </a>
                </li>
                <li>
                  <a
                    href={TIER2_PORTALS.scacClerksDirectory}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t.modal.scacDirectoryLink}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="modal-section">
          <h3>{t.modal.portalsHeading}</h3>
          <p>{t.modal.portalsBody}</p>
          <div className="regional-portals-grid">
            {SC_REGIONS.map((region) => (
              <div key={region} className="regional-portal-group">
                <h4>{t.regions[region]}</h4>
                <ul className="portal-links">
                  {REGIONAL_PORTALS[region].map((portal) => (
                    <li key={portal.url}>
                      <a
                        href={portal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {portal.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-section modal-status-box">
          <h3>{t.modal.statusHeading}</h3>
          <p>
            {sourceKind === 'live' ? t.feedBannerLive : t.feedBannerFallback}
          </p>
          <p>
            <strong>{t.lastUpdatedLabel}</strong> {formattedTimestamp}
          </p>
        </div>

        <p className="privacy-callout">{t.modal.privacyNote}</p>
      </div>
    </div>
  );
}
