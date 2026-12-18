import mongoose from 'mongoose';

const pageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
  },
  { _id: false },
);

const chapterSchema = new mongoose.Schema(
  {
    mangaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Manga', required: true },
    chapterNumber: { type: Number, required: true, min: 0 },
    chapterTitle: { type: String, default: '', trim: true, maxlength: 200 },
    pages: { type: [pageSchema], default: [] },
    published: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

chapterSchema.index({ mangaId: 1, chapterNumber: 1 }, { unique: true });
chapterSchema.index({ published: 1, publishedAt: -1 });

export default mongoose.models.Chapter || mongoose.model('Chapter', chapterSchema);
