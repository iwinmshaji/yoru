import AdminPager from '@/components/admin/AdminPager';
import ChaptersTable from '@/components/admin/ChaptersTable';
import PageHeader from '@/components/admin/PageHeader';
import { connectDb } from '@/lib/db';
import { listAllChapters, listMangaOptions } from '@/lib/queries/admin';

export const metadata = { title: 'Manage Chapters' };

export default async function ManageChaptersPage({ searchParams }) {
  const { manga = '', status = '', page = '1' } = await searchParams;
  const pageNumber = Math.max(1, Number(page) || 1);
  await connectDb();
  const [result, options] = await Promise.all([
    listAllChapters({ mangaId: manga, status, page: pageNumber }),
    listMangaOptions(),
  ]);

  const params = {};
  if (manga) params.manga = manga;
  if (status) params.status = status;

  return (
    <>
      <PageHeader title="Manage Chapters" description={`${result.total} chapters`} />

      <form className="mb-5 flex flex-wrap gap-2">
        <select name="manga" defaultValue={manga} aria-label="Filter by manga" className="field w-full sm:w-64">
          <option value="">All manga</option>
          {options.map((option) => (
            <option key={option._id} value={option._id}>
              {option.title}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status} aria-label="Filter by status" className="field w-full sm:w-40">
          <option value="">Any status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <button type="submit" className="btn btn-ghost">
          Filter
        </button>
      </form>

      <ChaptersTable chapters={result.items} />
      <AdminPager basePath="/admin/chapters" params={params} page={pageNumber} pages={result.pages} />
    </>
  );
}
