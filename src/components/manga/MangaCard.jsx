import Link from 'next/link';
import { coverSrcSet, coverUrl } from '@/lib/image';
import { formatChapter, timeAgo } from '@/lib/text';

export default function MangaCard({ manga, priority = false }) {
  return (
    <Link href={`/manga/${manga.slug}`} className="group block">
      <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-raised">
        <img
          src={coverUrl(manga.coverImage.url)}
          srcSet={coverSrcSet(manga.coverImage.url)}
          sizes="(min-width: 1024px) 180px, (min-width: 640px) 22vw, 34vw"
          alt={`${manga.title} cover`}
          width="360"
          height="540"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </div>
      <h3 className="mt-2 line-clamp-2 text-[13px] font-semibold leading-snug sm:text-sm group-hover:text-accent">
        {manga.title}
      </h3>
      <p className="mt-0.5 text-xs text-dim">
        {manga.latestChapterNumber != null ? formatChapter(manga.latestChapterNumber) : 'No chapters yet'}
      </p>
      {manga.latestChapterAt && (
        <p className="text-xs text-dim/70" suppressHydrationWarning>
          {timeAgo(manga.latestChapterAt)}
        </p>
      )}
    </Link>
  );
}
