'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import MangaCard from '@/components/manga/MangaCard';
import EmptyState from '@/components/ui/EmptyState';
import Spinner from '@/components/ui/Spinner';
import { apiFetch } from '@/lib/client/api';
import { useFavorites } from '@/lib/client/reader-data';

export default function FavoritesPage() {
  const { slugs } = useFavorites();
  const key = slugs.join(',');
  const [state, setState] = useState({ key: null, items: [], failed: false });

  useEffect(() => {
    if (!key) return undefined;
    const controller = new AbortController();
    apiFetch(`/api/manga/by-slugs?slugs=${encodeURIComponent(key)}`, { signal: controller.signal })
      .then((data) => setState({ key, items: data.items, failed: false }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ key, items: [], failed: true });
      });
    return () => controller.abort();
  }, [key]);

  const loading = key && state.key !== key;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-5">
      <h1 className="mb-6 font-display text-4xl font-semibold">Favorites</h1>
      {!key && (
        <EmptyState icon="heart" title="No favorites yet">
          Tap Favorite on any manga page and it will be kept here, on this device.{' '}
          <Link href="/library" className="text-accent hover:underline">
            Browse the library
          </Link>
        </EmptyState>
      )}
      {loading && <Spinner className="mx-auto block" size={28} />}
      {state.failed && <p className="text-sm text-danger">Could not load your favorites. Please try again.</p>}
      {!loading && key && (
        <div className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 sm:gap-x-4 md:grid-cols-5 lg:grid-cols-6">
          {state.items.map((manga) => (
            <MangaCard key={manga._id} manga={manga} />
          ))}
        </div>
      )}
    </div>
  );
}
