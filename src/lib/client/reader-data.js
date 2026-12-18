'use client';

import { useCallback } from 'react';
import { readStored, useStored, writeStored } from './storage';

const KEYS = {
  favorites: 'yoru:favorites',
  progress: 'yoru:progress',
  reader: 'yoru:reader',
  name: 'yoru:name',
};

const NO_FAVORITES = [];
const NO_PROGRESS = {};
const NO_NAME = '';
const DEFAULT_PREFS = { mode: 'vertical', direction: 'rtl', fit: 'screen' };
const MAX_TRACKED_MANGA = 100;

export function useFavorites() {
  const [slugs, setSlugs] = useStored(KEYS.favorites, NO_FAVORITES);
  const toggle = useCallback(
    (slug) =>
      setSlugs((current) => (current.includes(slug) ? current.filter((s) => s !== slug) : [slug, ...current])),
    [setSlugs],
  );
  return { slugs, has: (slug) => slugs.includes(slug), toggle };
}

export function useProgressMap() {
  const [progress] = useStored(KEYS.progress, NO_PROGRESS);
  return progress;
}

export function useHistory() {
  const [progress, setProgress] = useStored(KEYS.progress, NO_PROGRESS);
  const entries = Object.entries(progress)
    .map(([slug, entry]) => ({ slug, ...entry.last }))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const clear = useCallback(() => setProgress({}), [setProgress]);
  const remove = useCallback(
    (slug) =>
      setProgress((current) => {
        const { [slug]: _removed, ...rest } = current;
        return rest;
      }),
    [setProgress],
  );
  return { entries, clear, remove };
}

export function getSavedPage(slug, chapterNumber) {
  const saved = readStored(KEYS.progress, NO_PROGRESS)[slug]?.pages?.[chapterNumber];
  return Number.isInteger(saved) ? saved : 0;
}

export function saveProgress({ slug, title, cover, chapterNumber, page, total, finished }) {
  const all = readStored(KEYS.progress, NO_PROGRESS);
  const current = all[slug] ?? { pages: {}, read: [] };
  const read = finished && !current.read.includes(chapterNumber) ? [...current.read, chapterNumber] : current.read;

  const next = {
    ...all,
    [slug]: {
      last: { title, cover, chapterNumber, page, total, updatedAt: Date.now() },
      pages: { ...current.pages, [chapterNumber]: finished ? 0 : page },
      read,
    },
  };

  const recent = Object.entries(next)
    .sort(([, a], [, b]) => b.last.updatedAt - a.last.updatedAt)
    .slice(0, MAX_TRACKED_MANGA);
  writeStored(KEYS.progress, Object.fromEntries(recent));
}

export function useReaderPrefs() {
  const [prefs, setPrefs] = useStored(KEYS.reader, DEFAULT_PREFS);
  const update = useCallback((patch) => setPrefs((current) => ({ ...DEFAULT_PREFS, ...current, ...patch })), [setPrefs]);
  return [{ ...DEFAULT_PREFS, ...prefs }, update];
}

export function useReaderName() {
  const [name, setName] = useStored(KEYS.name, NO_NAME);
  return [name, setName];
}
