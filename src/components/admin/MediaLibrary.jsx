'use client';

import { useCallback, useEffect, useState } from 'react';
import EmptyState from '@/components/ui/EmptyState';
import Spinner from '@/components/ui/Spinner';
import { apiFetch } from '@/lib/client/api';
import { thumbUrl } from '@/lib/image';
import { formatBytes } from '@/lib/text';
import ConfirmButton from './ConfirmButton';
import { useToast } from './Toast';

export default function MediaLibrary() {
  const toast = useToast();
  const [assets, setAssets] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [unusedOnly, setUnusedOnly] = useState(false);
  const [selected, setSelected] = useState(new Set());

  const load = useCallback(async (nextCursor) => {
    setLoading(true);
    setFailed(false);
    try {
      const data = await apiFetch(`/api/admin/media${nextCursor ? `?cursor=${encodeURIComponent(nextCursor)}` : ''}`);
      setAssets((current) => (nextCursor ? [...current, ...data.assets] : data.assets));
      setCursor(data.nextCursor);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(null);
  }, [load]);

  const shown = unusedOnly ? assets.filter((asset) => !asset.used) : assets;
  const unusedCount = assets.filter((asset) => !asset.used).length;

  function toggle(publicId) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(publicId)) next.delete(publicId);
      else next.add(publicId);
      return next;
    });
  }

  async function deleteSelected() {
    const publicIds = [...selected];
    try {
      await apiFetch('/api/admin/media', { method: 'DELETE', body: { publicIds } });
      setAssets((current) => current.filter((asset) => !selected.has(asset.publicId)));
      setSelected(new Set());
      toast.success(`${publicIds.length} image${publicIds.length === 1 ? '' : 's'} deleted`);
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setUnusedOnly((value) => !value)} aria-pressed={unusedOnly} className={`chip ${unusedOnly ? 'chip-active' : ''}`}>
          Unused only ({unusedCount})
        </button>
        <p className="text-sm text-dim">{assets.length} loaded</p>
        {selected.size > 0 && (
          <div className="ml-auto">
            <ConfirmButton label={`Delete ${selected.size} selected`} confirmLabel="Yes, delete permanently" onConfirm={deleteSelected} />
          </div>
        )}
      </div>

      {failed && (
        <p className="mb-4 rounded border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          Could not load media. Check the Cloudinary environment variables and try again.
        </p>
      )}

      {!loading && shown.length === 0 && !failed && (
        <EmptyState icon="image" title={unusedOnly ? 'No unused images' : 'No uploads yet'}>
          Covers, banners and chapter pages show up here after you upload them.
        </EmptyState>
      )}

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {shown.map((asset) => (
          <li key={asset.publicId} className="overflow-hidden rounded-lg border border-line bg-panel">
            <div className="relative aspect-square bg-ink">
              <img src={thumbUrl(asset.url, 320)} alt="" loading="lazy" className="h-full w-full object-contain" />
              {!asset.used && (
                <label className="absolute left-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded bg-black/70">
                  <input
                    type="checkbox"
                    checked={selected.has(asset.publicId)}
                    onChange={() => toggle(asset.publicId)}
                    aria-label="Select image for deletion"
                    className="h-4 w-4 accent-accent"
                  />
                </label>
              )}
            </div>
            <div className="flex items-center justify-between px-2.5 py-2 text-xs">
              <span className="text-dim">
                {asset.width}×{asset.height} · {formatBytes(asset.bytes)}
              </span>
              <span className={asset.used ? 'text-ok' : 'text-accent'}>{asset.used ? 'In use' : 'Unused'}</span>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex justify-center">
        {loading ? (
          <Spinner size={28} />
        ) : (
          cursor && (
            <button type="button" onClick={() => load(cursor)} className="btn btn-ghost">
              Load more
            </button>
          )
        )}
      </div>
    </div>
  );
}
