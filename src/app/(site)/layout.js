import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { getSettings } from '@/lib/queries/settings';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const settings = await getSettings();
  return {
    title: { default: `${settings.siteName} — Read manga`, template: `%s · ${settings.siteName}` },
    description: settings.heroDescription,
  };
}

export default async function SiteLayout({ children }) {
  const settings = await getSettings();
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer settings={settings} />
    </>
  );
}
