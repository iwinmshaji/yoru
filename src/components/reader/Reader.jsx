'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Spinner from '@/components/ui/Spinner';
import { getSavedPage, saveProgress, useReaderPrefs } from '@/lib/client/reader-data';
import { BottomBar, TopBar } from './ReaderBars';
import SettingsPanel from './SettingsPanel';
import SingleView from './SingleView';
import VerticalView from './VerticalView';

export default function Reader({ manga, chapter, chapters, previous, next, isDraft }) {
  const [prefs, updatePrefs] = useReaderPrefs();
  const { mode, direction, fit } = prefs;
  const total = chapter.pages.length;

  const [page, setPage] = useState(null);
  const [reachedEnd, setReachedEnd] = useState(false);
  const [uiVisible, setUiVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState({ supported: false, active: false });
  const pendingSave = useRef(null);

  const finished = mode === 'single' ? page !== null && page >= total : reachedEnd;

  useEffect(() => {
    const saved = isDraft ? 0 : getSavedPage(manga.slug, chapter.number);
    setPage(saved < total ? saved : 0);
  }, [isDraft, manga.slug, chapter.number, total]);

  useEffect(() => {
    if (page === null || isDraft) return undefined;
    const snapshot = {
      slug: manga.slug,
      title: manga.title,
      cover: manga.cover,
      chapterNumber: chapter.number,
      page: Math.min(page, total - 1),
      total,
      finished,
    };
    pendingSave.current = snapshot;
    const timer = setTimeout(() => saveProgress(snapshot), 400);
    return () => clearTimeout(timer);
  }, [page, finished, isDraft, manga, chapter.number, total]);

  useEffect(() => {
    const flush = () => pendingSave.current && saveProgress(pendingSave.current);
    const flushWhenHidden = () => document.visibilityState === 'hidden' && flush();
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', flushWhenHidden);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', flushWhenHidden);
      flush();
    };
  }, []);

  useEffect(() => {
    const sync = () => setFullscreen({ supported: Boolean(document.fullscreenEnabled), active: Boolean(document.fullscreenElement) });
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  }, []);

  const toggleUi = useCallback(() => {
    setUiVisible((visible) => !visible);
    setSettingsOpen(false);
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.target.closest?.('input, select, textarea')) return;
      if (event.key === 'f') toggleFullscreen();
      if (event.key === 'm') toggleUi();
      if (event.key === 'Escape') setSettingsOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleFullscreen, toggleUi]);

  const handleVerticalPage = useCallback(
    (index) => {
      setPage(index);
      if (index < total - 1) setReachedEnd(false);
    },
    [total],
  );

  const handleScrollIntent = useCallback((intent) => {
    setUiVisible(intent === 'up');
    if (intent === 'down') setSettingsOpen(false);
  }, []);

  function jumpTo(index) {
    setPage(index);
    if (mode === 'vertical') document.getElementById(`page-${index}`)?.scrollIntoView({ block: 'start' });
  }

  const chapterInfo = { number: chapter.number, title: chapter.title };
  const endProps = { slug: manga.slug, chapterNumber: chapter.number, previous, next };

  return (
    <div className="min-h-dvh bg-ink">
      {page === null && (
        <div className="flex min-h-dvh items-center justify-center">
          <Spinner size={32} />
        </div>
      )}

      {page !== null && mode === 'single' && (
        <SingleView
          key="single"
          pages={chapter.pages}
          page={page}
          onPageChange={setPage}
          direction={direction}
          fit={fit}
          onToggleUi={toggleUi}
          {...endProps}
        />
      )}

      {page !== null && mode === 'vertical' && (
        <VerticalView
          key="vertical"
          pages={chapter.pages}
          initialPage={page}
          onPageChange={handleVerticalPage}
          onFinish={() => setReachedEnd(true)}
          onToggleUi={toggleUi}
          onScrollIntent={handleScrollIntent}
          {...endProps}
        />
      )}

      <TopBar
        visible={uiVisible}
        manga={manga}
        chapter={chapterInfo}
        isDraft={isDraft}
        settingsOpen={settingsOpen}
        onToggleSettings={() => setSettingsOpen((open) => !open)}
        fullscreenSupported={fullscreen.supported}
        isFullscreen={fullscreen.active}
        onToggleFullscreen={toggleFullscreen}
      />
      <BottomBar
        visible={uiVisible}
        slug={manga.slug}
        chapters={chapters}
        chapterNumber={chapter.number}
        previous={previous}
        next={next}
        page={page ?? 0}
        total={total}
        mode={mode}
        direction={direction}
        onJump={jumpTo}
      />
      <SettingsPanel
        open={settingsOpen && uiVisible}
        prefs={prefs}
        onChange={updatePrefs}
        onClose={() => setSettingsOpen(false)}
        fullscreenSupported={fullscreen.supported}
        isFullscreen={fullscreen.active}
        onToggleFullscreen={toggleFullscreen}
      />

      {!uiVisible && page !== null && (
        <div className="pointer-events-none fixed bottom-3 left-3 z-20 rounded-full bg-black/60 px-2.5 py-1 text-[11px] tabular-nums text-fg/80">
          {Math.min(page + 1, total)} / {total}
        </div>
      )}
    </div>
  );
}
