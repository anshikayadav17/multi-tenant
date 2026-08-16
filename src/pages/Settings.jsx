import { useState } from 'react';
import { Check } from 'lucide-react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/Badge';

export default function Settings() {
  const { tenant, user, updateTenant } = useAuth();
  const [name, setName] = useState(tenant?.name || '');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const isOwner = user?.role === 'owner';

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const { data } = await client.patch('/tenant', { name });
      updateTenant(data.tenant);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-lg animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-ink">Settings</h1>
      <p className="mb-6 text-sm text-ink-faint">Manage your workspace details</p>

      <div className="rounded-xl border border-border-soft bg-surface p-5">
        <h2 className="mb-4 font-display text-sm font-semibold text-ink">Workspace</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">Workspace slug</label>
            <div className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-ink-faint font-mono-tag">
              {tenant?.slug}
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">Company name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!isOwner}
              className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber disabled:opacity-60"
            />
            {!isOwner && <p className="mt-1 text-xs text-ink-faint">Only the workspace owner can rename it.</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-muted">Plan</label>
            <Badge value={tenant?.plan} className="capitalize" />
          </div>

          {error && (
            <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>
          )}

          {isOwner && (
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-amber px-4 py-2.5 text-sm font-semibold text-[#14161b] transition hover:bg-amber-soft disabled:opacity-60"
            >
              {saved && <Check size={16} />}
              {saving ? 'Saving…' : saved ? 'Saved' : 'Save changes'}
            </button>
          )}
        </form>
      </div>

      <div className="mt-5 rounded-xl border border-border-soft bg-surface p-5">
        <h2 className="mb-2 font-display text-sm font-semibold text-ink">Your account</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-ink-faint">Name</span>
            <span className="text-ink">{user?.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-faint">Email</span>
            <span className="text-ink">{user?.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-faint">Role</span>
            <Badge value={user?.role} />
          </div>
        </div>
      </div>
    </div>
  );
}
