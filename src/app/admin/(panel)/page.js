import Link from 'next/link';
import PageHeader from '@/components/admin/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import StatusBadge from '@/components/ui/StatusBadge';
import { connectDb } from '@/lib/db';
import { coverSrcSet, coverUrl } from '@/lib/image';
import { getDashboardStats } from '@/lib/queries/admin';
import { formatChapter, timeAgo } from '@/lib/text';

export const metadata = { title: 'Dashboard' };

function Stat({ label, value, note }) {
  return (
    <div className="rounded-lg border border-line bg-panel p-5">
      <p className="text-sm text-dim">{label}</p>
      <p className="mt-1 font-display text-5xl font-semibold leading-none">{value.toLocaleString('en-US')}</p>
      {note && <p className="mt-2 text-xs text-dim">{note}</p>}
    </div>
  );
}

export default async function DashboardPage() {
  await connectDb();
  const stats = await getDashboardStats();

  return (
    <>
      <PageHeader
        title="Dashboard"
        actions={
          <>
            <Link href="/admin/manga/new" className="btn btn-ghost btn-sm">
              Add manga
            </Link>
            <Link href="/admin/upload" className="btn btn-primary btn-sm">
              Upload chapter
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Total manga" value={stats.totalManga} />
        <Stat label="Total chapters" value={stats.totalChapters} note={`${stats.draftChapters} draft`} />
        <Stat label="Uploaded pages" value={stats.totalPages} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 font-display text-2xl font-semibold">Recently uploaded chapters</h2>
          {stats.recentChapters.length === 0 ? (
            <EmptyState icon="layers" title="No chapters yet" />
          ) : (
            <ul className="divide-y divide-line rounded-lg border border-line bg-panel">
              {stats.recentChapters.map((chapter) => (
                <li key={chapter._id}>
                  <Link href={`/admin/chapters/${chapter._id}/edit`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-raised">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{chapter.mangaId.title}</span>
                      <span className="block text-sm text-dim">
                        {formatChapter(chapter.chapterNumber)} · {chapter.published ? 'Published' : 'Draft'}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-dim" suppressHydrationWarning>
                      {timeAgo(chapter.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-3 font-display text-2xl font-semibold">Recently added manga</h2>
          {stats.recentManga.length === 0 ? (
            <EmptyState icon="book" title="No manga yet">
              <Link href="/admin/manga/new" className="text-accent hover:underline">
                Create your first manga
              </Link>
            </EmptyState>
          ) : (
            <ul className="divide-y divide-line rounded-lg border border-line bg-panel">
              {stats.recentManga.map((manga) => (
                <li key={manga._id}>
                  <Link href={`/admin/manga/${manga._id}/chapters`} className="flex items-center gap-3 px-4 py-3 hover:bg-raised">
                    <img
                      src={coverUrl(manga.coverImage.url, 80)}
                      srcSet={coverSrcSet(manga.coverImage.url, 80)}
                      alt=""
                      width="40"
                      height="60"
                      className="h-[60px] w-10 shrink-0 rounded-sm bg-raised object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{manga.title}</span>
                      <span className="block text-xs text-dim" suppressHydrationWarning>
                        Added {timeAgo(manga.createdAt)}
                      </span>
                    </span>
                    <StatusBadge status={manga.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
