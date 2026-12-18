import { apiFetch } from './api';
import { ALLOWED_IMAGE_EXTENSIONS, MAX_IMAGE_BYTES, MAX_ZIP_BYTES } from '../constants';
import { naturalCompare } from '../text';

const MIME_TYPES = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export function extensionOf(name) {
  return name.includes('.') ? name.split('.').pop().toLowerCase() : '';
}

function baseName(path) {
  return path.split('/').pop();
}

export function validateImageFile(file) {
  if (!ALLOWED_IMAGE_EXTENSIONS.includes(extensionOf(file.name))) {
    return `${file.name}: only JPG, PNG and WebP images are supported`;
  }
  if (file.size === 0) return `${file.name}: the file is empty`;
  if (file.size > MAX_IMAGE_BYTES) return `${file.name}: larger than ${MAX_IMAGE_BYTES / 1024 / 1024} MB`;
  return null;
}

export async function readImagesFromZip(zipFile) {
  const { default: JSZip } = await import('jszip');
  const archive = await JSZip.loadAsync(zipFile);

  return Object.values(archive.files)
    .filter((entry) => {
      const name = baseName(entry.name);
      return (
        !entry.dir &&
        !entry.name.includes('__MACOSX') &&
        !name.startsWith('.') &&
        ALLOWED_IMAGE_EXTENSIONS.includes(extensionOf(name))
      );
    })
    .sort((a, b) => naturalCompare(a.name, b.name))
    .map((entry) => {
      const name = baseName(entry.name);
      return {
        name,
        load: async () => new File([await entry.async('blob')], name, { type: MIME_TYPES[extensionOf(name)] }),
      };
    });
}

export async function collectUploadSources(fileList) {
  const groups = [];
  const rejected = [];

  for (const file of fileList) {
    if (extensionOf(file.name) === 'zip') {
      if (file.size > MAX_ZIP_BYTES) {
        rejected.push(`${file.name}: ZIP is larger than ${MAX_ZIP_BYTES / 1024 / 1024} MB`);
        continue;
      }
      try {
        const entries = await readImagesFromZip(file);
        if (entries.length === 0) rejected.push(`${file.name}: no JPG, PNG or WebP images inside`);
        else groups.push({ key: file.name, items: entries });
      } catch {
        rejected.push(`${file.name}: could not read this ZIP archive`);
      }
      continue;
    }

    const problem = validateImageFile(file);
    if (problem) rejected.push(problem);
    else groups.push({ key: file.name, items: [{ name: file.name, load: async () => file, file }] });
  }

  groups.sort((a, b) => naturalCompare(a.key, b.key));
  return { sources: groups.flatMap((group) => group.items), rejected };
}

export async function uploadImage(file, { scope, mangaId, onProgress }) {
  const signed = await apiFetch('/api/admin/upload/sign', { method: 'POST', body: { scope, mangaId } });

  const form = new FormData();
  form.append('file', file);
  form.append('api_key', signed.apiKey);
  form.append('signature', signed.signature);
  Object.entries(signed.params).forEach(([key, value]) => form.append(key, String(value)));

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    };
    request.onload = () => {
      let body = {};
      try {
        body = JSON.parse(request.responseText);
      } catch {
        body = {};
      }
      if (request.status >= 200 && request.status < 300) {
        resolve({ url: body.secure_url, publicId: body.public_id, width: body.width, height: body.height });
      } else {
        reject(new Error(body.error?.message || `Upload failed (${request.status})`));
      }
    };
    request.onerror = () => reject(new Error('Network error during upload'));
    request.send(form);
  });
}
