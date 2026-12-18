import { v2 as cloudinary } from 'cloudinary';
import { ALLOWED_IMAGE_EXTENSIONS, ASSET_ROOT } from '../constants.js';
import { logger } from '../logger.js';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const DELETE_BATCH_SIZE = 100;

export function folderFor({ scope, mangaId }) {
  if (scope === 'pages') return `${ASSET_ROOT}/chapters/${mangaId}`;
  return `${ASSET_ROOT}/${scope === 'banner' ? 'banners' : 'covers'}`;
}

export function createUploadSignature(folder) {
  const params = {
    allowed_formats: ALLOWED_IMAGE_EXTENSIONS.join(','),
    folder,
    timestamp: Math.round(Date.now() / 1000),
    unique_filename: true,
    use_filename: true,
  };
  return {
    params,
    signature: cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET),
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  };
}

export async function deleteAssets(publicIds) {
  const ids = [...new Set(publicIds.filter(Boolean))];
  for (let start = 0; start < ids.length; start += DELETE_BATCH_SIZE) {
    const batch = ids.slice(start, start + DELETE_BATCH_SIZE);
    try {
      await cloudinary.api.delete_resources(batch, { type: 'upload', invalidate: true });
    } catch (error) {
      logger.error('cloudinary delete failed', error, { count: batch.length });
    }
  }
}

export async function listAssets(cursor) {
  const result = await cloudinary.api.resources({
    type: 'upload',
    prefix: `${ASSET_ROOT}/`,
    max_results: 40,
    next_cursor: cursor || undefined,
  });
  return {
    assets: result.resources.map((asset) => ({
      publicId: asset.public_id,
      url: asset.secure_url,
      bytes: asset.bytes,
      width: asset.width,
      height: asset.height,
      createdAt: asset.created_at,
    })),
    nextCursor: result.next_cursor || null,
  };
}
