import Chapter from '../models/Chapter';
import Manga from '../models/Manga';
import { ApiError } from '../errors';
import { deleteAssets } from '../storage/cloudinary';
import { syncMangaStats } from './mangaStats';

function rethrowDuplicate(error, chapterNumber) {
  if (error?.code === 11000) {
    throw new ApiError(409, `Chapter ${chapterNumber} already exists for this manga`);
  }
  throw error;
}

export async function createChapter(mangaId, input) {
  if (!(await Manga.exists({ _id: mangaId }))) throw new ApiError(404, 'Manga not found');

  try {
    const chapter = await Chapter.create({
      ...input,
      mangaId,
      publishedAt: input.published ? new Date() : null,
    });
    await syncMangaStats(mangaId);
    return chapter;
  } catch (error) {
    return rethrowDuplicate(error, input.chapterNumber);
  }
}

export async function updateChapter(id, input) {
  const chapter = await Chapter.findById(id);
  if (!chapter) throw new ApiError(404, 'Chapter not found');

  const keptIds = new Set(input.pages.map((page) => page.publicId));
  const removedIds = chapter.pages.map((page) => page.publicId).filter((publicId) => !keptIds.has(publicId));

  const publishedAt = input.published ? (chapter.published ? chapter.publishedAt : new Date()) : null;
  chapter.set({ ...input, publishedAt });

  try {
    await chapter.save();
  } catch (error) {
    return rethrowDuplicate(error, input.chapterNumber);
  }

  await syncMangaStats(chapter.mangaId);
  await deleteAssets(removedIds);
  return chapter;
}

export async function setChapterPublished(id, published) {
  const chapter = await Chapter.findById(id);
  if (!chapter) throw new ApiError(404, 'Chapter not found');
  if (published && chapter.pages.length === 0) throw new ApiError(400, 'A chapter needs at least one page to be published');

  if (published && !chapter.published) chapter.publishedAt = new Date();
  if (!published) chapter.publishedAt = null;
  chapter.published = published;
  await chapter.save();
  await syncMangaStats(chapter.mangaId);
}

export async function deleteChapter(id) {
  const chapter = await Chapter.findById(id);
  if (!chapter) throw new ApiError(404, 'Chapter not found');

  await chapter.deleteOne();
  await syncMangaStats(chapter.mangaId);
  await deleteAssets(chapter.pages.map((page) => page.publicId));
}
