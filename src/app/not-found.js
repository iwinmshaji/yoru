import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-jp text-6xl text-accent">夜</p>
      <h1 className="font-display text-4xl font-semibold">Nothing here</h1>
      <p className="max-w-sm text-dim">The page you are looking for does not exist or has been unpublished.</p>
      <Link href="/" className="btn btn-primary mt-2">
        Back to home
      </Link>
    </div>
  );
}
