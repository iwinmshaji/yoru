import mongoose from 'mongoose';
import { MANGA_STATUSES } from '../constants.js';

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const mangaSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true },
    alternativeTitles: [{ type: String, trim: true, maxlength: 200 }],
    description: { type: String, default: '', maxlength: 5000 },
    author: { type: String, required: true, trim: true, maxlength: 120 },
    artist: { type: String, default: '', trim: true, maxlength: 120 },
    coverImage: { type: imageSchema, required: true },
    bannerImage: { type: imageSchema, default: null },
    genres: [{ type: String }],
    status: { type: String, enum: MANGA_STATUSES, default: 'Ongoing' },
    views: { type: Number, default: 0 },
    chapterCount: { type: Number, default: 0 },
    latestChapterNumber: { type: Number, default: null },
    latestChapterAt: { type: Date, default: null },
  },
  { timestamps: true },
);

mangaSchema.index({ chapterCount: 1, latestChapterAt: -1 });
mangaSchema.index({ chapterCount: 1, views: -1 });
mangaSchema.index({ chapterCount: 1, title: 1 });
mangaSchema.index({ genres: 1 });

export default mongoose.models.Manga || mongoose.model('Manga', mangaSchema);
