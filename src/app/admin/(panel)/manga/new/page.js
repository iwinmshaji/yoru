import MangaForm from '@/components/admin/MangaForm';
import PageHeader from '@/components/admin/PageHeader';

export const metadata = { title: 'Add Manga' };

export default function NewMangaPage() {
  return (
    <>
      <PageHeader title="Add Manga" description="Create the series once. Chapters are added to it afterwards." />
      <MangaForm />
    </>
  );
}
