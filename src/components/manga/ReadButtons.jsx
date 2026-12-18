'use client';

import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import { useProgressMap } from '@/lib/client/reader-data';
import { formatChapter } from '@/lib/text';

export default function ReadButtons({ slug, firstChapter, lastChapters }) {
  const last = useProgressMap()[slug]?.last;
  const canContinue = last && lastChapters.includes(last.chapterNumber);

  if (!firstChapter && firstChapter !== 0) {
    return <span className="btn h-12 cursor-not-allowed bg-raised px-6 text-dim">No chapters yet</span>;
  }

  return (
    <>
      <Link href={`/read/${slug}/${firstChapter}`} className={`btn h-12 px-6 ${canContinue ? 'btn-ghost' : 'btn-primary'}`}>
        <Icon name="play" size={16} filled />
        Start Reading
      </Link>
      {canContinue && (
        <Link href={`/read/${slug}/${last.chapterNumber}`} className="btn btn-primary h-12 px-6">
          Continue · {formatChapter(last.chapterNumber)}
        </Link>
      )}
    </>
  );
}
