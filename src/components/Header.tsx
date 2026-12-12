import type { RefObject } from 'react';
import type { Translations } from '../i18n/useI18n';
import type { Language } from '../types/agenda';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenModal: () => void;
  modalTriggerRef: RefObject<HTMLButtonElement>;
  t: Translations;
}

export function Header({
  language,
  onLanguageChange,
  onOpenModal,
  modalTriggerRef,
  t,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand-lockup">
          <div className="brand-emblem" aria-hidden="true">
            <svg
              width="30"
              height="30"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M16 28V12M16 12C13 9 8 8 4 10C7 12 10 14 14 14M16 12C19 9 24 8 28 10C25 12 22 14 18 14M16 12C13 6 10 4 7 4C9 7 12 10 15 12M16 12C19 6 22 4 25 4C23 7 20 10 17 12"
                stroke="#FCD34D"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9 5.5C6.5 6.5 5.5 9 6.5 11.2"
                stroke="#FFFFFF"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">{t.appTitle}</h1>
            <p className="brand-tagline">{t.appTagline}</p>
          </div>
        </div>

        <div className="header-actions">
          <div
            className="lang-toggle"
            role="group"
            aria-label={t.languageToggleLabel}
          >
            <button
              type="button"
              className="lang-btn"
              aria-pressed={language === 'en'}
              onClick={() => onLanguageChange('en')}
            >
              {t.languageEnglish}
            </button>
            <button
              type="button"
              className="lang-btn"
              aria-pressed={language === 'es'}
              onClick={() => onLanguageChange('es')}
            >
              {t.languageSpanish}
            </button>
          </div>

          <button
            ref={modalTriggerRef}
            type="button"
            className="info-trigger-btn"
            onClick={onOpenModal}
          >
            <span aria-hidden="true">i</span>
            <span>{t.howDataWorksBtn}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
