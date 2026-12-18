import Link from 'next/link';

export default function Logo({ className = '' }) {
  return (
    <Link href="/" className={`flex items-baseline gap-2 ${className}`} aria-label="YORU home">
      <span className="font-display text-2xl font-bold tracking-wide text-fg">YORU</span>
      <span className="font-jp text-xl leading-none text-accent">夜</span>
    </Link>
  );
}
