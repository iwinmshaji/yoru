import { route } from '@/lib/api';
import { listManga } from '@/lib/queries/manga';
import { libraryQuery } from '@/lib/validators';

export const GET = route(
  async ({ request }) => {
    const query = libraryQuery.parse(Object.fromEntries(new URL(request.url).searchParams));
    return listManga(query);
  },
  { cache: true },
);
