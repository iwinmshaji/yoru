'use client';

import { useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import Spinner from '@/components/ui/Spinner';
import { uploadImage, validateImageFile } from '@/lib/client/uploader';
import { thumbUrl } from '@/lib/image';
import { useToast } from './Toast';

export default function ImageUploadField({ label, hint, scope, value, onChange, removable = false, wide = false }) {
  const inputRef = useRef(null);
  const toast = useToast();
  const [progress, setProgress] = useState(null);

  async function handleFile(file) {
    const problem = validateImageFile(file);
    if (problem) return toast.error(problem);

    setProgress(0);
    try {
      const { url, publicId } = await uploadImage(file, { scope, onProgress: setProgress });
      onChange({ url, publicId });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setProgress(null);
    }
  }

  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-start gap-4">
        <div
          className={`relative shrink-0 overflow-hidden rounded-lg border border-line bg-panel ${
            wide ? 'aspect-[16/6] w-48 sm:w-72' : 'aspect-[2/3] w-28'
          }`}
        >
          {value ? (
            <img src={thumbUrl(value.url, 480)} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-dim">
              <Icon name="image" size={28} />
            </div>
          )}
          {progress !== null && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70 text-xs">
              <Spinner size={20} />
              {Math.round(progress * 100)}%
            </div>
          )}
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => inputRef.current?.click()} disabled={progress !== null} className="btn btn-ghost btn-sm">
              <Icon name="upload" size={16} />
              {value ? 'Replace' : 'Choose image'}
            </button>
            {removable && value && (
              <button type="button" onClick={() => onChange(null)} className="btn btn-danger btn-sm">
                Remove
              </button>
            )}
          </div>
          {hint && <p className="max-w-xs text-xs text-dim">{hint}</p>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => {
          const [file] = event.target.files;
          if (file) handleFile(file);
          event.target.value = '';
        }}
      />
    </div>
  );
}
