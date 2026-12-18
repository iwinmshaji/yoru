'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { uploadImage, validateImageFile } from '@/lib/client/uploader';
import { naturalCompare } from '@/lib/text';

const CONCURRENCY = 3;
let idCounter = 0;
const nextId = () => `page-${Date.now()}-${idCounter++}`;

function fromSaved(page) {
  return {
    id: nextId(),
    name: page.publicId.split('/').pop(),
    status: 'done',
    progress: 1,
    preview: null,
    ...page,
  };
}

export function usePageUploads({ mangaId, initialPages }) {
  const [items, setItems] = useState(() => initialPages.map(fromSaved));
  const queue = useRef([]);
  const sources = useRef(new Map());
  const running = useRef(0);

  const patch = useCallback((id, changes) => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }, []);

  const pump = useCallback(() => {
    while (running.current < CONCURRENCY && queue.current.length > 0) {
      const id = queue.current.shift();
      const source = sources.current.get(id);
      if (!source) continue;

      running.current += 1;
      patch(id, { status: 'uploading', progress: 0, error: null });

      source()
        .then((file) => {
          const problem = validateImageFile(file);
          if (problem) throw new Error(problem);
          return uploadImage(file, { scope: 'pages', mangaId, onProgress: (progress) => patch(id, { progress }) });
        })
        .then((result) => {
          sources.current.delete(id);
          patch(id, { ...result, status: 'done', progress: 1 });
        })
        .catch((error) => patch(id, { status: 'error', error: error.message }))
        .finally(() => {
          running.current -= 1;
          pump();
        });
    }
  }, [mangaId, patch]);

  const enqueue = useCallback(
    (id, load) => {
      sources.current.set(id, load);
      queue.current.push(id);
      pump();
    },
    [pump],
  );

  const addSources = useCallback(
    (list) => {
      const created = list.map((source) => ({
        id: nextId(),
        name: source.name,
        status: 'queued',
        progress: 0,
        preview: source.file ? URL.createObjectURL(source.file) : null,
        source,
      }));
      setItems((current) => [...current, ...created.map(({ source, ...item }) => item)]);
      created.forEach(({ id, source }) => enqueue(id, source.load));
    },
    [enqueue],
  );

  const replaceItem = useCallback(
    (id, file) => {
      patch(id, {
        name: file.name,
        status: 'queued',
        progress: 0,
        error: null,
        preview: URL.createObjectURL(file),
      });
      enqueue(id, async () => file);
    },
    [enqueue, patch],
  );

  const retryItem = useCallback(
    (id) => {
      const load = sources.current.get(id);
      if (load) enqueue(id, load);
    },
    [enqueue],
  );

  const removeItem = useCallback((id) => {
    sources.current.delete(id);
    queue.current = queue.current.filter((queuedId) => queuedId !== id);
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const moveItem = useCallback((from, to) => {
    setItems((current) => {
      if (to < 0 || to >= current.length || from === to) return current;
      const next = [...current];
      next.splice(to, 0, next.splice(from, 1)[0]);
      return next;
    });
  }, []);

  const sortByName = useCallback(() => {
    setItems((current) => [...current].sort((a, b) => naturalCompare(a.name, b.name)));
  }, []);

  const summary = useMemo(() => {
    const done = items.filter((item) => item.status === 'done').length;
    const failed = items.filter((item) => item.status === 'error').length;
    const progress = items.length
      ? items.reduce((sum, item) => sum + (item.status === 'done' ? 1 : item.progress), 0) / items.length
      : 1;
    return { done, failed, busy: items.length - done - failed, progress };
  }, [items]);

  const pages = useMemo(
    () =>
      items
        .filter((item) => item.status === 'done')
        .map(({ url, publicId, width, height }) => ({ url, publicId, width, height })),
    [items],
  );

  return { items, pages, summary, addSources, replaceItem, retryItem, removeItem, moveItem, sortByName };
}
