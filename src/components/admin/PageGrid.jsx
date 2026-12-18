'use client';

import { useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import Spinner from '@/components/ui/Spinner';
import { thumbUrl } from '@/lib/image';

const tileButton = 'flex h-8 w-8 items-center justify-center rounded text-fg hover:bg-raised disabled:opacity-30';

function PageTile({ item, index, total, dragOver, handlers, onMove, onReplace, onRemove, onRetry }) {
  const replaceRef = useRef(null);
  const image = item.preview || (item.url ? thumbUrl(item.url, 320) : null);

  return (
    <li
      draggable
      onDragStart={() => handlers.start(index)}
      onDragOver={(event) => {
        event.preventDefault();
        handlers.over(index);
      }}
      onDrop={(event) => {
        event.preventDefault();
        handlers.drop(index);
      }}
      onDragEnd={handlers.end}
      className={`overflow-hidden rounded-lg border bg-panel ${dragOver ? 'border-accent' : 'border-line'}`}
    >
      <div className="relative aspect-[2/3] bg-ink">
        {image ? (
          <img src={image} alt={`Page ${index + 1}`} className="h-full w-full object-contain" draggable={false} />
        ) : (
          <div className="flex h-full items-center justify-center p-2 text-center text-xs text-dim">{item.name}</div>
        )}
        <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-xs font-semibold tabular-nums">{index + 1}</span>

        {(item.status === 'uploading' || item.status === 'queued') && (
          <div className="absolute inset-x-0 bottom-0 bg-black/70 p-2">
            <div className="h-1.5 overflow-hidden rounded-full bg-line">
              <div className="h-full bg-accent transition-all" style={{ width: `${Math.round(item.progress * 100)}%` }} />
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-dim">
              <Spinner size={10} />
              {item.status === 'queued' ? 'Waiting' : `${Math.round(item.progress * 100)}%`}
            </p>
          </div>
        )}

        {item.status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/80 p-2 text-center">
            <Icon name="alert" className="text-danger" />
            <p className="line-clamp-3 text-[11px] text-fg">{item.error}</p>
            <button type="button" onClick={() => onRetry(item.id)} className="btn btn-ghost btn-sm h-7 px-2 text-xs">
              Retry
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between px-1 py-1">
        <div className="flex">
          <button type="button" onClick={() => onMove(index, index - 1)} disabled={index === 0} className={tileButton} aria-label="Move earlier">
            <Icon name="left" size={16} />
          </button>
          <button type="button" onClick={() => onMove(index, index + 1)} disabled={index === total - 1} className={tileButton} aria-label="Move later">
            <Icon name="right" size={16} />
          </button>
        </div>
        <div className="flex">
          <button type="button" onClick={() => replaceRef.current?.click()} className={tileButton} aria-label="Replace page">
            <Icon name="refresh" size={16} />
          </button>
          <button type="button" onClick={() => onRemove(item.id)} className={`${tileButton} hover:text-danger`} aria-label="Remove page">
            <Icon name="trash" size={16} />
          </button>
        </div>
        <input
          ref={replaceRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(event) => {
            const [file] = event.target.files;
            if (file) onReplace(item.id, file);
            event.target.value = '';
          }}
        />
      </div>
    </li>
  );
}

export default function PageGrid({ items, onMove, onReplace, onRemove, onRetry }) {
  const dragFrom = useRef(null);
  const [overIndex, setOverIndex] = useState(null);

  const handlers = {
    start: (index) => {
      dragFrom.current = index;
    },
    over: setOverIndex,
    drop: (index) => {
      if (dragFrom.current !== null) onMove(dragFrom.current, index);
      dragFrom.current = null;
      setOverIndex(null);
    },
    end: () => {
      dragFrom.current = null;
      setOverIndex(null);
    },
  };

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {items.map((item, index) => (
        <PageTile
          key={item.id}
          item={item}
          index={index}
          total={items.length}
          dragOver={overIndex === index && dragFrom.current !== index}
          handlers={handlers}
          onMove={onMove}
          onReplace={onReplace}
          onRemove={onRemove}
          onRetry={onRetry}
        />
      ))}
    </ul>
  );
}
