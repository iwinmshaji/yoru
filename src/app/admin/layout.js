export const metadata = {
  title: { default: 'Admin', template: '%s · YORU Admin' },
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default function AdminRootLayout({ children }) {
  return children;
}
