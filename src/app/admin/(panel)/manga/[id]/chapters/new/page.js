import { notFound } from 'next/navigation';
import ChapterEditor from '@/components/admin/ChapterEditor';
import PageHeader from '@/components/admin/PageHeader';
import { connectDb } from '@/lib/db';
import { getMangaById } from '@/lib/queries/admin';
import { getChapterList } from '@/lib/queries/chapters';

export const metadata = { title: 'Add Chapter' };

export default async function NewChapterPage({ params }) {
  const { id } = await params;
  await connectDb();
  const manga = await getMangaById(id);
  if (!manga) notFound();

  const existing = await getChapterList(id, { includeDrafts: true });
  const numbers = existing.map((chapter) => chapter.chapterNumber);
  const suggestedNumber = numbers.length ? Math.floor(Math.max(...numbers)) + 1 : 1;

  return (
    <>
      <PageHeader title="Add chapter" description={manga.title} />
      <ChapterEditor
        manga={{ id: manga._id, title: manga.title, slug: manga.slug }}
        takenNumbers={numbers}
        suggestedNumber={suggestedNumber}
      />
    </>
  );
}
