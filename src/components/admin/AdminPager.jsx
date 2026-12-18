import Link from 'next/link';

export default function AdminPager({ basePath, params = {}, page, pages }) {
  if (pages <= 1) return null;

  const hrefFor = (target) => {
    const query = new URLSearchParams({ ...params, page: String(target) });
    return `${basePath}?${query}`;
  };

  return (
    <nav className="mt-6 flex items-center justify-between text-sm" aria-label="Pagination">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className="btn btn-ghost btn-sm">
          Previous
        </Link>
      ) : (
        <span />
      )}
      <span className="text-dim">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link href={hrefFor(page + 1)} className="btn btn-ghost btn-sm">
          Next
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
