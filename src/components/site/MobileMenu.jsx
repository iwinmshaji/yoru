'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { NAV_LINKS } from './nav';

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-11 w-11 items-center justify-center rounded text-fg hover:bg-raised"
        aria-label="Open menu"
      >
        <Icon name="menu" />
      </button>

      <div
        className={`fixed inset-0 z-50 bg-black/60 transition-opacity duration-200 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setOpen(false)}
      />
      <nav
        aria-label="Main"
        className={`fixed inset-y-0 right-0 z-50 flex w-72 max-w-[85vw] flex-col border-l border-line bg-panel pt-safe transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between px-4">
          <span className="font-display text-lg font-semibold text-dim">Menu</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded hover:bg-raised"
            aria-label="Close menu"
          >
            <Icon name="close" />
          </button>
        </div>
        <ul className="px-2">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                prefetch={link.href !== '/random'}
                className={`flex h-12 items-center gap-3 rounded px-3 text-base ${
                  pathname === link.href ? 'bg-raised text-accent' : 'text-fg hover:bg-raised'
                }`}
              >
                <Icon name={link.icon} size={20} />
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
