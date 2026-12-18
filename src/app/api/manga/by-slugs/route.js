import { route } from '@/lib/api';
import { getMangaBySlugs } from '@/lib/queries/manga';

export const GET = route(async ({ request }) => {
  const raw = new URL(request.url).searchParams.get('slugs') ?? '';
  const slugs = raw
    .split(',')
    .map((slug) => slug.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 60);
  const items = await getMangaBySlugs(slugs);
  const order = new Map(slugs.map((slug, index) => [slug, index]));
  return { items: items.sort((a, b) => order.get(a.slug) - order.get(b.slug)) };
});
