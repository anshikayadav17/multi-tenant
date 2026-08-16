import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutGrid, FolderKanban, Users, Settings, LogOut, Warehouse } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Badge from './Badge';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/team', label: 'Team', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AppShell({ children }) {
  const { user, tenant, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="flex h-screen w-full bg-bg text-ink">
      <aside className="flex w-60 shrink-0 flex-col border-r border-border-soft bg-surface">
        <div className="flex items-center gap-2 border-b border-border-soft px-5 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber/15 text-amber">
            <Warehouse size={18} />
          </div>
          <div>
            <p className="font-display text-sm font-bold leading-none text-ink">Silo</p>
            <p className="mt-0.5 text-[11px] leading-none text-ink-faint">Multi-tenant workspace</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-amber/10 text-amber-soft'
                    : 'text-ink-muted hover:bg-surface-2 hover:text-ink'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border-soft p-3">
          <div className="mb-2 flex items-center gap-2 rounded-lg px-2 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo/15 font-display text-sm font-semibold text-indigo-soft">
              {user?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{user?.name}</p>
              <p className="truncate text-xs text-ink-faint">{tenant?.name}</p>
            </div>
            <Badge value={user?.role} />
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition hover:bg-surface-2 hover:text-danger"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-8 py-8">{children}</div>
      </main>
    </div>
  );
}
