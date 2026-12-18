import Link from 'next/link';
import { notFound } from 'next/navigation';
import ChaptersTable from '@/components/admin/ChaptersTable';
import PageHeader from '@/components/admin/PageHeader';
import Icon from '@/components/ui/Icon';
import { connectDb } from '@/lib/db';
import { getMangaById, listChaptersOfManga } from '@/lib/queries/admin';

export const metadata = { title: 'Chapters' };

export default async function MangaChaptersPage({ params }) {
  const { id } = await params;
  await connectDb();
  const manga = await getMangaById(id);
  if (!manga) notFound();

  const list = await listChaptersOfManga(id);
  const owner = { _id: manga._id, title: manga.title, slug: manga.slug };
  const chapters = list.map((chapter) => ({ ...chapter, mangaId: owner }));

  return (
    <>
      <PageHeader
        title={manga.title}
        description={`${chapters.length} chapters in total`}
        actions={
          <>
            <Link href={`/admin/manga/${manga._id}/edit`} className="btn btn-ghost btn-sm">
              <Icon name="edit" size={16} />
              Edit manga
            </Link>
            <Link href={`/admin/manga/${manga._id}/chapters/new`} className="btn btn-primary btn-sm">
              <Icon name="plus" size={16} />
              Add chapter
            </Link>
          </>
        }
      />
      <ChaptersTable chapters={chapters} showManga={false} />
    </>
  );
}
