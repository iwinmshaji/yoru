import { notFound } from 'next/navigation';
import MangaForm from '@/components/admin/MangaForm';
import PageHeader from '@/components/admin/PageHeader';
import { connectDb } from '@/lib/db';
import { getMangaById } from '@/lib/queries/admin';

export const metadata = { title: 'Edit Manga' };

export default async function EditMangaPage({ params }) {
  const { id } = await params;
  await connectDb();
  const manga = await getMangaById(id);
  if (!manga) notFound();

  return (
    <>
      <PageHeader title={`Edit ${manga.title}`} />
      <MangaForm
        manga={{
          id: manga._id,
          title: manga.title,
          alternativeTitles: manga.alternativeTitles,
          author: manga.author,
          artist: manga.artist,
          status: manga.status,
          genres: manga.genres,
          description: manga.description,
          coverImage: manga.coverImage,
          bannerImage: manga.bannerImage,
        }}
      />
    </>
  );
}
