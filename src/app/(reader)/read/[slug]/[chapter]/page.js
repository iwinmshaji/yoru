import { notFound } from 'next/navigation';
import Reader from '@/components/reader/Reader';
import { getAdminSession } from '@/lib/auth/session';
import { connectDb } from '@/lib/db';
import { getChapterForReading } from '@/lib/queries/chapters';
import { formatChapter } from '@/lib/text';

async function loadChapter(params) {
  const { slug, chapter } = await params;
  const chapterNumber = Number(chapter);
  if (!Number.isFinite(chapterNumber)) return null;
  await connectDb();
  const session = await getAdminSession();
  return getChapterForReading(slug, chapterNumber, { includeDrafts: Boolean(session) });
}

export async function generateMetadata({ params }) {
  const data = await loadChapter(params);
  if (!data) return { title: 'Not found' };
  return { title: `${data.manga.title} · ${formatChapter(data.chapter.chapterNumber)}`, robots: { index: false } };
}

export default async function ReadPage({ params }) {
  const data = await loadChapter(params);
  if (!data) notFound();

  const { manga, chapter, chapters, previous, next } = data;

  return (
    <Reader
      key={`${manga.slug}-${chapter.chapterNumber}`}
      manga={{ slug: manga.slug, title: manga.title, cover: manga.coverImage.url }}
      chapter={{
        number: chapter.chapterNumber,
        title: chapter.chapterTitle,
        pages: chapter.pages.map(({ url, width, height }) => ({ url, width, height })),
      }}
      chapters={chapters}
      previous={previous}
      next={next}
      isDraft={!chapter.published}
    />
  );
}
