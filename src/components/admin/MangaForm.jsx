'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/client/api';
import { GENRES, MANGA_STATUSES } from '@/lib/constants';
import ImageUploadField from './ImageUploadField';
import { useToast } from './Toast';

export default function MangaForm({ manga }) {
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState({
    title: manga?.title ?? '',
    alternativeTitles: (manga?.alternativeTitles ?? []).join('\n'),
    author: manga?.author ?? '',
    artist: manga?.artist ?? '',
    status: manga?.status ?? 'Ongoing',
    genres: manga?.genres ?? [],
    description: manga?.description ?? '',
    coverImage: manga?.coverImage ?? null,
    bannerImage: manga?.bannerImage ?? null,
  });
  const [saving, setSaving] = useState(false);

  const set = (field) => (value) => setForm((current) => ({ ...current, [field]: value }));
  const bind = (field) => ({ value: form[field], onChange: (event) => set(field)(event.target.value) });

  function toggleGenre(genre) {
    set('genres')(form.genres.includes(genre) ? form.genres.filter((item) => item !== genre) : [...form.genres, genre]);
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.coverImage) return toast.error('Upload a cover image');

    setSaving(true);
    const body = {
      ...form,
      alternativeTitles: form.alternativeTitles
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    };
    try {
      const saved = await apiFetch(manga ? `/api/admin/manga/${manga.id}` : '/api/admin/manga', {
        method: manga ? 'PUT' : 'POST',
        body,
      });
      toast.success(manga ? 'Manga updated' : 'Manga created. Now add its first chapter.');
      router.push(`/admin/manga/${saved.id}/chapters`);
      router.refresh();
    } catch (error) {
      toast.error(error.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-6">
      <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
        <ImageUploadField
          label="Cover image"
          hint="Portrait, ideally 2:3. Cropped to fit on cards."
          scope="cover"
          value={form.coverImage}
          onChange={set('coverImage')}
        />
        <ImageUploadField
          label="Banner image (optional)"
          hint="Wide image shown at the top of the manga page."
          scope="banner"
          value={form.bannerImage}
          onChange={set('bannerImage')}
          removable
          wide
        />
      </div>

      <div>
        <label htmlFor="title" className="label">
          Title
        </label>
        <input id="title" required maxLength={200} className="field" {...bind('title')} />
      </div>

      <div>
        <label htmlFor="alternativeTitles" className="label">
          Alternative titles <span className="font-normal text-dim">(one per line)</span>
        </label>
        <textarea id="alternativeTitles" rows={3} className="field" {...bind('alternativeTitles')} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="author" className="label">
            Author
          </label>
          <input id="author" required maxLength={120} className="field" {...bind('author')} />
        </div>
        <div>
          <label htmlFor="artist" className="label">
            Artist
          </label>
          <input id="artist" maxLength={120} className="field" {...bind('artist')} />
        </div>
        <div>
          <label htmlFor="status" className="label">
            Status
          </label>
          <select id="status" className="field" {...bind('status')}>
            {MANGA_STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      <fieldset>
        <legend className="label">Genres</legend>
        <div className="flex flex-wrap gap-2">
          {GENRES.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => toggleGenre(genre)}
              aria-pressed={form.genres.includes(genre)}
              className={`chip ${form.genres.includes(genre) ? 'chip-active' : ''}`}
            >
              {genre}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="description" className="label">
          Description
        </label>
        <textarea id="description" rows={6} maxLength={5000} className="field" {...bind('description')} />
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="btn btn-primary">
          {saving ? 'Saving…' : manga ? 'Save changes' : 'Create manga'}
        </button>
        <button type="button" onClick={() => router.back()} className="btn btn-ghost">
          Cancel
        </button>
      </div>
    </form>
  );
}
