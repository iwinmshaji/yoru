import { route } from '@/lib/api';
import Manga from '@/lib/models/Manga';

export const POST = route(async ({ params }) => {
  await Manga.updateOne({ slug: params.slug.toLowerCase() }, { $inc: { views: 1 } }, { timestamps: false });
  return { ok: true };
});
