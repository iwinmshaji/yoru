'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/client/api';
import { useToast } from './Toast';

function SiteForm({ initial }) {
  const toast = useToast();
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const bind = (field) => ({
    value: form[field],
    onChange: (event) => setForm((current) => ({ ...current, [field]: event.target.value })),
  });

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/admin/settings', { method: 'PUT', body: form });
      toast.success('Settings saved');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border border-line bg-panel p-5">
      <h2 className="font-display text-2xl font-semibold">Site content</h2>
      <div>
        <label htmlFor="siteName" className="label">
          Site name
        </label>
        <input id="siteName" required maxLength={60} className="field" {...bind('siteName')} />
      </div>
      <div>
        <label htmlFor="heroTitle" className="label">
          Homepage heading
        </label>
        <input id="heroTitle" required maxLength={120} className="field" {...bind('heroTitle')} />
      </div>
      <div>
        <label htmlFor="heroDescription" className="label">
          Homepage description
        </label>
        <textarea id="heroDescription" required rows={3} maxLength={400} className="field" {...bind('heroDescription')} />
      </div>
      <div>
        <label htmlFor="footerText" className="label">
          Footer text
        </label>
        <textarea id="footerText" rows={2} maxLength={300} className="field" {...bind('footerText')} />
      </div>
      <button type="submit" disabled={saving} className="btn btn-primary">
        {saving ? 'Saving…' : 'Save settings'}
      </button>
    </form>
  );
}

function PasswordForm() {
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const bind = (field) => ({
    value: form[field],
    onChange: (event) => setForm((current) => ({ ...current, [field]: event.target.value })),
  });

  async function submit(event) {
    event.preventDefault();
    if (form.newPassword !== form.confirm) return toast.error('The new passwords do not match');

    setSaving(true);
    try {
      await apiFetch('/api/admin/password', {
        method: 'POST',
        body: { currentPassword: form.currentPassword, newPassword: form.newPassword },
      });
      toast.success('Password changed');
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border border-line bg-panel p-5">
      <h2 className="font-display text-2xl font-semibold">Change password</h2>
      <div>
        <label htmlFor="currentPassword" className="label">
          Current password
        </label>
        <input id="currentPassword" type="password" autoComplete="current-password" required className="field" {...bind('currentPassword')} />
      </div>
      <div>
        <label htmlFor="newPassword" className="label">
          New password <span className="font-normal text-dim">(12+ characters)</span>
        </label>
        <input id="newPassword" type="password" autoComplete="new-password" required minLength={12} className="field" {...bind('newPassword')} />
      </div>
      <div>
        <label htmlFor="confirm" className="label">
          Confirm new password
        </label>
        <input id="confirm" type="password" autoComplete="new-password" required minLength={12} className="field" {...bind('confirm')} />
      </div>
      <button type="submit" disabled={saving} className="btn btn-primary">
        {saving ? 'Saving…' : 'Change password'}
      </button>
    </form>
  );
}

export default function SettingsForms({ settings }) {
  return (
    <div className="max-w-2xl space-y-6">
      <SiteForm initial={settings} />
      <PasswordForm />
    </div>
  );
}
