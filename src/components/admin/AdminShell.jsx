'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon from '@/components/ui/Icon';
import Logo from '@/components/ui/Logo';
import { apiFetch } from '@/lib/client/api';
import { ADMIN_NAV } from './nav';
import { ToastProvider } from './Toast';

function Sidebar({ pathname, username, onLogout }) {
  const itemClass = 'flex h-11 w-full items-center gap-3 rounded px-3 text-[15px] transition-colors';

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-3 border-b border-line px-4">
        <Logo />
        <span className="rounded bg-raised px-1.5 py-0.5 text-[11px] font-semibold text-dim">Admin</span>
      </div>
      <nav aria-label="Admin" className="flex-1 space-y-0.5 overflow-y-auto p-2">
        {ADMIN_NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`${itemClass} ${item.match(pathname) ? 'bg-raised text-accent' : 'text-fg/80 hover:bg-raised hover:text-fg'}`}
          >
            <Icon name={item.icon} size={19} />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="space-y-0.5 border-t border-line p-2">
        <Link href="/" target="_blank" className={`${itemClass} text-fg/80 hover:bg-raised hover:text-fg`}>
          <Icon name="external" size={19} />
          View site
        </Link>
        <button type="button" onClick={onLogout} className={`${itemClass} text-fg/80 hover:bg-raised hover:text-danger`}>
          <Icon name="logout" size={19} />
          Logout
        </button>
        <p className="truncate px-3 pt-1 text-xs text-dim">Signed in as {username}</p>
      </div>
    </div>
  );
}

export default function AdminShell({ username, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  async function logout() {
    await apiFetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    router.replace('/admin/login');
    router.refresh();
  }

  return (
    <ToastProvider>
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-line bg-panel md:block">
        <Sidebar pathname={pathname} username={username} onLogout={logout} />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-base pt-safe pl-2 pr-4 md:hidden">
        <button type="button" onClick={() => setOpen(true)} className="flex h-11 w-11 items-center justify-center rounded hover:bg-raised" aria-label="Open admin menu">
          <Icon name="menu" />
        </button>
        <Logo />
      </header>

      <div className={`fixed inset-0 z-50 md:hidden ${open ? '' : 'pointer-events-none'}`}>
        <div className={`absolute inset-0 bg-black/60 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`} onClick={() => setOpen(false)} />
        <aside
          className={`absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-line bg-panel transition-transform duration-300 ease-out ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <Sidebar pathname={pathname} username={username} onLogout={logout} />
        </aside>
      </div>

      <main className="md:pl-60">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">{children}</div>
      </main>
    </ToastProvider>
  );
}
