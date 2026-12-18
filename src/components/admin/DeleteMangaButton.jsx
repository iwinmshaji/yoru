'use client';

import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/client/api';
import ConfirmButton from './ConfirmButton';
import { useToast } from './Toast';

export default function DeleteMangaButton({ id, redirectTo }) {
  const router = useRouter();
  const toast = useToast();

  async function remove() {
    try {
      await apiFetch(`/api/admin/manga/${id}`, { method: 'DELETE' });
      toast.success('Manga and all of its chapters were deleted');
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return <ConfirmButton label="Delete" confirmLabel="Delete manga and chapters" onConfirm={remove} />;
}
