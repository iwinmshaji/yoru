import mongoose from 'mongoose';
import Chapter from '../models/Chapter';
import Manga from '../models/Manga';
import { escapeRegex } from '../text';
import { plain } from '../serialize';

export const ADMIN_PAGE_SIZE = 20;

export async function getDashboardStats() {
  const [totalManga, totalChapters, publishedChapters, pageTotals, recentChapters, recentManga] =
    await Promise.all([
      Manga.estimatedDocumentCount(),
      Chapter.estimatedDocumentCount(),
      Chapter.countDocuments({ published: true }),
      Chapter.aggregate([{ $group: { _id: null, pages: { $sum: { $size: '$pages' } } } }]),
      Chapter.find()
        .select('chapterNumber chapterTitle published createdAt mangaId')
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('mangaId', 'title')
        .lean(),
      Manga.find().select('title slug coverImage status createdAt').sort({ createdAt: -1 }).limit(6).lean(),
    ]);

  return plain({
    totalManga,
    totalChapters,
    draftChapters: totalChapters - publishedChapters,
    totalPages: pageTotals[0]?.pages ?? 0,
    recentChapters: recentChapters.filter((chapter) => chapter.mangaId),
    recentManga,
  });
}

export async function listAllManga({ q = '', page = 1 } = {}) {
  const filter = q ? { title: new RegExp(escapeRegex(q), 'i') } : {};
  const [items, total] = await Promise.all([
    Manga.find(filter)
      .select('title slug coverImage status chapterCount latestChapterNumber updatedAt')
      .sort({ updatedAt: -1 })
      .skip((page - 1) * ADMIN_PAGE_SIZE)
      .limit(ADMIN_PAGE_SIZE)
      .lean(),
    Manga.countDocuments(filter),
  ]);
  return plain({ items, total, pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) });
}

export async function listMangaOptions() {
  const items = await Manga.find().select('title slug coverImage chapterCount').sort({ title: 1 }).lean();
  return plain(items);
}

export async function getMangaById(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  const manga = await Manga.findById(id).lean();
  return manga ? plain(manga) : null;
}

export async function listAllChapters({ mangaId, status, page = 1 } = {}) {
  const filter = {};
  if (mangaId && mongoose.isValidObjectId(mangaId)) filter.mangaId = mangaId;
  if (status === 'published') filter.published = true;
  if (status === 'draft') filter.published = false;

  const [items, total] = await Promise.all([
    Chapter.find(filter)
      .select('chapterNumber chapterTitle published publishedAt createdAt mangaId pages')
      .sort({ updatedAt: -1 })
      .skip((page - 1) * ADMIN_PAGE_SIZE)
      .limit(ADMIN_PAGE_SIZE)
      .populate('mangaId', 'title slug')
      .lean(),
    Chapter.countDocuments(filter),
  ]);

  const rows = items
    .filter((chapter) => chapter.mangaId)
    .map(({ pages, ...chapter }) => ({ ...chapter, pageCount: pages.length }));
  return plain({ items: rows, total, pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) });
}

export async function listChaptersOfManga(mangaId) {
  const chapters = await Chapter.find({ mangaId })
    .select('chapterNumber chapterTitle published publishedAt createdAt pages')
    .sort({ chapterNumber: -1 })
    .lean();
  return plain(chapters.map(({ pages, ...chapter }) => ({ ...chapter, pageCount: pages.length })));
}

export async function getChapterById(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  const chapter = await Chapter.findById(id).lean();
  return chapter ? plain(chapter) : null;
}

export async function findUsedAssetIds(publicIds) {
  const [mangaUses, chapterUses] = await Promise.all([
    Manga.find({ $or: [{ 'coverImage.publicId': { $in: publicIds } }, { 'bannerImage.publicId': { $in: publicIds } }] })
      .select('coverImage.publicId bannerImage.publicId')
      .lean(),
    Chapter.find({ 'pages.publicId': { $in: publicIds } }).select('pages.publicId').lean(),
  ]);

  const used = new Set();
  mangaUses.forEach((manga) => {
    used.add(manga.coverImage?.publicId);
    used.add(manga.bannerImage?.publicId);
  });
  chapterUses.forEach((chapter) => chapter.pages.forEach((page) => used.add(page.publicId)));
  return used;
}
