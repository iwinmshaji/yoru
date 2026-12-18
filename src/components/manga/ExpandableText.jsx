'use client';

import { useState } from 'react';

export default function ExpandableText({ text, limit = 280 }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > limit;
  const shown = expanded || !isLong ? text : `${text.slice(0, limit).trimEnd()}…`;

  return (
    <div>
      <p className="whitespace-pre-line leading-relaxed text-fg/90">{shown}</p>
      {isLong && (
        <button type="button" onClick={() => setExpanded((value) => !value)} className="mt-1 text-sm font-semibold text-accent">
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  );
}
