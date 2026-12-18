import Manga from '../models/Manga';
import { escapeRegex } from '../text';
import { LIBRARY_PAGE_SIZE } from '../constants';
import { plain } from '../serialize';

const CARD_FIELDS = 'title slug coverImage status chapterCount latestChapterNumber latestChapterAt';

const SORTS = {
  latest: { latestChapterAt: -1, _id: -1 },
  popular: { views: -1, _id: -1 },
  az: { title: 1 },
  za: { title: -1 },
};

function buildFilter({ q, genre, letter }) {
  const filter = { chapterCount: { $gt: 0 } };
  if (genre) filter.genres = genre;
  if (letter) {
    filter.title = letter === '#' ? { $regex: '^[^a-z]', $options: 'i' } : { $regex: `^${letter}`, $options: 'i' };
  }
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: pattern }, { author: pattern }, { alternativeTitles: pattern }];
  }
  return filter;
}

export async function listManga({ page = 1, limit = LIBRARY_PAGE_SIZE, sort = 'latest', ...filters } = {}) {
  const filter = buildFilter(filters);
  const [items, total] = await Promise.all([
    Manga.find(filter)
      .select(CARD_FIELDS)
      .sort(SORTS[sort])
      .collation({ locale: 'en', strength: 2 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Manga.countDocuments(filter),
  ]);
  return { items: plain(items), total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getRecentlyUpdated(limit = 12) {
  const items = await Manga.find({ chapterCount: { $gt: 0 } })
    .select(CARD_FIELDS)
    .sort(SORTS.latest)
    .limit(limit)
    .lean();
  return plain(items);
}

export async function getPopular(limit = 12) {
  const items = await Manga.find({ chapterCount: { $gt: 0 } })
    .select(CARD_FIELDS)
    .sort(SORTS.popular)
    .limit(limit)
    .lean();
  return plain(items);
}

export async function getUsedGenres() {
  const genres = await Manga.distinct('genres', { chapterCount: { $gt: 0 } });
  return genres.sort();
}

export async function getMangaBySlug(slug) {
  const manga = await Manga.findOne({ slug: String(slug).toLowerCase() }).lean();
  return manga ? plain(manga) : null;
}

export async function suggestManga(q) {
  const pattern = new RegExp(escapeRegex(q), 'i');
  const items = await Manga.find({
    chapterCount: { $gt: 0 },
    $or: [{ title: pattern }, { author: pattern }, { alternativeTitles: pattern }],
  })
    .select('title slug author coverImage latestChapterNumber')
    .sort({ views: -1 })
    .limit(6)
    .lean();
  return plain(items);
}

export async function getMangaBySlugs(slugs) {
  const items = await Manga.find({ slug: { $in: slugs }, chapterCount: { $gt: 0 } })
    .select(CARD_FIELDS)
    .lean();
  return plain(items);
}

export async function getRandomSlug() {
  const [pick] = await Manga.aggregate([
    { $match: { chapterCount: { $gt: 0 } } },
    { $sample: { size: 1 } },
    { $project: { slug: 1 } },
  ]);
  return pick?.slug ?? null;
}
