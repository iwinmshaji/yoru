import Icon from './Icon';

function visiblePages(current, total) {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  return [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
}

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;

  const items = [];
  visiblePages(page, pages).forEach((number, index, list) => {
    if (index > 0 && number - list[index - 1] > 1) items.push({ gap: number });
    items.push({ number });
  });

  const base = 'flex h-10 min-w-10 items-center justify-center rounded border px-3 text-sm font-semibold';

  return (
    <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${base} border-line text-fg disabled:opacity-30`}
        aria-label="Previous page"
      >
        <Icon name="left" size={18} />
      </button>
      {items.map((item) =>
        item.gap ? (
          <span key={`gap-${item.gap}`} className="px-1 text-dim">
            …
          </span>
        ) : (
          <button
            key={item.number}
            type="button"
            onClick={() => onChange(item.number)}
            aria-current={item.number === page ? 'page' : undefined}
            className={`${base} ${
              item.number === page ? 'border-accent bg-accent text-ink' : 'border-line text-fg hover:border-dim'
            }`}
          >
            {item.number}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === pages}
        className={`${base} border-line text-fg disabled:opacity-30`}
        aria-label="Next page"
      >
        <Icon name="right" size={18} />
      </button>
    </nav>
  );
}
