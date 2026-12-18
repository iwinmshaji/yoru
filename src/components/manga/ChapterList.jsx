'use client';

import Link from 'next/link';
import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import EmptyState from '@/components/ui/EmptyState';
import { useProgressMap } from '@/lib/client/reader-data';
import { formatChapter, timeAgo } from '@/lib/text';

const CHUNK = 100;

export default function ChapterList({ slug, chapters }) {
  const [newestFirst, setNewestFirst] = useState(true);
  const [visible, setVisible] = useState(CHUNK);
  const progress = useProgressMap()[slug];

  if (chapters.length === 0) {
    return (
      <EmptyState icon="layers" title="No chapters yet">
        New chapters will appear here as soon as they are published.
      </EmptyState>
    );
  }

  const ordered = newestFirst ? [...chapters].reverse() : chapters;
  const read = new Set(progress?.read ?? []);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-3xl font-semibold leading-none">Chapters</h2>
        <button
          type="button"
          onClick={() => setNewestFirst((value) => !value)}
          className="btn btn-ghost btn-sm"
          aria-label={newestFirst ? 'Sorted newest first. Switch to oldest first' : 'Sorted oldest first. Switch to newest first'}
        >
          <Icon name="sort" size={16} />
          {newestFirst ? 'Newest first' : 'Oldest first'}
        </button>
      </div>

      <ul className="divide-y divide-line rounded-lg border border-line bg-panel">
        {ordered.slice(0, visible).map((chapter) => (
          <li key={chapter._id}>
            <Link
              href={`/read/${slug}/${chapter.chapterNumber}`}
              className={`flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-raised ${
                read.has(chapter.chapterNumber) ? 'text-dim' : ''
              }`}
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{formatChapter(chapter.chapterNumber)}</span>
                {chapter.chapterTitle && <span className="block truncate text-sm text-dim">{chapter.chapterTitle}</span>}
              </span>
              {read.has(chapter.chapterNumber) && <Icon name="check" size={16} className="text-teal" />}
              <span className="shrink-0 text-xs text-dim" suppressHydrationWarning>
                {timeAgo(chapter.publishedAt)}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {visible < ordered.length && (
        <button type="button" onClick={() => setVisible((count) => count + CHUNK)} className="btn btn-ghost mt-3 w-full">
          Show more ({ordered.length - visible} left)
        </button>
      )}
    </div>
  );
}
