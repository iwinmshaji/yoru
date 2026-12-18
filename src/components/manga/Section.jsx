import Link from 'next/link';

export default function Section({ id, title, href, linkLabel = 'View all', children }) {
  return (
    <section id={id} className="mx-auto mt-12 max-w-7xl scroll-mt-20 px-4 sm:px-5 md:mt-16">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="font-display text-3xl font-semibold leading-none sm:text-[34px]">{title}</h2>
        {href && (
          <Link href={href} className="pb-0.5 text-sm text-dim hover:text-accent">
            {linkLabel}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
