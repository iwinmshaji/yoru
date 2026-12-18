import Link from 'next/link';
import Logo from '@/components/ui/Logo';
import SearchBox from './SearchBox';
import MobileMenu from './MobileMenu';
import ReaderName from './ReaderName';
import { NAV_LINKS } from './nav';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-base pt-safe">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-3 sm:px-5">
        <Logo />
        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
          {NAV_LINKS.filter((link) => link.href !== '/').map((link) => (
            <Link
              key={link.href}
              href={link.href}
              prefetch={link.href !== '/random'}
              className="rounded px-3 py-2 text-[15px] text-dim transition-colors hover:text-fg"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <SearchBox />
          <ReaderName />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
