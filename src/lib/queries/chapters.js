import Chapter from '../models/Chapter';
import Manga from '../models/Manga';
import { plain } from '../serialize';

export async function getChapterList(mangaId, { includeDrafts = false } = {}) {
  const filter = includeDrafts ? { mangaId } : { mangaId, published: true };
  const chapters = await Chapter.find(filter)
    .select('chapterNumber chapterTitle published publishedAt createdAt')
    .sort({ chapterNumber: 1 })
    .lean();
  return plain(chapters);
}

export async function getLatestChapters(limit = 12) {
  const chapters = await Chapter.find({ published: true })
    .select('chapterNumber chapterTitle publishedAt mangaId')
    .sort({ publishedAt: -1 })
    .limit(limit)
    .populate('mangaId', 'title slug coverImage')
    .lean();
  return plain(chapters.filter((chapter) => chapter.mangaId));
}

export async function getChapterForReading(slug, chapterNumber, { includeDrafts = false } = {}) {
  const manga = await Manga.findOne({ slug: String(slug).toLowerCase() }).select('title slug coverImage').lean();
  if (!manga) return null;

  const visibility = includeDrafts ? {} : { published: true };
  const [chapter, chapters] = await Promise.all([
    Chapter.findOne({ mangaId: manga._id, chapterNumber, ...visibility }).lean(),
    Chapter.find({ mangaId: manga._id, ...visibility })
      .select('chapterNumber chapterTitle')
      .sort({ chapterNumber: 1 })
      .lean(),
  ]);
  if (!chapter) return null;

  const position = chapters.findIndex((entry) => entry.chapterNumber === chapterNumber);
  return plain({
    manga,
    chapter,
    chapters,
    previous: chapters[position - 1]?.chapterNumber ?? null,
    next: chapters[position + 1]?.chapterNumber ?? null,
  });
}
