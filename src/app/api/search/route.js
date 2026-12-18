import { route } from '@/lib/api';
import { suggestManga } from '@/lib/queries/manga';

export const GET = route(
  async ({ request }) => {
    const q = (new URL(request.url).searchParams.get('q') ?? '').trim().slice(0, 100);
    return { items: q ? await suggestManga(q) : [] };
  },
  { cache: true },
);
