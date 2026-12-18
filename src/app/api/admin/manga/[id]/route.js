import { route, readJson, assertObjectId } from '@/lib/api';
import { deleteManga, updateManga } from '@/lib/services/mangaService';
import { mangaInput } from '@/lib/validators';

export const PUT = route(
  async ({ request, params }) => {
    const manga = await updateManga(assertObjectId(params.id), mangaInput.parse(await readJson(request)));
    return { id: String(manga._id), slug: manga.slug };
  },
  { admin: true },
);

export const DELETE = route(
  async ({ params }) => {
    await deleteManga(assertObjectId(params.id));
    return { ok: true };
  },
  { admin: true },
);
