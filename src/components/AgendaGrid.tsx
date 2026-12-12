import type { Translations } from '../i18n/useI18n';
import type { AgendaItem, Language } from '../types/agenda';
import { AgendaCard } from './AgendaCard';

interface AgendaGridProps {
  items: AgendaItem[];
  loading: boolean;
  language: Language;
  t: Translations;
}

export function AgendaGrid({ items, loading, language, t }: AgendaGridProps) {
  if (loading) {
    return (
      <div className="status-card" role="status" aria-live="polite">
        <p>{t.loadingAgendas}</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="status-card" role="status" aria-live="polite">
        <h2>{t.noResultsTitle}</h2>
        <p>{t.noResultsBody}</p>
      </div>
    );
  }

  return (
    <section aria-label={t.appTitle}>
      <div className="agenda-grid">
        {items.map((item) => (
          <AgendaCard key={item.id} item={item} language={language} t={t} />
        ))}
      </div>
    </section>
  );
}
