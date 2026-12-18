'use client';

import { useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';

export default function DropZone({ onFiles, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    if (!disabled && event.dataTransfer.files.length) onFiles([...event.dataTransfer.files]);
  }

  function handleChange(event) {
    if (event.target.files.length) onFiles([...event.target.files]);
    event.target.value = '';
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center gap-3 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors ${
        dragging ? 'border-accent bg-accent/5' : 'border-line'
      }`}
    >
      <Icon name="upload" size={28} className="text-dim" />
      <div>
        <p className="font-semibold">Drop page images or a ZIP archive here</p>
        <p className="mt-1 text-sm text-dim">JPG, PNG or WebP, up to 10 MB each. ZIP files are extracted and sorted automatically.</p>
      </div>
      <button type="button" onClick={() => inputRef.current?.click()} disabled={disabled} className="btn btn-ghost btn-sm">
        Choose files
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.webp,.zip,image/jpeg,image/png,image/webp,application/zip"
        onChange={handleChange}
        className="hidden"
      />
    </div>
  );
}
