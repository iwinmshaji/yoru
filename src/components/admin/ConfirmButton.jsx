'use client';

import { useEffect, useState } from 'react';
import Icon from '@/components/ui/Icon';

export default function ConfirmButton({ onConfirm, label = 'Delete', confirmLabel = 'Confirm', icon = 'trash', disabled = false, iconOnly = false }) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!armed) return undefined;
    const timer = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [armed]);

  async function run() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      setArmed(false);
    }
  }

  if (armed) {
    return (
      <button type="button" onClick={run} disabled={busy} className="btn btn-sm border border-danger bg-danger text-ink hover:bg-danger/90">
        {busy ? 'Working…' : confirmLabel}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setArmed(true)}
      disabled={disabled}
      className="btn btn-danger btn-sm"
      aria-label={iconOnly ? label : undefined}
    >
      <Icon name={icon} size={16} />
      {!iconOnly && label}
    </button>
  );
}
