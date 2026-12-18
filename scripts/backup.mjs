import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';

const COLLECTIONS = ['mangas', 'chapters', 'settings'];

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is missing from .env.local');
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const folder = path.join('backups', stamp);
await mkdir(folder, { recursive: true });

const { EJSON } = mongoose.mongo.BSON;
for (const name of COLLECTIONS) {
  const documents = await mongoose.connection.db.collection(name).find().toArray();
  await writeFile(path.join(folder, `${name}.json`), EJSON.stringify(documents, null, 2));
  console.log(`${name}: ${documents.length} documents`);
}

await mongoose.disconnect();
console.log(`backup written to ${folder}`);
