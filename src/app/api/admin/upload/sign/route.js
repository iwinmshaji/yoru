import { route, readJson } from '@/lib/api';
import { ApiError } from '@/lib/errors';
import { createUploadSignature, folderFor } from '@/lib/storage/cloudinary';
import { signInput } from '@/lib/validators';

export const POST = route(
  async ({ request }) => {
    const { scope, mangaId } = signInput.parse(await readJson(request));
    if (scope === 'pages' && !mangaId) throw new ApiError(400, 'mangaId is required for chapter pages');
    return createUploadSignature(folderFor({ scope, mangaId }));
  },
  { admin: true, limit: { name: 'sign', limit: 600, windowMs: 10 * 60 * 1000 } },
);
