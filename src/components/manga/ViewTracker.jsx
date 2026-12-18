'use client';

import { useEffect } from 'react';

export default function ViewTracker({ slug }) {
  useEffect(() => {
    const key = `yoru:viewed:${slug}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, '1');
    } catch {
      return;
    }
    fetch(`/api/manga/${slug}/view`, { method: 'POST', keepalive: true }).catch(() => {});
  }, [slug]);

  return null;
}
