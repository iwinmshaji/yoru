import { z } from 'zod';
import { route, readJson, assertObjectId } from '@/lib/api';
import { deleteChapter, setChapterPublished, updateChapter } from '@/lib/services/chapterService';
import { chapterInput } from '@/lib/validators';

const publishInput = z.object({ published: z.boolean() });

export const PUT = route(
  async ({ request, params }) => {
    const chapter = await updateChapter(assertObjectId(params.id), chapterInput.parse(await readJson(request)));
    return { id: String(chapter._id) };
  },
  { admin: true },
);

export const PATCH = route(
  async ({ request, params }) => {
    const { published } = publishInput.parse(await readJson(request));
    await setChapterPublished(assertObjectId(params.id), published);
    return { ok: true };
  },
  { admin: true },
);

export const DELETE = route(
  async ({ params }) => {
    await deleteChapter(assertObjectId(params.id));
    return { ok: true };
  },
  { admin: true },
);
