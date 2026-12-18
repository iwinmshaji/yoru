'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import Spinner from '@/components/ui/Spinner';
import { pageSrcSet, pageUrl } from '@/lib/image';

export default function PageImage({ page, index, eager = false, reserveSpace = false, imageClassName = '', sizes }) {
  const imageRef = useRef(null);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth > 0) setStatus('loaded');
  }, [attempt]);

  function retry() {
    setStatus('loading');
    setAttempt((count) => count + 1);
  }

  return (
    <div
      className={`relative ${reserveSpace ? 'w-full bg-panel' : 'flex items-center justify-center'}`}
      style={reserveSpace ? { aspectRatio: `${page.width} / ${page.height}` } : undefined}
    >
      {status !== 'error' && (
        <img
          key={attempt}
          ref={imageRef}
          src={pageUrl(page.url)}
          srcSet={pageSrcSet(page.url)}
          sizes={sizes}
          alt={`Page ${index + 1}`}
          width={page.width}
          height={page.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={`block h-auto ${imageClassName}`}
        />
      )}

      {status === 'loading' && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Spinner size={28} />
        </div>
      )}

      {status === 'error' && (
        <div className="flex min-h-64 w-full flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <Icon name="alert" size={28} className="text-danger" />
          <p className="text-sm text-dim">Page {index + 1} failed to load.</p>
          <button type="button" onClick={retry} className="btn btn-ghost btn-sm">
            <Icon name="refresh" size={16} />
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
