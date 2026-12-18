import LibraryBrowser from '@/components/manga/LibraryBrowser';
import { connectDb } from '@/lib/db';
import { getUsedGenres, listManga } from '@/lib/queries/manga';
import { libraryQuery } from '@/lib/validators';

export const metadata = { title: 'Library' };

export default async function LibraryPage({ searchParams }) {
  const filters = libraryQuery.parse(await searchParams);
  await connectDb();
  const [initial, genres] = await Promise.all([listManga(filters), getUsedGenres()]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-5">
      <h1 className="mb-6 font-display text-4xl font-semibold">Library</h1>
      <LibraryBrowser
        initial={initial}
        initialFilters={{
          q: filters.q,
          genre: filters.genre,
          letter: filters.letter,
          sort: filters.sort,
          page: filters.page,
        }}
        genres={genres}
        syncUrl
      />
    </div>
  );
}
