import Link from 'next/link';
import { coverSrcSet, coverUrl } from '@/lib/image';
import { formatChapter, timeAgo } from '@/lib/text';

export default function LatestChapters({ chapters }) {
  return (
    <ul className="grid gap-x-8 md:grid-cols-2">
      {chapters.map((chapter) => {
        const { mangaId: manga } = chapter;
        return (
          <li key={chapter._id} className="border-b border-line">
            <Link
              href={`/read/${manga.slug}/${chapter.chapterNumber}`}
              className="flex items-center gap-3 py-3 transition-colors hover:text-accent"
            >
              <img
                src={coverUrl(manga.coverImage.url, 96)}
                srcSet={coverSrcSet(manga.coverImage.url, 96)}
                alt=""
                width="48"
                height="72"
                loading="lazy"
                className="h-[72px] w-12 shrink-0 rounded-sm bg-raised object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{manga.title}</p>
                <p className="truncate text-sm text-dim">
                  {formatChapter(chapter.chapterNumber)}
                  {chapter.chapterTitle ? ` · ${chapter.chapterTitle}` : ''}
                </p>
              </div>
              <span className="shrink-0 text-xs text-dim" suppressHydrationWarning>
                {timeAgo(chapter.publishedAt)}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
