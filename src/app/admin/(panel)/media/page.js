import MediaLibrary from '@/components/admin/MediaLibrary';
import PageHeader from '@/components/admin/PageHeader';

export const metadata = { title: 'Media Library' };

export default function MediaPage() {
  return (
    <>
      <PageHeader title="Media Library" description="Everything stored in Cloudinary. Unused images can be removed to free space." />
      <MediaLibrary />
    </>
  );
}
