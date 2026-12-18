'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import { formatChapter } from '@/lib/text';

const iconButton =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded text-fg transition-colors hover:bg-raised disabled:opacity-30';

export function TopBar({ visible, manga, chapter, isDraft, settingsOpen, onToggleSettings, fullscreenSupported, isFullscreen, onToggleFullscreen }) {
  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 border-b border-line bg-base/95 pt-safe transition duration-300 ease-out ${
        visible ? 'translate-y-0' : 'pointer-events-none -translate-y-full'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-3xl items-center gap-1 px-2">
        <Link href={`/manga/${manga.slug}`} className={iconButton} aria-label="Back to manga details">
          <Icon name="back" />
        </Link>
        <div className="min-w-0 flex-1 px-1">
          <p className="truncate text-sm font-semibold leading-tight">{manga.title}</p>
          <p className="truncate text-xs leading-tight text-dim">
            {formatChapter(chapter.number)}
            {chapter.title ? ` · ${chapter.title}` : ''}
            {isDraft ? ' · Draft preview' : ''}
          </p>
        </div>
        {fullscreenSupported && (
          <button type="button" onClick={onToggleFullscreen} className={iconButton} aria-label="Toggle fullscreen">
            <Icon name={isFullscreen ? 'fullscreen-exit' : 'fullscreen'} />
          </button>
        )}
        <button
          type="button"
          onClick={onToggleSettings}
          className={`${iconButton} ${settingsOpen ? 'bg-raised text-accent' : ''}`}
          aria-label="Reader settings"
          aria-expanded={settingsOpen}
        >
          <Icon name="sliders" />
        </button>
      </div>
    </header>
  );
}

export function BottomBar({ visible, slug, chapters, chapterNumber, previous, next, page, total, mode, direction, onJump }) {
  const router = useRouter();
  const shownPage = Math.min(page + 1, total);

  return (
    <footer
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-base/95 pb-safe transition duration-300 ease-out ${
        visible ? 'translate-y-0' : 'pointer-events-none translate-y-full'
      }`}
    >
      <div className="mx-auto max-w-3xl px-3 pt-2">
        <div className="flex items-center gap-3">
          <span className="w-14 shrink-0 text-xs tabular-nums text-dim">
            {shownPage} / {total}
          </span>
          <input
            type="range"
            min={1}
            max={total}
            value={shownPage}
            onChange={(event) => onJump(Number(event.target.value) - 1)}
            dir={mode === 'single' && direction === 'rtl' ? 'rtl' : 'ltr'}
            aria-label="Jump to page"
            className="h-8 flex-1 accent-accent"
          />
        </div>
        <div className="mt-1 flex items-center gap-2 pb-1">
          {previous != null ? (
            <Link href={`/read/${slug}/${previous}`} className={iconButton} aria-label="Previous chapter">
              <Icon name="left" />
            </Link>
          ) : (
            <span className={`${iconButton} opacity-30`}>
              <Icon name="left" />
            </span>
          )}
          <select
            value={chapterNumber}
            onChange={(event) => router.push(`/read/${slug}/${event.target.value}`)}
            aria-label="Select chapter"
            className="field h-11 flex-1"
          >
            {chapters.map((entry) => (
              <option key={entry.chapterNumber} value={entry.chapterNumber}>
                {formatChapter(entry.chapterNumber)}
                {entry.chapterTitle ? ` — ${entry.chapterTitle}` : ''}
              </option>
            ))}
          </select>
          {next != null ? (
            <Link href={`/read/${slug}/${next}`} className={`${iconButton} bg-accent text-ink hover:bg-accent-strong`} aria-label="Next chapter">
              <Icon name="right" />
            </Link>
          ) : (
            <span className={`${iconButton} opacity-30`}>
              <Icon name="right" />
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
