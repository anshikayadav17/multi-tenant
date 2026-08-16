import { useEffect, useState } from 'react';
import { UserPlus, Trash2, Copy, Check } from 'lucide-react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Badge from '../components/Badge';

export default function Team() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [showInvite, setShowInvite] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: 'member' });
  const [submitting, setSubmitting] = useState(false);
  const [newCredential, setNewCredential] = useState(null);
  const [copied, setCopied] = useState(false);

  const canManage = currentUser?.role === 'owner' || currentUser?.role === 'admin';

  function load() {
    client
      .get('/users')
      .then(({ data }) => setUsers(data.users))
      .catch((err) => setError(err.message));
  }

  useEffect(load, []);

  async function handleInvite(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const { data } = await client.post('/users/invite', form);
      setNewCredential({ email: data.user.email, password: data.tempPassword });
      setForm({ name: '', email: '', role: 'member' });
      setShowInvite(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function changeRole(id, role) {
    await client.patch(`/users/${id}/role`, { role });
    load();
  }

  async function removeUser(id) {
    if (!confirm('Remove this teammate from the workspace?')) return;
    await client.delete(`/users/${id}`);
    load();
  }

  function copyCreds() {
    navigator.clipboard.writeText(`${newCredential.email} / ${newCredential.password}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Team</h1>
          <p className="text-sm text-ink-faint">Everyone with access to this workspace</p>
        </div>
        {canManage && (
          <button
            onClick={() => setShowInvite(true)}
            className="flex items-center gap-2 rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-[#14161b] transition hover:bg-amber-soft"
          >
            <UserPlus size={16} />
            Add teammate
          </button>
        )}
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      <div className="overflow-hidden rounded-xl border border-border-soft bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-soft text-left text-xs uppercase tracking-wide text-ink-faint">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Role</th>
              {canManage && <th className="px-5 py-3 font-medium text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border-soft last:border-0">
                <td className="px-5 py-3 text-ink">{u.name}</td>
                <td className="px-5 py-3 text-ink-muted">{u.email}</td>
                <td className="px-5 py-3">
                  {currentUser?.role === 'owner' && u.id !== currentUser.id ? (
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u.id, e.target.value)}
                      className="rounded-md border border-border bg-surface-2 px-2 py-1 text-xs text-ink-muted focus:border-amber focus:outline-none"
                    >
                      <option value="owner">Owner</option>
                      <option value="admin">Admin</option>
                      <option value="member">Member</option>
                    </select>
                  ) : (
                    <Badge value={u.role} />
                  )}
                </td>
                {canManage && (
                  <td className="px-5 py-3 text-right">
                    {u.id !== currentUser.id && (
                      <button
                        onClick={() => removeUser(u.id)}
                        className="text-ink-faint transition hover:text-danger"
                        aria-label="Remove teammate"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showInvite && (
        <Modal title="Add teammate" onClose={() => setShowInvite(false)}>
          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-muted">Full name</label>
              <input
                required
                autoFocus
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
                placeholder="Grace Hopper"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-muted">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
                placeholder="grace@company.com"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-muted">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none"
              >
                <option value="member">Member</option>
                {currentUser?.role === 'owner' && <option value="admin">Admin</option>}
              </select>
            </div>
            <p className="text-xs text-ink-faint">
              A temporary password will be generated - there's no email service wired up in this starter, so you'll share it with them directly.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-amber px-4 py-2.5 text-sm font-semibold text-[#14161b] transition hover:bg-amber-soft disabled:opacity-60"
            >
              {submitting ? 'Adding…' : 'Add teammate'}
            </button>
          </form>
        </Modal>
      )}

      {newCredential && (
        <Modal title="Teammate added" onClose={() => setNewCredential(null)}>
          <p className="mb-4 text-sm text-ink-muted">
            Share these sign-in details with <span className="text-ink">{newCredential.email}</span>. This password won't be shown again.
          </p>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-2 px-3 py-2.5">
            <div className="font-mono-tag text-sm text-ink">
              <div>{newCredential.email}</div>
              <div className="text-amber-soft">{newCredential.password}</div>
            </div>
            <button
              onClick={copyCreds}
              className="flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs text-ink-muted transition hover:bg-surface-3"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
