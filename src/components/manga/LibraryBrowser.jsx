'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/ui/Pagination';
import MangaCard from './MangaCard';
import { apiFetch } from '@/lib/client/api';
import { LIBRARY_PAGE_SIZE, LIBRARY_SORTS } from '@/lib/constants';

const LETTERS = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

function toQueryString(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.genre) params.set('genre', filters.genre);
  if (filters.letter) params.set('letter', filters.letter);
  if (filters.sort !== 'latest') params.set('sort', filters.sort);
  if (filters.page > 1) params.set('page', String(filters.page));
  return params.toString();
}

export default function LibraryBrowser({ initial, initialFilters, genres, syncUrl = false }) {
  const [filters, setFilters] = useState(initialFilters);
  const [searchText, setSearchText] = useState(initialFilters.q);
  const [result, setResult] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const topRef = useRef(null);
  const isFirstRun = useRef(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      const q = searchText.trim();
      setFilters((current) => (current.q === q ? current : { ...current, q, page: 1 }));
    }, 350);
    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return undefined;
    }
    const controller = new AbortController();
    const query = toQueryString(filters);
    setLoading(true);
    setError('');

    apiFetch(`/api/manga?${query}&limit=${LIBRARY_PAGE_SIZE}`, { signal: controller.signal })
      .then((data) => {
        setResult(data);
        if (syncUrl) window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError('Could not load the library. Please try again.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [filters, syncUrl]);

  function change(patch, { scroll = false } = {}) {
    setFilters((current) => ({ ...current, page: 1, ...patch }));
    if (scroll) topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function goToPage(page) {
    setFilters((current) => ({ ...current, page }));
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div ref={topRef} className="scroll-mt-20">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
          <input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search by title or author"
            aria-label="Search the library"
            className="field pl-9"
          />
        </div>
        <select
          value={filters.sort}
          onChange={(event) => change({ sort: event.target.value })}
          aria-label="Sort manga"
          className="field sm:w-48"
        >
          {LIBRARY_SORTS.map((sort) => (
            <option key={sort.value} value={sort.value}>
              {sort.label}
            </option>
          ))}
        </select>
      </div>

      {genres.length > 0 && (
        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <button type="button" onClick={() => change({ genre: undefined })} className={`chip ${!filters.genre ? 'chip-active' : ''}`}>
            All genres
          </button>
          {genres.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => change({ genre: filters.genre === genre ? undefined : genre })}
              className={`chip ${filters.genre === genre ? 'chip-active' : ''}`}
            >
              {genre}
            </button>
          ))}
        </div>
      )}

      <div className="no-scrollbar -mx-4 mt-3 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0" aria-label="Filter by first letter">
        {LETTERS.map((letter) => (
          <button
            key={letter}
            type="button"
            onClick={() => change({ letter: filters.letter === letter ? undefined : letter })}
            aria-pressed={filters.letter === letter}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded text-sm font-semibold transition-colors ${
              filters.letter === letter ? 'bg-accent text-ink' : 'text-dim hover:bg-raised hover:text-fg'
            }`}
          >
            {letter}
          </button>
        ))}
      </div>

      <div className="relative mt-6 min-h-48">
        {error && <p className="mb-4 rounded border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

        {result.items.length === 0 && !loading ? (
          <EmptyState icon="search" title="Nothing matches">
            Try a different spelling, or clear the genre and letter filters.
          </EmptyState>
        ) : (
          <div
            className={`grid grid-cols-3 gap-x-3 gap-y-5 transition-opacity sm:grid-cols-4 sm:gap-x-4 md:grid-cols-5 lg:grid-cols-6 ${
              loading ? 'opacity-40' : ''
            }`}
          >
            {result.items.map((manga) => (
              <MangaCard key={manga._id} manga={manga} />
            ))}
          </div>
        )}

        {loading && <Spinner className="absolute left-1/2 top-16 -translate-x-1/2" size={28} />}
      </div>

      <Pagination page={result.page} pages={result.pages} onChange={goToPage} />
      <p className="mt-3 text-center text-xs text-dim">{result.total} manga</p>
    </div>
  );
}
