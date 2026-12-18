'use client';

import Link from 'next/link';
import EmptyState from '@/components/ui/EmptyState';
import Icon from '@/components/ui/Icon';
import { useHistory } from '@/lib/client/reader-data';
import { coverSrcSet, coverUrl } from '@/lib/image';
import { formatChapter, timeAgo } from '@/lib/text';

export default function HistoryPage() {
  const { entries, clear, remove } = useHistory();

  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-5">
      <div className="mb-6 flex items-end justify-between">
        <h1 className="font-display text-4xl font-semibold">Reading history</h1>
        {entries.length > 0 && (
          <button type="button" onClick={clear} className="btn btn-ghost btn-sm">
            Clear all
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <EmptyState icon="history" title="Nothing read yet">
          Chapters you open are listed here so you can pick up where you stopped. History never leaves this device.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-panel">
          {entries.map((entry) => (
            <li key={entry.slug} className="flex items-center gap-3 p-3">
              <Link href={`/read/${entry.slug}/${entry.chapterNumber}`} className="flex min-w-0 flex-1 items-center gap-3">
                <img
                  src={coverUrl(entry.cover, 96)}
                  srcSet={coverSrcSet(entry.cover, 96)}
                  alt=""
                  width="48"
                  height="72"
                  loading="lazy"
                  className="h-[72px] w-12 shrink-0 rounded-sm bg-raised object-cover"
                />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{entry.title}</span>
                  <span className="block text-sm text-dim">
                    {formatChapter(entry.chapterNumber)} · page {entry.page + 1} of {entry.total}
                  </span>
                  <span className="block text-xs text-dim/70" suppressHydrationWarning>
                    {timeAgo(entry.updatedAt)}
                  </span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => remove(entry.slug)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded text-dim hover:bg-raised hover:text-fg"
                aria-label={`Remove ${entry.title} from history`}
              >
                <Icon name="close" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
