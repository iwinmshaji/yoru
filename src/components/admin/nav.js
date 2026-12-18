export const ADMIN_NAV = [
  { href: '/admin', label: 'Dashboard', icon: 'grid', match: (path) => path === '/admin' },
  { href: '/admin/manga/new', label: 'Add Manga', icon: 'plus', match: (path) => path === '/admin/manga/new' },
  {
    href: '/admin/manga',
    label: 'Manage Manga',
    icon: 'book',
    match: (path) => path.startsWith('/admin/manga') && path !== '/admin/manga/new' && !path.endsWith('/chapters/new'),
  },
  {
    href: '/admin/upload',
    label: 'Upload Chapters',
    icon: 'upload',
    match: (path) => path === '/admin/upload' || path.endsWith('/chapters/new'),
  },
  {
    href: '/admin/chapters',
    label: 'Manage Chapters',
    icon: 'layers',
    match: (path) => path.startsWith('/admin/chapters'),
  },
  { href: '/admin/media', label: 'Media Library', icon: 'image', match: (path) => path === '/admin/media' },
  { href: '/admin/settings', label: 'Website Settings', icon: 'sliders', match: (path) => path === '/admin/settings' },
];
