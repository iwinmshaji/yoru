import Chapter from '../models/Chapter';
import Manga from '../models/Manga';
import { ApiError } from '../errors';
import { slugify } from '../text';
import { deleteAssets } from '../storage/cloudinary';

async function uniqueSlug(title) {
  const base = slugify(title) || 'manga';
  let slug = base;
  for (let suffix = 2; await Manga.exists({ slug }); suffix += 1) {
    slug = `${base}-${suffix}`;
  }
  return slug;
}

async function findManga(id) {
  const manga = await Manga.findById(id);
  if (!manga) throw new ApiError(404, 'Manga not found');
  return manga;
}

export async function createManga(input) {
  return Manga.create({ ...input, slug: await uniqueSlug(input.title) });
}

export async function updateManga(id, input) {
  const manga = await findManga(id);
  const replaced = [];
  if (manga.coverImage.publicId !== input.coverImage.publicId) {
    replaced.push(manga.coverImage.publicId);
  }
  if (manga.bannerImage && manga.bannerImage.publicId !== input.bannerImage?.publicId) {
    replaced.push(manga.bannerImage.publicId);
  }

  manga.set(input);
  await manga.save();
  await deleteAssets(replaced);
  return manga;
}

export async function deleteManga(id) {
  const manga = await findManga(id);
  const chapters = await Chapter.find({ mangaId: id }).select('pages.publicId').lean();
  const pageIds = chapters.flatMap((chapter) => chapter.pages.map((page) => page.publicId));

  await Chapter.deleteMany({ mangaId: id });
  await manga.deleteOne();
  await deleteAssets([manga.coverImage.publicId, manga.bannerImage?.publicId, ...pageIds]);
}
