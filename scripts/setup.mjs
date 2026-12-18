import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Admin from '../src/lib/models/Admin.js';
import Chapter from '../src/lib/models/Chapter.js';
import Manga from '../src/lib/models/Manga.js';
import RateLimit from '../src/lib/models/RateLimit.js';
import Setting from '../src/lib/models/Setting.js';

const { MONGODB_URI, ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;

if (!MONGODB_URI) fail('MONGODB_URI is missing from .env.local');
if (!ADMIN_USERNAME || !ADMIN_PASSWORD) fail('ADMIN_USERNAME and ADMIN_PASSWORD are required');
if (ADMIN_PASSWORD.length < 4) fail('ADMIN_PASSWORD must be at least 4 characters');

function fail(message) {
  console.error(message);
  process.exit(1);
}

await mongoose.connect(MONGODB_URI);

for (const model of [Manga, Chapter, Admin, Setting, RateLimit]) {
  await model.syncIndexes();
  console.log(`indexes ready: ${model.collection.name}`);
}

const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
const username = ADMIN_USERNAME.trim().toLowerCase();
await Admin.findOneAndUpdate({ username }, { $set: { passwordHash, role: 'admin' } }, { upsert: true });
console.log(`admin account ready: ${username}`);

await mongoose.disconnect();
