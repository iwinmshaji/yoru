'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import EmptyState from '@/components/ui/EmptyState';
import { apiFetch } from '@/lib/client/api';
import { formatChapter, timeAgo } from '@/lib/text';
import ConfirmButton from './ConfirmButton';
import { useToast } from './Toast';

export default function ChaptersTable({ chapters, showManga = true }) {
  const router = useRouter();
  const toast = useToast();

  if (chapters.length === 0) {
    return (
      <EmptyState icon="layers" title="No chapters here">
        Chapters you upload will be listed with their publish status.
      </EmptyState>
    );
  }

  async function togglePublished(chapter) {
    try {
      await apiFetch(`/api/admin/chapters/${chapter._id}`, { method: 'PATCH', body: { published: !chapter.published } });
      toast.success(chapter.published ? 'Chapter unpublished' : 'Chapter published');
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function remove(chapter) {
    try {
      await apiFetch(`/api/admin/chapters/${chapter._id}`, { method: 'DELETE' });
      toast.success('Chapter deleted');
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <ul className="divide-y divide-line rounded-lg border border-line bg-panel">
      {chapters.map((chapter) => {
        const manga = chapter.mangaId;
        return (
          <li key={chapter._id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
            <div className="min-w-0 flex-1 basis-56">
              <p className="font-semibold">
                {showManga && <span className="text-dim">{manga.title} · </span>}
                {formatChapter(chapter.chapterNumber)}
              </p>
              <p className="truncate text-sm text-dim">
                {chapter.chapterTitle || 'Untitled'} · {chapter.pageCount} pages ·{' '}
                <span suppressHydrationWarning>{timeAgo(chapter.publishedAt || chapter.createdAt)}</span>
              </p>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                chapter.published ? 'border-ok/50 text-ok' : 'border-dim/50 text-dim'
              }`}
            >
              {chapter.published ? 'Published' : 'Draft'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/read/${manga.slug}/${chapter.chapterNumber}`} target="_blank" className="btn btn-ghost btn-sm" aria-label="Preview in reader">
                <Icon name="eye" size={16} />
              </Link>
              <Link href={`/admin/chapters/${chapter._id}/edit`} className="btn btn-ghost btn-sm">
                <Icon name="edit" size={16} />
                Edit
              </Link>
              <button type="button" onClick={() => togglePublished(chapter)} className="btn btn-ghost btn-sm">
                {chapter.published ? 'Unpublish' : 'Publish'}
              </button>
              <ConfirmButton iconOnly label="Delete chapter" onConfirm={() => remove(chapter)} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
