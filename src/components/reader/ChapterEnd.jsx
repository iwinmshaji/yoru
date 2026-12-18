import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import { formatChapter } from '@/lib/text';

export default function ChapterEnd({ slug, chapterNumber, previous, next }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 px-6 py-16 text-center">
      <p className="font-jp text-3xl text-accent">終</p>
      <p className="font-display text-2xl font-semibold">End of {formatChapter(chapterNumber)}</p>

      {next != null ? (
        <Link href={`/read/${slug}/${next}`} className="btn btn-primary mt-3 h-14 w-full text-base">
          Next {formatChapter(next)}
          <Icon name="right" size={20} />
        </Link>
      ) : (
        <p className="mt-1 text-sm text-dim">You are all caught up. New chapters will appear here.</p>
      )}

      <div className="mt-1 flex w-full gap-3">
        {previous != null && (
          <Link href={`/read/${slug}/${previous}`} className="btn btn-ghost flex-1">
            <Icon name="left" size={18} />
            Previous
          </Link>
        )}
        <Link href={`/manga/${slug}`} className="btn btn-ghost flex-1">
          Details
        </Link>
      </div>
    </div>
  );
}
