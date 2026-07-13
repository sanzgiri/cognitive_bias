'use client';

import Link from 'next/link';
import { useDeferredValue, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { filterBiases, splitTags } from '../lib/filterBiases';

export default function BiasExplorer({ biases }) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [domain, setDomain] = useState(searchParams.get('domain') || 'all');
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const categories = useMemo(
    () => [...new Set(biases.map((bias) => bias.category).filter(Boolean))].sort(),
    [biases],
  );
  const domains = useMemo(
    () => [...new Set(biases.flatMap((bias) => splitTags(bias.domain_tags)))].sort(),
    [biases],
  );

  const filtered = useMemo(
    () => filterBiases(biases, { query: deferredQuery, category, domain }),
    [biases, category, deferredQuery, domain],
  );

  const grouped = useMemo(() => {
    return filtered.reduce((groups, bias) => {
      const key = bias.category || 'Uncategorized';
      (groups[key] ||= []).push(bias);
      return groups;
    }, {});
  }, [filtered]);

  function reset() {
    setQuery('');
    setCategory('all');
    setDomain('all');
  }

  return (
    <>
      <section className="search-panel" aria-labelledby="explore-heading">
        <div className="search-panel-heading">
          <div>
            <p className="eyebrow">Explore the collection</p>
            <h2 id="explore-heading">Find a cognitive bias</h2>
          </div>
          <p className="result-count" aria-live="polite">
            {filtered.length} of {biases.length} biases
          </p>
        </div>

        <div className="search-controls">
          <label className="search-field">
            <span>Search</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try “memory”, “anchoring”, or “finance”"
            />
          </label>
          <label>
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="all">All categories</option>
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span>Domain</span>
            <select value={domain} onChange={(event) => setDomain(event.target.value)}>
              <option value="all">All domains</option>
              {domains.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>

        {(query || category !== 'all' || domain !== 'all') && (
          <button type="button" className="text-button" onClick={reset}>Clear filters</button>
        )}
      </section>

      {filtered.length === 0 ? (
        <section className="empty-state">
          <h2>No biases match those filters.</h2>
          <p>Try a broader term or clear one of the filters.</p>
          <button type="button" className="button-link" onClick={reset}>Clear filters</button>
        </section>
      ) : (
        <div className="bias-groups">
          {Object.keys(grouped).sort().map((group) => (
            <section key={group} className="category-section">
              <div className="section-heading">
                <h2>{group}</h2>
                <span>{grouped[group].length}</span>
              </div>
              <div className="grid">
                {grouped[group].map((bias) => (
                  <Link href={`/${bias.id}`} key={bias.id} className="card">
                    <p className="subtitle">{bias.subcategory || 'General'}</p>
                    <h3>{bias.title}</h3>
                    <p className="description">{bias.short_definition}</p>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
