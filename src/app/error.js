'use client';

export default function GlobalError({ reset }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-display text-4xl font-semibold">Something went wrong</h1>
      <p className="max-w-sm text-dim">The page could not be loaded. This is usually temporary.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-2">
        Try again
      </button>
    </div>
  );
}
