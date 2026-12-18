import Link from 'next/link';
import Logo from '@/components/ui/Logo';

export default function Footer({ settings }) {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-5 md:flex-row md:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-sm leading-relaxed text-dim">{settings.footerText}</p>
        </div>
        <nav aria-label="Footer" className="flex gap-12 text-sm">
          <ul className="space-y-2.5">
            <li>
              <Link href="/library" className="text-dim hover:text-fg">
                Library
              </Link>
            </li>
            <li>
              <Link href="/random" prefetch={false} className="text-dim hover:text-fg">
                Random manga
              </Link>
            </li>
          </ul>
          <ul className="space-y-2.5">
            <li>
              <Link href="/favorites" className="text-dim hover:text-fg">
                Favorites
              </Link>
            </li>
            <li>
              <Link href="/history" className="text-dim hover:text-fg">
                Reading history
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <p className="border-t border-line py-5 text-center text-xs text-dim">
        © {new Date().getFullYear()} {settings.siteName}
      </p>
    </footer>
  );
}
