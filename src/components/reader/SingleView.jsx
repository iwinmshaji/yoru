'use client';

import { useEffect, useRef } from 'react';
import ChapterEnd from './ChapterEnd';
import PageImage from './PageImage';
import { pageSrcSet, pageUrl } from '@/lib/image';

const SWIPE_DISTANCE = 50;
const TAP_DISTANCE = 10;
const PRELOAD_AHEAD = 2;

export default function SingleView({ pages, page, onPageChange, direction, fit, slug, chapterNumber, previous, next, onToggleUi }) {
  const scrollerRef = useRef(null);
  const pointerStart = useRef(null);
  const total = pages.length;
  const atEnd = page >= total;

  useEffect(() => {
    scrollerRef.current?.scrollTo(0, 0);
    for (let offset = 1; offset <= PRELOAD_AHEAD; offset += 1) {
      const upcoming = pages[page + offset];
      if (!upcoming) continue;
      const preload = new Image();
      preload.sizes = '100vw';
      preload.srcset = pageSrcSet(upcoming.url);
      preload.src = pageUrl(upcoming.url);
    }
  }, [page, pages]);

  const goForward = () => onPageChange(Math.min(page + 1, total));
  const goBack = () => onPageChange(Math.max(page - 1, 0));
  const forwardIsLeft = direction === 'rtl';

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'ArrowRight') (forwardIsLeft ? goBack : goForward)();
      if (event.key === 'ArrowLeft') (forwardIsLeft ? goForward : goBack)();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  function handlePointerDown(event) {
    pointerStart.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event) {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || event.target.closest('a, button, select')) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const swipedRight = dx > 0;
      (swipedRight === forwardIsLeft ? goForward : goBack)();
      return;
    }

    if (Math.abs(dx) > TAP_DISTANCE || Math.abs(dy) > TAP_DISTANCE) return;

    const ratio = event.clientX / window.innerWidth;
    if (ratio < 0.3) (forwardIsLeft ? goForward : goBack)();
    else if (ratio > 0.7) (forwardIsLeft ? goBack : goForward)();
    else onToggleUi();
  }

  const imageClass = fit === 'width' ? 'w-full' : 'max-h-dvh max-w-full w-auto object-contain';

  return (
    <div
      ref={scrollerRef}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="fixed inset-0 touch-pan-y overflow-y-auto overflow-x-hidden bg-ink"
    >
      <div className="mx-auto flex min-h-full w-full max-w-[1100px] items-center justify-center">
        {atEnd ? (
          <ChapterEnd slug={slug} chapterNumber={chapterNumber} previous={previous} next={next} />
        ) : (
          <div className="w-full">
            <PageImage key={pages[page].url} page={pages[page]} index={page} eager imageClassName={imageClass} sizes="100vw" />
          </div>
        )}
      </div>
    </div>
  );
}
