import { route, readJson, assertObjectId } from '@/lib/api';
import { createChapter } from '@/lib/services/chapterService';
import { chapterInput } from '@/lib/validators';

export const POST = route(
  async ({ request, params }) => {
    const chapter = await createChapter(assertObjectId(params.id), chapterInput.parse(await readJson(request)));
    return { id: String(chapter._id) };
  },
  { admin: true },
);
