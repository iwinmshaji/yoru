import { route, readJson } from '@/lib/api';
import { createManga } from '@/lib/services/mangaService';
import { listAllManga } from '@/lib/queries/admin';
import { mangaInput } from '@/lib/validators';

export const GET = route(
  async ({ request }) => {
    const params = new URL(request.url).searchParams;
    return listAllManga({ q: params.get('q') ?? '', page: Number(params.get('page')) || 1 });
  },
  { admin: true },
);

export const POST = route(
  async ({ request }) => {
    const manga = await createManga(mangaInput.parse(await readJson(request)));
    return { id: String(manga._id), slug: manga.slug };
  },
  { admin: true },
);
