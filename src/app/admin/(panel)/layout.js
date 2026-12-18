import { redirect } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import { getAdminSession } from '@/lib/auth/session';

export default async function PanelLayout({ children }) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  return <AdminShell username={session.username}>{children}</AdminShell>;
}
