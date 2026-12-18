import PageHeader from '@/components/admin/PageHeader';
import SettingsForms from '@/components/admin/SettingsForms';
import { getSettings } from '@/lib/queries/settings';

export const metadata = { title: 'Website Settings' };

export default async function SettingsPage() {
  const settings = await getSettings();

  return (
    <>
      <PageHeader title="Website Settings" />
      <SettingsForms settings={settings} />
    </>
  );
}
