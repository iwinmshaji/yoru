'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Logo from '@/components/ui/Logo';
import { apiFetch } from '@/lib/client/api';

export default function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState('username');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function next(event) {
    event.preventDefault();
    if (!username.trim()) return;
    setError('');
    setStep('password');
  }

  function back() {
    setPassword('');
    setError('');
    setStep('username');
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await apiFetch('/api/admin/login', { method: 'POST', body: { username, password } });
      router.replace('/admin');
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
      setBusy(false);
    }
  }

  const errorBox = error && (
    <p role="alert" className="rounded border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
      {error}
    </p>
  );

  if (step === 'username') {
    return (
      <form onSubmit={next} className="w-full max-w-sm space-y-5 rounded-lg border border-line bg-panel p-6">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-dim">Owner sign in</p>
        </div>
        <div>
          <label htmlFor="username" className="label">
            Username
          </label>
          <input
            id="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            autoFocus
            required
            className="field"
          />
        </div>
        <button type="submit" className="btn btn-primary w-full">
          Continue
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-lg border border-line bg-panel p-6">
      <div>
        <Logo />
        <p className="mt-2 text-sm text-dim">
          Signing in as <span className="text-fg">{username}</span>
        </p>
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          autoFocus
          required
          className="field"
        />
      </div>
      {errorBox}
      <button type="submit" disabled={busy} className="btn btn-primary w-full">
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
      <button type="button" onClick={back} className="w-full text-sm text-dim hover:text-fg">
        Use a different username
      </button>
    </form>
  );
}
