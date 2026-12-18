'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Icon from '@/components/ui/Icon';

const ToastContext = createContext(null);
const VISIBLE_MS = 5000;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((tone, message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((current) => [...current, { id, tone, message }]);
    setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), VISIBLE_MS);
  }, []);

  const api = useMemo(
    () => ({ success: (message) => push('success', message), error: (message) => push('error', message) }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex max-w-md items-start gap-2.5 rounded-lg border px-4 py-3 text-sm shadow-xl ${
              toast.tone === 'error' ? 'border-danger/50 bg-panel text-fg' : 'border-ok/50 bg-panel text-fg'
            }`}
          >
            <Icon name={toast.tone === 'error' ? 'alert' : 'check'} size={18} className={toast.tone === 'error' ? 'text-danger' : 'text-ok'} />
            <span className="whitespace-pre-line">{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
