const TONES = {
  ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-soft text-warn',
  bad: 'bg-bad-soft text-bad',
  neutral: 'bg-sunken text-muted',
  brand: 'bg-brand-soft text-brand',
};

export default function Badge({ tone = 'neutral', icon: Icon, children }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium ${TONES[tone]}`}>
      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
      {children}
    </span>
  );
}

const STATUS = {
  submitted: { tone: 'ok', label: 'Submitted' },
  pending: { tone: 'warn', label: 'Pending' },
  overdue: { tone: 'bad', label: 'Overdue' },
};

export function StatusBadge({ status, icon }) {
  const s = STATUS[status];
  return (
    <Badge tone={s.tone} icon={icon}>
      {s.label}
    </Badge>
  );
}
