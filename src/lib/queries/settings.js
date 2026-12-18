import { cache } from 'react';
import Setting from '../models/Setting';
import { connectDb } from '../db';
import { DEFAULT_SETTINGS } from '../constants';
import { plain } from '../serialize';

const FIELDS = Object.keys(DEFAULT_SETTINGS);

export const getSettings = cache(async () => {
  try {
    await connectDb();
    const stored = await Setting.findOne({ key: 'site' }).lean();
    const merged = { ...DEFAULT_SETTINGS };
    FIELDS.forEach((field) => {
      if (stored?.[field]) merged[field] = stored[field];
    });
    return plain(merged);
  } catch {
    return DEFAULT_SETTINGS;
  }
});

export async function saveSettings(values) {
  await Setting.findOneAndUpdate({ key: 'site' }, { $set: values }, { upsert: true });
}
