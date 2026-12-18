import Link from 'next/link';
import { notFound } from 'next/navigation';
import ChapterList from '@/components/manga/ChapterList';
import ExpandableText from '@/components/manga/ExpandableText';
import FavoriteButton from '@/components/manga/FavoriteButton';
import ReadButtons from '@/components/manga/ReadButtons';
import ViewTracker from '@/components/manga/ViewTracker';
import StatusBadge from '@/components/ui/StatusBadge';
import { connectDb } from '@/lib/db';
import { bannerUrl, coverSrcSet, coverUrl } from '@/lib/image';
import { getChapterList } from '@/lib/queries/chapters';
import { getMangaBySlug } from '@/lib/queries/manga';
import { formatChapter, timeAgo } from '@/lib/text';

async function loadManga(slug) {
  await connectDb();
  return getMangaBySlug(slug);
}

export async function generateMetadata({ params }) {
  const manga = await loadManga((await params).slug);
  if (!manga) return { title: 'Not found' };
  return {
    title: manga.title,
    description: manga.description.slice(0, 160),
    openGraph: { images: [coverUrl(manga.coverImage.url, 600)] },
  };
}

function Detail({ label, children }) {
  if (!children) return null;
  return (
    <div className="flex gap-3 text-sm">
      <dt className="w-16 shrink-0 text-dim">{label}</dt>
      <dd className="min-w-0 font-semibold">{children}</dd>
    </div>
  );
}

export default async function MangaPage({ params }) {
  const { slug } = await params;
  const manga = await loadManga(slug);
  if (!manga) notFound();

  const chapters = await getChapterList(manga._id);
  const first = chapters[0];
  const latest = chapters.at(-1);

  return (
    <article>
      <ViewTracker slug={manga.slug} />

      <div className="relative h-40 overflow-hidden bg-panel sm:h-56 md:h-72">
        {manga.bannerImage && (
          <img src={bannerUrl(manga.bannerImage.url)} alt="" className="h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-base via-base/30 to-transparent" />
      </div>

      <div className="mx-auto -mt-20 max-w-5xl px-4 sm:-mt-28 sm:px-5">
        <div className="flex gap-4 sm:gap-8">
          <img
            src={coverUrl(manga.coverImage.url, 480)}
            srcSet={coverSrcSet(manga.coverImage.url, 240)}
            alt={`${manga.title} cover`}
            width="240"
            height="360"
            className="relative aspect-[2/3] w-28 shrink-0 self-start rounded-lg border border-line bg-raised object-cover shadow-xl sm:w-48"
          />
          <div className="min-w-0 flex-1 pt-20 sm:pt-28">
            <h1 className="font-display text-3xl font-bold leading-none sm:text-5xl">{manga.title}</h1>
            {manga.alternativeTitles.length > 0 && (
              <p className="mt-2 text-sm text-dim">{manga.alternativeTitles.join(' · ')}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={manga.status} />
              <span className="text-sm text-dim">{chapters.length} chapters</span>
            </div>
          </div>
        </div>

        <dl className="mt-6 space-y-2">
          <Detail label="Author">{manga.author}</Detail>
          <Detail label="Artist">{manga.artist}</Detail>
          {latest && (
            <Detail label="Latest">
              <Link href={`/read/${manga.slug}/${latest.chapterNumber}`} className="text-accent hover:underline">
                {formatChapter(latest.chapterNumber)}
              </Link>
              <span className="ml-2 font-normal text-dim" suppressHydrationWarning>
                {timeAgo(latest.publishedAt)}
              </span>
            </Detail>
          )}
        </dl>

        <div className="mt-5 flex flex-wrap gap-3">
          <ReadButtons
            slug={manga.slug}
            firstChapter={first?.chapterNumber}
            lastChapters={chapters.map((chapter) => chapter.chapterNumber)}
          />
          <FavoriteButton slug={manga.slug} />
        </div>

        {manga.genres.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2">
            {manga.genres.map((genre) => (
              <li key={genre}>
                <Link href={`/library?genre=${encodeURIComponent(genre)}`} className="chip">
                  {genre}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {manga.description && (
          <div className="mt-6 max-w-3xl">
            <ExpandableText text={manga.description} />
          </div>
        )}

        <div className="mt-10">
          <ChapterList slug={manga.slug} chapters={chapters} />
        </div>
      </div>
    </article>
  );
}
