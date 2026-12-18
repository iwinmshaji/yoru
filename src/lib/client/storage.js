'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

const listeners = new Set();

function subscribe(callback) {
  listeners.add(callback);
  window.addEventListener('storage', callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', callback);
  };
}

function readRaw(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parse(raw, fallback) {
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function readStored(key, fallback) {
  return parse(readRaw(key), fallback);
}

export function writeStored(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
  listeners.forEach((listener) => listener());
}

export function useStored(key, fallback) {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  );
  const value = useMemo(() => parse(raw, fallback), [raw, fallback]);
  const update = useCallback(
    (next) => {
      const current = readStored(key, fallback);
      writeStored(key, typeof next === 'function' ? next(current) : next);
    },
    [key, fallback],
  );
  return [value, update];
}
