'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import Spinner from '@/components/ui/Spinner';
import { apiFetch } from '@/lib/client/api';
import { coverSrcSet, coverUrl } from '@/lib/image';

export default function SearchBox() {
  const router = useRouter();
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return undefined;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiFetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal });
        setResults(data.items);
      } catch (error) {
        if (error.name !== 'AbortError') setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function closeOnOutside(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  function openSearch() {
    setOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function submit(event) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    router.push(`/library?q=${encodeURIComponent(trimmed)}`);
  }

  const showPanel = open && query.trim().length > 0;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={openSearch}
        className="flex h-11 w-11 items-center justify-center rounded text-fg hover:bg-raised md:hidden"
        aria-label="Search"
      >
        <Icon name="search" />
      </button>

      <form
        onSubmit={submit}
        role="search"
        className={
          open
            ? 'fixed inset-x-0 top-0 z-50 flex h-14 items-center gap-2 bg-base px-3 md:static md:h-auto md:bg-transparent md:p-0'
            : 'hidden md:block'
        }
      >
        <div className="relative w-full md:w-72 lg:w-80">
          <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setOpen(true)}
            placeholder="Search title or author"
            aria-label="Search manga by title or author"
            autoComplete="off"
            className="field h-10 pl-9 pr-9"
          />
          {loading && <Spinner size={16} className="absolute right-3 top-1/2 -translate-y-1/2" />}
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded text-fg md:hidden"
          aria-label="Close search"
        >
          <Icon name="close" />
        </button>
      </form>

      {showPanel && (
        <div className="fixed inset-x-0 top-14 z-50 max-h-[70dvh] overflow-y-auto border-y border-line bg-panel md:absolute md:inset-x-auto md:right-0 md:top-full md:mt-2 md:w-96 md:rounded-lg md:border">
          {results.length === 0 && !loading && <p className="px-4 py-6 text-center text-sm text-dim">No manga found</p>}
          <ul>
            {results.map((manga) => (
              <li key={manga._id}>
                <Link
                  href={`/manga/${manga.slug}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-raised"
                >
                  <img
                    src={coverUrl(manga.coverImage.url, 96)}
                    srcSet={coverSrcSet(manga.coverImage.url, 96)}
                    alt=""
                    width="40"
                    height="60"
                    className="h-[60px] w-10 shrink-0 rounded-sm bg-raised object-cover"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{manga.title}</span>
                    <span className="block truncate text-sm text-dim">{manga.author}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {results.length > 0 && (
            <button type="button" onClick={submit} className="w-full border-t border-line px-4 py-3 text-left text-sm text-accent hover:bg-raised">
              See all results for “{query.trim()}”
            </button>
          )}
        </div>
      )}
    </div>
  );
}
