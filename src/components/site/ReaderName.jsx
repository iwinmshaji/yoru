'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { useReaderName } from '@/lib/client/reader-data';

export default function ReaderName() {
  const [name, setName] = useReaderName();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function close(event) {
      if (!ref.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  function toggle() {
    setDraft(name);
    setOpen((value) => !value);
  }

  function save(event) {
    event.preventDefault();
    setName(draft.trim().slice(0, 30));
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        className="flex h-11 items-center gap-2 rounded px-2.5 text-sm text-dim hover:bg-raised hover:text-fg"
        aria-label="Reader name"
      >
        <Icon name="user" size={20} />
        {name && <span className="hidden max-w-24 truncate lg:block">{name}</span>}
      </button>
      {open && (
        <form onSubmit={save} className="absolute right-0 top-full z-50 mt-2 w-64 rounded-lg border border-line bg-panel p-4">
          <label htmlFor="reader-name" className="label">
            Your name
          </label>
          <input
            id="reader-name"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Optional"
            maxLength={30}
            className="field"
          />
          <p className="mt-2 text-xs text-dim">Saved only on this device. No account needed.</p>
          <button type="submit" className="btn btn-primary btn-sm mt-3 w-full">
            Save
          </button>
        </form>
      )}
    </div>
  );
}
