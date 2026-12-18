'use client';

import Link from 'next/link';
import { useState } from 'react';
import EmptyState from '@/components/ui/EmptyState';
import Icon from '@/components/ui/Icon';
import { coverSrcSet, coverUrl } from '@/lib/image';

export default function MangaPicker({ options }) {
  const [query, setQuery] = useState('');
  const shown = options.filter((manga) => manga.title.toLowerCase().includes(query.trim().toLowerCase()));

  if (options.length === 0) {
    return (
      <EmptyState icon="book" title="Create a manga first">
        Chapters belong to a manga. Create the manga once, then add as many chapters as you like.
        <div className="mt-4">
          <Link href="/admin/manga/new" className="btn btn-primary">
            Add manga
          </Link>
        </div>
      </EmptyState>
    );
  }

  return (
    <div>
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your manga" aria-label="Search your manga" className="field mb-4 max-w-md" />
      <ul className="grid gap-3 sm:grid-cols-2">
        {shown.map((manga) => (
          <li key={manga._id}>
            <Link
              href={`/admin/manga/${manga._id}/chapters/new`}
              className="flex items-center gap-3 rounded-lg border border-line bg-panel p-3 transition-colors hover:border-accent"
            >
              <img
                src={coverUrl(manga.coverImage.url, 96)}
                srcSet={coverSrcSet(manga.coverImage.url, 96)}
                alt=""
                width="48"
                height="72"
                className="h-[72px] w-12 shrink-0 rounded-sm bg-raised object-cover"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{manga.title}</span>
                <span className="block text-sm text-dim">{manga.chapterCount} published chapters</span>
              </span>
              <Icon name="plus" className="text-accent" />
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="mt-4 text-sm text-dim">No manga matches “{query}”.</p>}
    </div>
  );
}
