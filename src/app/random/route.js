import { NextResponse } from 'next/server';
import { connectDb } from '@/lib/db';
import { getRandomSlug } from '@/lib/queries/manga';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  let target = '/';
  try {
    await connectDb();
    const slug = await getRandomSlug();
    if (slug) target = `/manga/${slug}`;
  } catch {
    target = '/';
  }
  return NextResponse.redirect(new URL(target, request.url), 307);
}
