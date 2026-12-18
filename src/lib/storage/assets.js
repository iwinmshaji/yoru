import { ASSET_ROOT } from '../constants.js';

export function isOwnedAsset({ url, publicId }) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  return (
    Boolean(cloudName) &&
    url.startsWith(`https://res.cloudinary.com/${cloudName}/image/upload/`) &&
    publicId.startsWith(`${ASSET_ROOT}/`) &&
    !publicId.includes('..')
  );
}
