const VARIANTS = {
  todo: 'bg-surface-3 text-ink-muted border-border',
  in_progress: 'bg-indigo/15 text-indigo-soft border-indigo/30',
  done: 'bg-success/15 text-success border-success/30',
  low: 'bg-surface-3 text-ink-muted border-border',
  medium: 'bg-amber/15 text-amber-soft border-amber/30',
  high: 'bg-danger/15 text-danger border-danger/30',
  owner: 'bg-amber/15 text-amber-soft border-amber/30',
  admin: 'bg-indigo/15 text-indigo-soft border-indigo/30',
  member: 'bg-surface-3 text-ink-muted border-border',
};

const LABELS = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  owner: 'Owner',
  admin: 'Admin',
  member: 'Member',
};

export default function Badge({ value, className = '' }) {
  const variant = VARIANTS[value] || VARIANTS.todo;
  const label = LABELS[value] || value;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${variant} ${className}`}
    >
      {label}
    </span>
  );
}
