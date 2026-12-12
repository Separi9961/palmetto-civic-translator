import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AgendaGrid } from './components/AgendaGrid';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { TransparencyModal } from './components/TransparencyModal';
import { loadAgendaFeed } from './data/agendaService';
import { useI18n } from './i18n/useI18n';
import type { AgendaFeedResult, ScRegion } from './types/agenda';
import {
  filterAgendaItems,
  getAvailableJurisdictions,
  getAvailableNeighborhoods,
  getAvailableTopics,
} from './utils/filters';

function formatTimestamp(isoString: string, language: 'en' | 'es'): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat(language === 'es' ? 'es-US' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function App() {
  const { language, setLanguage, t } = useI18n();
  const [feed, setFeed] = useState<AgendaFeedResult>({
    items: [],
    sourceKind: 'fallback',
    sourceLabel: 'sample-agendas.json',
    lastUpdated: '',
  });
  const [loading, setLoading] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState<ScRegion>('All');
  const [selectedJurisdiction, setSelectedJurisdiction] =
    useState<string>('All');
  const [selectedNeighborhoods, setSelectedNeighborhoods] = useState<string[]>(
    []
  );
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const modalTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;

    loadAgendaFeed()
      .then((result) => {
        if (active) {
          setFeed(result);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const availableJurisdictions = useMemo(
    () => getAvailableJurisdictions(feed.items, selectedRegion),
    [feed.items, selectedRegion]
  );

  const availableNeighborhoods = useMemo(
    () =>
      getAvailableNeighborhoods(
        feed.items,
        selectedRegion,
        selectedJurisdiction
      ),
    [feed.items, selectedRegion, selectedJurisdiction]
  );

  const availableTopics = useMemo(
    () => getAvailableTopics(feed.items),
    [feed.items]
  );

  const handleSelectRegion = useCallback(
    (region: ScRegion) => {
      setSelectedRegion(region);

      const nextJurisdictions = getAvailableJurisdictions(feed.items, region);
      const nextJurisdiction = nextJurisdictions.includes(selectedJurisdiction)
        ? selectedJurisdiction
        : 'All';
      setSelectedJurisdiction(nextJurisdiction);

      const nextNeighborhoods = new Set(
        getAvailableNeighborhoods(feed.items, region, nextJurisdiction).map(
          (n) => n.toLowerCase()
        )
      );
      setSelectedNeighborhoods((prev) =>
        prev.filter((tag) => nextNeighborhoods.has(tag.toLowerCase()))
      );
    },
    [feed.items, selectedJurisdiction]
  );

  const handleSelectJurisdiction = useCallback(
    (jurisdiction: string) => {
      setSelectedJurisdiction(jurisdiction);

      const nextNeighborhoods = new Set(
        getAvailableNeighborhoods(feed.items, selectedRegion, jurisdiction).map(
          (n) => n.toLowerCase()
        )
      );
      setSelectedNeighborhoods((prev) =>
        prev.filter((tag) => nextNeighborhoods.has(tag.toLowerCase()))
      );
    },
    [feed.items, selectedRegion]
  );

  const handleToggleNeighborhood = useCallback((neighborhood: string) => {
    setSelectedNeighborhoods((prev) =>
      prev.includes(neighborhood)
        ? prev.filter((item) => item !== neighborhood)
        : [...prev, neighborhood]
    );
  }, []);

  const handleToggleTopic = useCallback((topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic)
        ? prev.filter((item) => item !== topic)
        : [...prev, topic]
    );
  }, []);

  const handleClearFilters = useCallback(() => {
    setSelectedRegion('All');
    setSelectedJurisdiction('All');
    setSelectedNeighborhoods([]);
    setSelectedTopics([]);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    modalTriggerRef.current?.focus();
  }, []);

  const filteredItems = useMemo(
    () =>
      filterAgendaItems(feed.items, {
        region: selectedRegion,
        jurisdiction: selectedJurisdiction,
        neighborhoods: selectedNeighborhoods,
        topics: selectedTopics,
      }),
    [
      feed.items,
      selectedRegion,
      selectedJurisdiction,
      selectedNeighborhoods,
      selectedTopics,
    ]
  );

  const formattedTimestamp = formatTimestamp(feed.lastUpdated, language);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        {t.skipToMain}
      </a>

      <Header
        language={language}
        onLanguageChange={setLanguage}
        onOpenModal={() => setIsModalOpen(true)}
        modalTriggerRef={modalTriggerRef}
        t={t}
      />

      <div className="source-ribbon">
        <div className="container source-ribbon-inner">
          <span className="source-status">
            <span
              className={`status-dot ${
                feed.sourceKind === 'live'
                  ? 'status-dot--live'
                  : 'status-dot--fallback'
              }`}
              aria-hidden="true"
            />
            <span>
              {feed.sourceKind === 'live'
                ? t.feedBannerLive
                : t.feedBannerFallback}
            </span>
          </span>
          {formattedTimestamp && (
            <span className="source-timestamp">
              {t.lastUpdatedLabel} {formattedTimestamp}
            </span>
          )}
        </div>
      </div>

      <main id="main-content" className="main-content container">
        <FilterBar
          selectedRegion={selectedRegion}
          onSelectRegion={handleSelectRegion}
          availableJurisdictions={availableJurisdictions}
          selectedJurisdiction={selectedJurisdiction}
          onSelectJurisdiction={handleSelectJurisdiction}
          availableNeighborhoods={availableNeighborhoods}
          selectedNeighborhoods={selectedNeighborhoods}
          onToggleNeighborhood={handleToggleNeighborhood}
          availableTopics={availableTopics}
          selectedTopics={selectedTopics}
          onToggleTopic={handleToggleTopic}
          onClearFilters={handleClearFilters}
          visibleCount={filteredItems.length}
          totalCount={feed.items.length}
          t={t}
        />

        <AgendaGrid
          items={filteredItems}
          loading={loading}
          language={language}
          t={t}
        />
      </main>

      <Footer
        sourceKind={feed.sourceKind}
        formattedTimestamp={formattedTimestamp}
        onOpenModal={() => setIsModalOpen(true)}
        t={t}
      />

      <TransparencyModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        sourceKind={feed.sourceKind}
        formattedTimestamp={formattedTimestamp}
        language={language}
        t={t}
      />
    </div>
  );
}

export default App;
