import Link from 'next/link';
import AdminPager from '@/components/admin/AdminPager';
import DeleteMangaButton from '@/components/admin/DeleteMangaButton';
import PageHeader from '@/components/admin/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import Icon from '@/components/ui/Icon';
import StatusBadge from '@/components/ui/StatusBadge';
import { connectDb } from '@/lib/db';
import { coverSrcSet, coverUrl } from '@/lib/image';
import { listAllManga } from '@/lib/queries/admin';

export const metadata = { title: 'Manage Manga' };

export default async function ManageMangaPage({ searchParams }) {
  const { q = '', page = '1' } = await searchParams;
  await connectDb();
  const result = await listAllManga({ q, page: Math.max(1, Number(page) || 1) });

  return (
    <>
      <PageHeader
        title="Manage Manga"
        description={`${result.total} in your library`}
        actions={
          <Link href="/admin/manga/new" className="btn btn-primary btn-sm">
            <Icon name="plus" size={16} />
            Add manga
          </Link>
        }
      />

      <form className="mb-5 flex max-w-md gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Search by title" aria-label="Search manga" className="field" />
        <button type="submit" className="btn btn-ghost">
          Search
        </button>
      </form>

      {result.items.length === 0 ? (
        <EmptyState icon="book" title={q ? 'No manga matches that search' : 'No manga yet'}>
          {!q && 'Create a manga once, then add chapters to it whenever you like.'}
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-panel">
          {result.items.map((manga) => (
            <li key={manga._id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
              <img
                src={coverUrl(manga.coverImage.url, 96)}
                srcSet={coverSrcSet(manga.coverImage.url, 96)}
                alt=""
                width="48"
                height="72"
                className="h-[72px] w-12 shrink-0 rounded-sm bg-raised object-cover"
              />
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate font-semibold">{manga.title}</p>
                <div className="mt-1 flex items-center gap-2">
                  <StatusBadge status={manga.status} />
                  <span className="text-xs text-dim">{manga.chapterCount} published</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/manga/${manga._id}/chapters/new`} className="btn btn-primary btn-sm">
                  <Icon name="plus" size={16} />
                  Add chapter
                </Link>
                <Link href={`/admin/manga/${manga._id}/chapters`} className="btn btn-ghost btn-sm">
                  Chapters
                </Link>
                <Link href={`/admin/manga/${manga._id}/edit`} className="btn btn-ghost btn-sm">
                  <Icon name="edit" size={16} />
                  Edit
                </Link>
                <DeleteMangaButton id={manga._id} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <AdminPager basePath="/admin/manga" params={q ? { q } : {}} page={Number(page) || 1} pages={result.pages} />
    </>
  );
}
