import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, ListChecks, Users, TrendingUp } from 'lucide-react';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import SiloGauge from '../components/SiloGauge';
import Badge from '../components/Badge';

const ACCENT_CLASSES = {
  amber: 'bg-amber/15 text-amber',
  indigo: 'bg-indigo/15 text-indigo',
};

function StatCard({ icon: Icon, label, value, accent = 'amber' }) {
  return (
    <div className="rounded-xl border border-border-soft bg-surface p-5">
      <div className="flex items-center justify-between">
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${ACCENT_CLASSES[accent]}`}>
          <Icon size={18} />
        </div>
      </div>
      <p className="mt-4 font-display text-2xl font-bold text-ink">{value}</p>
      <p className="text-xs text-ink-faint">{label}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user, tenant } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    client
      .get('/tenant/stats')
      .then(({ data }) => setStats(data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">{tenant?.name}</p>
          <h1 className="font-display text-2xl font-bold text-ink">Good to see you, {user?.name?.split(' ')[0]}</h1>
        </div>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      {stats && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={FolderKanban} label="Active projects" value={stats.projectCount} accent="amber" />
            <StatCard icon={ListChecks} label="Total tasks" value={stats.taskCount} accent="indigo" />
            <StatCard icon={Users} label="Team members" value={stats.memberCount} accent="amber" />
            <StatCard icon={TrendingUp} label="Completion rate" value={`${stats.completionRate}%`} accent="indigo" />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-border-soft bg-surface p-5 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-ink">Recently updated tasks</h2>
                <Link to="/projects" className="text-xs font-medium text-amber-soft hover:underline">
                  View all projects
                </Link>
              </div>
              {stats.recentTasks.length === 0 ? (
                <p className="py-8 text-center text-sm text-ink-faint">No tasks yet. Create a project to get started.</p>
              ) : (
                <ul className="divide-y divide-border-soft">
                  {stats.recentTasks.map((task) => (
                    <li key={task.id} className="flex items-center justify-between gap-3 py-3">
                      <span className="truncate text-sm text-ink">{task.title}</span>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge value={task.priority} />
                        <Badge value={task.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-border-soft bg-surface p-5">
              <h2 className="mb-4 font-display text-sm font-semibold text-ink">Workspace capacity</h2>
              <div className="flex items-end gap-4">
                <SiloGauge percent={stats.completionRate} height={120} segments={12} />
                <div>
                  <p className="font-display text-3xl font-bold text-amber-soft">{stats.completionRate}%</p>
                  <p className="text-xs text-ink-faint">
                    {stats.doneCount} of {stats.taskCount} tasks complete
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
