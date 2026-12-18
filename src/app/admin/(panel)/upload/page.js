import MangaPicker from '@/components/admin/MangaPicker';
import PageHeader from '@/components/admin/PageHeader';
import { connectDb } from '@/lib/db';
import { listMangaOptions } from '@/lib/queries/admin';

export const metadata = { title: 'Upload Chapters' };

export default async function UploadPage() {
  await connectDb();
  const options = await listMangaOptions();

  return (
    <>
      <PageHeader title="Upload Chapters" description="Pick the manga this chapter belongs to." />
      <MangaPicker options={options} />
    </>
  );
}
