import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import HeroVideo from './HeroVideo';

export default function Hero({ title, description }) {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-3.5rem)] items-end overflow-hidden bg-ink md:min-h-[640px] md:items-center">
      <HeroVideo />
      <div className="absolute inset-0 bg-ink/45" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-base to-transparent" />

      <div className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-24 sm:px-5 md:pb-0">
        <div className="max-w-xl">
          <p className="font-jp text-sm text-accent">夜に読む</p>
          <h1 className="mt-2 font-display text-5xl font-bold leading-[0.95] sm:text-6xl md:text-7xl">{title}</h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-fg/85 sm:text-lg">{description}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#library" className="btn btn-primary h-12 px-6">
              Explore Library
              <Icon name="down" size={18} />
            </a>
            <Link href="/random" prefetch={false} className="btn h-12 border border-fg/30 bg-ink/40 px-5 text-fg hover:bg-ink/70">
              <Icon name="shuffle" size={18} />
              Random manga
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
