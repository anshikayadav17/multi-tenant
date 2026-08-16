import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import client from '../api/client';
import Modal from '../components/Modal';
import Badge from '../components/Badge';

const COLUMNS = [
  { key: 'todo', label: 'To do' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'done', label: 'Done' },
];

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', assigneeId: '' });
  const [submitting, setSubmitting] = useState(false);

  function load() {
    client
      .get(`/projects/${id}`)
      .then(({ data }) => {
        setProject(data.project);
        setTasks(data.tasks);
      })
      .catch((err) => setError(err.message));
    client.get('/users').then(({ data }) => setMembers(data.users));
  }

  useEffect(load, [id]);

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await client.post(`/tasks/project/${id}`, {
        ...form,
        assigneeId: form.assigneeId || null,
      });
      setForm({ title: '', description: '', priority: 'medium', assigneeId: '' });
      setShowCreate(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function moveTask(taskId, status) {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    await client.patch(`/tasks/${taskId}`, { status });
  }

  async function deleteTask(taskId) {
    await client.delete(`/tasks/${taskId}`);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  }

  function memberName(userId) {
    return members.find((m) => m.id === userId)?.name;
  }

  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!project) return null;

  return (
    <div className="animate-fade-in">
      <Link to="/projects" className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-faint hover:text-ink">
        <ArrowLeft size={14} />
        Back to projects
      </Link>

      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">{project.name}</h1>
          <p className="mt-1 max-w-xl text-sm text-ink-faint">{project.description || 'No description'}</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex shrink-0 items-center gap-2 rounded-lg bg-amber px-4 py-2 text-sm font-semibold text-[#14161b] transition hover:bg-amber-soft"
        >
          <Plus size={16} />
          Add task
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.key);
          return (
            <div key={col.key} className="rounded-xl border border-border-soft bg-surface/60 p-3">
              <div className="mb-3 flex items-center justify-between px-1">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{col.label}</h2>
                <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[11px] text-ink-faint">{colTasks.length}</span>
              </div>
              <div className="space-y-2">
                {colTasks.map((task) => (
                  <div key={task.id} className="group rounded-lg border border-border-soft bg-surface p-3">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <p className="text-sm text-ink">{task.title}</p>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="shrink-0 text-ink-faint opacity-0 transition hover:text-danger group-hover:opacity-100"
                        aria-label="Delete task"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <div className="mb-2 flex items-center gap-2">
                      <Badge value={task.priority} />
                      {task.assignee_id && (
                        <span className="text-[11px] text-ink-faint">{memberName(task.assignee_id)}</span>
                      )}
                    </div>
                    <select
                      value={task.status}
                      onChange={(e) => moveTask(task.id, e.target.value)}
                      className="w-full rounded-md border border-border bg-surface-2 px-2 py-1 text-xs text-ink-muted focus:border-amber focus:outline-none"
                    >
                      {COLUMNS.map((c) => (
                        <option key={c.key} value={c.key}>
                          Move to: {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
                {colTasks.length === 0 && (
                  <p className="py-6 text-center text-xs text-ink-faint">Nothing here</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showCreate && (
        <Modal title="Add task" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-muted">Title</label>
              <input
                required
                autoFocus
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
                placeholder="Design new homepage"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-muted">Description</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-muted">Priority</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-ink-muted">Assignee</label>
                <select
                  value={form.assigneeId}
                  onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
                  className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm text-ink focus:border-amber focus:outline-none"
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-amber px-4 py-2.5 text-sm font-semibold text-[#14161b] transition hover:bg-amber-soft disabled:opacity-60"
            >
              {submitting ? 'Adding…' : 'Add task'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
