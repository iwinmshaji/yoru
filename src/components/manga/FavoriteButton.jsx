'use client';

import Icon from '@/components/ui/Icon';
import { useFavorites } from '@/lib/client/reader-data';

export default function FavoriteButton({ slug }) {
  const { has, toggle } = useFavorites();
  const active = has(slug);

  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      aria-pressed={active}
      className={`btn h-12 border px-4 ${active ? 'border-accent text-accent' : 'btn-ghost'}`}
    >
      <Icon name="heart" filled={active} size={18} />
      {active ? 'Favorited' : 'Favorite'}
    </button>
  );
}
