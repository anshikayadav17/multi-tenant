import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderKanban, Trash2 } from 'lucide-react';
import client from '../api/client';
import Modal from '../components/Modal';

export default function Projects() {
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  function load() {
    client
      .get('/projects')
      .then(({ data }) => setProjects(data.projects))
      .catch((err) => setError(err.message));
  }

  useEffect(load, []);

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await client.post('/projects', form);
      setForm({ name: '', description: '' });
      setShowCreate(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this project and all of its tasks?')) return;
    await client.delete(`/projects/${id}`);
    load();
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Projects</h1>
          <p className="text-sm text-ink-faint">Everything your team is working on</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-[#14161b] transition hover:bg-amber-soft"
        >
          <Plus size={16} />
          New project
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      {projects && projects.length === 0 && (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <FolderKanban className="mx-auto mb-3 text-ink-faint" size={28} />
          <p className="text-sm text-ink-muted">No projects yet</p>
          <p className="mt-1 text-xs text-ink-faint">Create your first project to start tracking tasks</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects?.map((p) => {
          const pct = p.task_count > 0 ? Math.round((p.done_count / p.task_count) * 100) : 0;
          return (
            <div
              key={p.id}
              className="group relative rounded-xl border border-border-soft bg-surface p-5 transition hover:border-amber/40"
            >
              <button
                onClick={() => handleDelete(p.id)}
                className="absolute right-4 top-4 text-ink-faint opacity-0 transition hover:text-danger group-hover:opacity-100"
                aria-label="Delete project"
              >
                <Trash2 size={15} />
              </button>
              <Link to={`/projects/${p.id}`} className="block">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-amber/15 text-amber">
                  <FolderKanban size={17} />
                </div>
                <h3 className="font-display text-sm font-semibold text-ink">{p.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-ink-faint">{p.description || 'No description'}</p>

                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-[11px] text-ink-faint">
                    <span>{p.done_count} / {p.task_count} tasks</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
                    <div className="h-full rounded-full bg-amber" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      {showCreate && (
        <Modal title="New project" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-muted">Project name</label>
              <input
                required
                autoFocus
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
                placeholder="Website relaunch"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-muted">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
                placeholder="What is this project about?"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-amber px-4 py-2.5 text-sm font-semibold text-[#14161b] transition hover:bg-amber-soft disabled:opacity-60"
            >
              {submitting ? 'Creating…' : 'Create project'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
