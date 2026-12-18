import { z } from 'zod';
import { route, readJson } from '@/lib/api';
import { findUsedAssetIds } from '@/lib/queries/admin';
import { deleteAssets, listAssets } from '@/lib/storage/cloudinary';
import { ApiError } from '@/lib/errors';
import { ASSET_ROOT } from '@/lib/constants';

const deleteInput = z.object({
  publicIds: z.array(z.string().startsWith(`${ASSET_ROOT}/`)).min(1).max(100),
});

export const GET = route(
  async ({ request }) => {
    const cursor = new URL(request.url).searchParams.get('cursor');
    const { assets, nextCursor } = await listAssets(cursor);
    const used = await findUsedAssetIds(assets.map((asset) => asset.publicId));
    return {
      assets: assets.map((asset) => ({ ...asset, used: used.has(asset.publicId) })),
      nextCursor,
    };
  },
  { admin: true },
);

export const DELETE = route(
  async ({ request }) => {
    const { publicIds } = deleteInput.parse(await readJson(request));
    const used = await findUsedAssetIds(publicIds);
    if (publicIds.some((publicId) => used.has(publicId))) {
      throw new ApiError(409, 'Some of these images are still used by a manga or chapter');
    }
    await deleteAssets(publicIds);
    return { deleted: publicIds.length };
  },
  { admin: true },
);
