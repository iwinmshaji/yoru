import { notFound } from 'next/navigation';
import ChapterEditor from '@/components/admin/ChapterEditor';
import PageHeader from '@/components/admin/PageHeader';
import { connectDb } from '@/lib/db';
import { getChapterById, getMangaById } from '@/lib/queries/admin';
import { getChapterList } from '@/lib/queries/chapters';
import { formatChapter } from '@/lib/text';

export const metadata = { title: 'Edit Chapter' };

export default async function EditChapterPage({ params }) {
  const { id } = await params;
  await connectDb();
  const chapter = await getChapterById(id);
  if (!chapter) notFound();

  const manga = await getMangaById(chapter.mangaId);
  if (!manga) notFound();

  const siblings = await getChapterList(chapter.mangaId, { includeDrafts: true });
  const takenNumbers = siblings.filter((entry) => entry._id !== chapter._id).map((entry) => entry.chapterNumber);

  return (
    <>
      <PageHeader title={`Edit ${formatChapter(chapter.chapterNumber)}`} description={manga.title} />
      <ChapterEditor
        manga={{ id: manga._id, title: manga.title, slug: manga.slug }}
        chapter={{
          id: chapter._id,
          chapterNumber: chapter.chapterNumber,
          chapterTitle: chapter.chapterTitle,
          published: chapter.published,
          pages: chapter.pages,
        }}
        takenNumbers={takenNumbers}
      />
    </>
  );
}
