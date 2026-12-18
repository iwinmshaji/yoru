'use client';

import { useEffect, useRef } from 'react';
import ChapterEnd from './ChapterEnd';
import PageImage from './PageImage';

const HIDE_AFTER_SCROLL = 14;

export default function VerticalView({ pages, initialPage, slug, chapterNumber, previous, next, onPageChange, onFinish, onToggleUi, onScrollIntent }) {
  const containerRef = useRef(null);
  const endRef = useRef(null);
  const callbacks = useRef({ onPageChange, onFinish, onScrollIntent });
  callbacks.current = { onPageChange, onFinish, onScrollIntent };
  const startPage = useRef(initialPage).current;

  useEffect(() => {
    if (startPage > 0) document.getElementById(`page-${startPage}`)?.scrollIntoView({ block: 'start' });
  }, [startPage]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) callbacks.current.onPageChange(Number(entry.target.dataset.index));
        });
      },
      { rootMargin: '-50% 0px -49.9% 0px' },
    );
    containerRef.current.querySelectorAll('[data-index]').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pages]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && callbacks.current.onFinish(), {
      threshold: 0.4,
    });
    observer.observe(endRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const delta = window.scrollY - lastY;
        if (Math.abs(delta) < HIDE_AFTER_SCROLL) return;
        callbacks.current.onScrollIntent(delta > 0 ? 'down' : 'up');
        lastY = window.scrollY;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  function handleClick(event) {
    if (!event.target.closest('a, button, select')) onToggleUi();
  }

  return (
    <div ref={containerRef} onClick={handleClick} className="mx-auto w-full max-w-[900px] bg-ink">
      {pages.map((page, index) => (
        <div key={page.url} id={`page-${index}`} data-index={index}>
          <PageImage
            page={page}
            index={index}
            eager={Math.abs(index - startPage) <= 1}
            reserveSpace
            sizes="(min-width: 900px) 900px, 100vw"
            imageClassName="w-full"
          />
        </div>
      ))}
      <div ref={endRef}>
        <ChapterEnd slug={slug} chapterNumber={chapterNumber} previous={previous} next={next} />
      </div>
    </div>
  );
}
