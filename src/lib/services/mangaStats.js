import mongoose from 'mongoose';
import Chapter from '../models/Chapter';
import Manga from '../models/Manga';

export async function syncMangaStats(mangaId) {
  const [stats] = await Chapter.aggregate([
    { $match: { mangaId: new mongoose.Types.ObjectId(String(mangaId)), published: true } },
    {
      $group: {
        _id: null,
        count: { $sum: 1 },
        latestNumber: { $max: '$chapterNumber' },
        latestAt: { $max: '$publishedAt' },
      },
    },
  ]);

  await Manga.updateOne(
    { _id: mangaId },
    {
      chapterCount: stats?.count ?? 0,
      latestChapterNumber: stats?.latestNumber ?? null,
      latestChapterAt: stats?.latestAt ?? null,
    },
    { timestamps: false },
  );
}
