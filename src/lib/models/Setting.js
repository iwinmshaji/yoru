import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    siteName: { type: String, trim: true, maxlength: 60 },
    heroTitle: { type: String, trim: true, maxlength: 120 },
    heroDescription: { type: String, trim: true, maxlength: 400 },
    footerText: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true },
);

export default mongoose.models.Setting || mongoose.model('Setting', settingSchema);
