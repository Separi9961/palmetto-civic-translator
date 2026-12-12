import type { Translations } from '../i18n/useI18n';
import type { ScRegion } from '../types/agenda';

const REGIONS: ScRegion[] = [
  'All',
  'Upstate',
  'Midlands',
  'Pee Dee',
  'Lowcountry',
];

interface FilterBarProps {
  selectedRegion: ScRegion;
  onSelectRegion: (region: ScRegion) => void;
  availableJurisdictions: string[];
  selectedJurisdiction: string;
  onSelectJurisdiction: (jurisdiction: string) => void;
  availableNeighborhoods: string[];
  selectedNeighborhoods: string[];
  onToggleNeighborhood: (neighborhood: string) => void;
  availableTopics: string[];
  selectedTopics: string[];
  onToggleTopic: (topic: string) => void;
  onClearFilters: () => void;
  visibleCount: number;
  totalCount: number;
  t: Translations;
}

export function FilterBar({
  selectedRegion,
  onSelectRegion,
  availableJurisdictions,
  selectedJurisdiction,
  onSelectJurisdiction,
  availableNeighborhoods,
  selectedNeighborhoods,
  onToggleNeighborhood,
  availableTopics,
  selectedTopics,
  onToggleTopic,
  onClearFilters,
  visibleCount,
  totalCount,
  t,
}: FilterBarProps) {
  const hasActiveFilters =
    selectedRegion !== 'All' ||
    selectedJurisdiction !== 'All' ||
    selectedNeighborhoods.length > 0 ||
    selectedTopics.length > 0;

  const countText = t.showingCount
    .replace('{count}', String(visibleCount))
    .replace('{total}', String(totalCount));

  const allJurisdictionsLabel =
    selectedRegion === 'All'
      ? t.allJurisdictions
      : t.allInRegion.replace('{region}', t.regions[selectedRegion]);

  return (
    <>
      <nav className="region-nav" aria-label={t.regionNavLabel}>
        <ul className="region-list">
          {REGIONS.map((region) => (
            <li key={region}>
              <button
                type="button"
                className="region-btn"
                aria-pressed={selectedRegion === region}
                onClick={() => onSelectRegion(region)}
              >
                {t.regions[region]}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <section className="filter-panel" aria-labelledby="filter-section-heading">
        <div className="filter-header">
          <h2 id="filter-section-heading" className="filter-heading">
            {t.filtersHeading}
          </h2>
          <div className="filter-meta">
            <p className="result-count" role="status" aria-live="polite">
              {countText}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                className="clear-filters-btn"
                onClick={onClearFilters}
              >
                {t.clearFilters}
              </button>
            )}
          </div>
        </div>

        <div className="filter-groups">
          <div className="jurisdiction-group">
            <label htmlFor="jurisdiction-select" className="filter-group-label">
              {t.jurisdictionLabel}
            </label>
            <select
              id="jurisdiction-select"
              className="jurisdiction-select"
              value={selectedJurisdiction}
              onChange={(event) => onSelectJurisdiction(event.target.value)}
            >
              <option value="All">{allJurisdictionsLabel}</option>
              {availableJurisdictions.map((jurisdiction) => (
                <option key={jurisdiction} value={jurisdiction}>
                  {jurisdiction}
                </option>
              ))}
            </select>
          </div>

          {availableNeighborhoods.length > 0 && (
            <div>
              <span id="neighborhoods-group-label" className="filter-group-label">
                {t.neighborhoodsLabel}
              </span>
              <div
                className="chip-row"
                role="group"
                aria-labelledby="neighborhoods-group-label"
              >
                {availableNeighborhoods.map((neighborhood) => {
                  const active = selectedNeighborhoods.includes(neighborhood);
                  return (
                    <button
                      key={neighborhood}
                      type="button"
                      className="filter-chip"
                      aria-pressed={active}
                      onClick={() => onToggleNeighborhood(neighborhood)}
                    >
                      {neighborhood}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <span id="topics-group-label" className="filter-group-label">
              {t.topicsLabel}
            </span>
            <div
              className="chip-row"
              role="group"
              aria-labelledby="topics-group-label"
            >
              {availableTopics.map((topic) => {
                const active = selectedTopics.includes(topic);
                const label =
                  t.topicNames[topic as keyof typeof t.topicNames] ?? topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    className="filter-chip"
                    aria-pressed={active}
                    onClick={() => onToggleTopic(topic)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
