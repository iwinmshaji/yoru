'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import { apiFetch } from '@/lib/client/api';
import { collectUploadSources } from '@/lib/client/uploader';
import { pageUrl } from '@/lib/image';
import ConfirmButton from './ConfirmButton';
import DropZone from './DropZone';
import PageGrid from './PageGrid';
import { useToast } from './Toast';
import { usePageUploads } from './usePageUploads';

export default function ChapterEditor({ manga, chapter, takenNumbers, suggestedNumber }) {
  const router = useRouter();
  const toast = useToast();
  const uploads = usePageUploads({ mangaId: manga.id, initialPages: chapter?.pages ?? [] });
  const { items, pages, summary } = uploads;

  const [number, setNumber] = useState(String(chapter?.chapterNumber ?? suggestedNumber ?? ''));
  const [title, setTitle] = useState(chapter?.chapterTitle ?? '');
  const [tab, setTab] = useState('pages');
  const [saving, setSaving] = useState(false);
  const [reading, setReading] = useState(false);

  const parsedNumber = number.trim() === '' ? NaN : Number(number);
  const duplicate = Number.isFinite(parsedNumber) && takenNumbers.includes(parsedNumber);
  const uploading = summary.busy > 0;
  const blocked = uploading || summary.failed > 0;

  useEffect(() => {
    if (!uploading) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [uploading]);

  async function handleFiles(fileList) {
    setReading(true);
    const { sources, rejected } = await collectUploadSources(fileList);
    setReading(false);
    if (sources.length) uploads.addSources(sources);
    if (rejected.length) toast.error(`Skipped:\n${rejected.join('\n')}`);
  }

  async function save(publish) {
    if (!Number.isFinite(parsedNumber) || parsedNumber < 0) return toast.error('Enter a valid chapter number');
    if (duplicate) return toast.error(`Chapter ${parsedNumber} already exists for this manga`);
    if (pages.length === 0) return toast.error('Add at least one page');
    if (blocked) return toast.error('Wait for uploads to finish, or retry the failed pages');

    setSaving(true);
    const body = { chapterNumber: parsedNumber, chapterTitle: title, pages, published: publish };
    try {
      if (chapter) await apiFetch(`/api/admin/chapters/${chapter.id}`, { method: 'PUT', body });
      else await apiFetch(`/api/admin/manga/${manga.id}/chapters`, { method: 'POST', body });
      toast.success(publish ? 'Chapter published' : 'Draft saved');
      router.push(`/admin/manga/${manga.id}/chapters`);
      router.refresh();
    } catch (error) {
      toast.error(error.message);
      setSaving(false);
    }
  }

  async function remove() {
    try {
      await apiFetch(`/api/admin/chapters/${chapter.id}`, { method: 'DELETE' });
      toast.success('Chapter deleted');
      router.push(`/admin/manga/${manga.id}/chapters`);
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    }
  }

  const tabClass = (name) =>
    `h-11 border-b-2 px-4 text-sm font-semibold ${tab === name ? 'border-accent text-fg' : 'border-transparent text-dim hover:text-fg'}`;

  return (
    <div className="pb-28">
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <div>
          <label htmlFor="chapter-number" className="label">
            Chapter number
          </label>
          <input
            id="chapter-number"
            inputMode="decimal"
            value={number}
            onChange={(event) => setNumber(event.target.value)}
            className={`field ${duplicate ? 'border-danger' : ''}`}
            placeholder="1"
          />
          {duplicate && <p className="mt-1 text-xs text-danger">This number is already used.</p>}
        </div>
        <div>
          <label htmlFor="chapter-title" className="label">
            Chapter title <span className="font-normal text-dim">(optional)</span>
          </label>
          <input id="chapter-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} className="field" />
        </div>
      </div>

      <div className="mt-6 flex border-b border-line">
        <button type="button" onClick={() => setTab('pages')} className={tabClass('pages')}>
          Pages ({items.length})
        </button>
        <button type="button" onClick={() => setTab('preview')} className={tabClass('preview')} disabled={pages.length === 0}>
          Preview
        </button>
      </div>

      {tab === 'pages' && (
        <div className="mt-5 space-y-5">
          <DropZone onFiles={handleFiles} disabled={reading} />
          {reading && <p className="text-sm text-dim">Reading archive…</p>}

          {items.length > 0 && (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-48 flex-1">
                  <div className="h-2 overflow-hidden rounded-full bg-line">
                    <div className="h-full bg-accent transition-all" style={{ width: `${Math.round(summary.progress * 100)}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs text-dim">
                    {summary.done} of {items.length} uploaded
                    {summary.failed > 0 && <span className="text-danger"> · {summary.failed} failed</span>}
                  </p>
                </div>
                <button type="button" onClick={uploads.sortByName} className="btn btn-ghost btn-sm">
                  <Icon name="sort" size={16} />
                  Sort by filename
                </button>
              </div>
              <PageGrid
                items={items}
                onMove={uploads.moveItem}
                onReplace={uploads.replaceItem}
                onRemove={uploads.removeItem}
                onRetry={uploads.retryItem}
              />
            </>
          )}
        </div>
      )}

      {tab === 'preview' && (
        <div className="mt-5">
          <div className="mx-auto max-w-md overflow-hidden rounded-lg border border-line bg-ink">
            {pages.map((page, index) => (
              <img
                key={page.publicId}
                src={pageUrl(page.url, 960)}
                alt={`Page ${index + 1}`}
                width={page.width}
                height={page.height}
                loading="lazy"
                className="block h-auto w-full"
              />
            ))}
          </div>
          {chapter && (
            <p className="mt-4 text-center text-sm text-dim">
              <Link href={`/read/${manga.slug}/${chapter.chapterNumber}`} target="_blank" className="text-accent hover:underline">
                Open the saved chapter in the reader
              </Link>
            </p>
          )}
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-base pb-safe md:left-60">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-end gap-2 px-4 py-3">
          {chapter && (
            <div className="mr-auto">
              <ConfirmButton label="Delete chapter" confirmLabel="Yes, delete" onConfirm={remove} />
            </div>
          )}
          {chapter?.published ? (
            <>
              <button type="button" onClick={() => save(false)} disabled={saving || blocked} className="btn btn-ghost">
                Unpublish
              </button>
              <button type="button" onClick={() => save(true)} disabled={saving || blocked} className="btn btn-primary">
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => save(false)} disabled={saving || blocked} className="btn btn-ghost">
                Save draft
              </button>
              <button type="button" onClick={() => save(true)} disabled={saving || blocked} className="btn btn-primary">
                {saving ? 'Saving…' : 'Publish'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
