import Hero from '@/components/site/Hero';
import Section from '@/components/manga/Section';
import MangaRail from '@/components/manga/MangaRail';
import LatestChapters from '@/components/manga/LatestChapters';
import LibraryBrowser from '@/components/manga/LibraryBrowser';
import EmptyState from '@/components/ui/EmptyState';
import { connectDb } from '@/lib/db';
import { getLatestChapters } from '@/lib/queries/chapters';
import { getPopular, getRecentlyUpdated, getUsedGenres, listManga } from '@/lib/queries/manga';
import { getSettings } from '@/lib/queries/settings';

const DEFAULT_FILTERS = { q: '', genre: undefined, letter: undefined, sort: 'latest', page: 1 };

export default async function HomePage() {
  const settings = await getSettings();
  await connectDb();
  const [recent, popular, latestChapters, library, genres] = await Promise.all([
    getRecentlyUpdated(12),
    getPopular(12),
    getLatestChapters(10),
    listManga(),
    getUsedGenres(),
  ]);

  return (
    <>
      <Hero title={settings.heroTitle} description={settings.heroDescription} />

      {library.total === 0 ? (
        <div className="mx-auto mt-12 max-w-3xl px-4">
          <EmptyState title="The library is empty">
            Sign in to the admin dashboard, create a manga and upload its first chapter. It will show up here right away.
          </EmptyState>
        </div>
      ) : (
        <>
          <Section title="Recently Updated" href="/library">
            <MangaRail items={recent} />
          </Section>
          <Section title="Popular Manga" href="/library?sort=popular">
            <MangaRail items={popular} />
          </Section>
          <Section title="Latest Chapters">
            <LatestChapters chapters={latestChapters} />
          </Section>
          <Section id="library" title="Complete Library">
            <LibraryBrowser initial={library} initialFilters={DEFAULT_FILTERS} genres={genres} />
          </Section>
        </>
      )}
    </>
  );
}
