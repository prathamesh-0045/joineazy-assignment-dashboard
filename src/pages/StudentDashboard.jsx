import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ClipboardList, Clock, FileText, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ui/Toast';
import StatStrip from '../components/ui/StatStrip';
import ProgressBar from '../components/ui/ProgressBar';
import Button from '../components/ui/Button';
import { EmptyState } from '../components/ui/States';
import AssignmentRow from '../components/student/AssignmentRow';
import ConfirmSubmitModal from '../components/student/ConfirmSubmitModal';
import { Notifications, ActivityTimeline } from '../components/ui/InsightsPanel';
import { findSubmission, getStatus, isAssignedTo, percent } from '../utils/assignments';
import { greeting } from '../utils/dates';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'submitted', label: 'Submitted' },
];

export default function StudentDashboard() {
  const { user, data, today, users, submitAssignment } = useApp();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('asc');
  const [confirming, setConfirming] = useState(null);

  const mine = useMemo(
    () =>
      data.assignments
        .filter((a) => isAssignedTo(a, user.id))
        .map((a) => ({
          assignment: a,
          status: getStatus(a, data.submissions, user.id, today),
          submittedAt: findSubmission(data.submissions, a.id, user.id)?.submittedAt,
        })),
    [data, user.id, today],
  );

  const counts = useMemo(() => {
    const c = { all: mine.length, pending: 0, overdue: 0, submitted: 0 };
    mine.forEach((m) => (c[m.status] += 1));
    return c;
  }, [mine]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mine
      .filter((m) => filter === 'all' || m.status === filter)
      .filter(
        (m) =>
          !q ||
          m.assignment.title.toLowerCase().includes(q) ||
          m.assignment.description.toLowerCase().includes(q),
      )
      .sort((a, b) =>
        sort === 'asc'
          ? a.assignment.dueDate.localeCompare(b.assignment.dueDate)
          : b.assignment.dueDate.localeCompare(a.assignment.dueDate),
      );
  }, [mine, query, filter, sort]);

  const ownerName = (id) => users.find((u) => u.id === id)?.name ?? 'Unknown';
  const pct = percent(counts.submitted, counts.all);
  const needAttention = counts.pending + counts.overdue;
  const notices = mine.filter(m => m.status !== 'submitted' && m.assignment.dueDate >= today && m.assignment.dueDate <= new Date(Date.now()+3*86400000).toISOString().slice(0,10)).map(m => ({ title: m.assignment.title, detail: `Due ${m.assignment.dueDate} · ${m.status === 'overdue' ? 'Past due' : 'Due soon'}` }));
  mine.filter(m => m.status === 'overdue').forEach(m => notices.push({title:m.assignment.title,detail:`This assignment is overdue (due ${m.assignment.dueDate}).`}));
  const myEvents = (data.activity || []).filter(e => e.actorId === user.id || mine.some(m => m.assignment.id === e.assignmentId));

  const confirm = () => {
    submitAssignment(confirming.id, user.id);
    toast(`Submitted “${confirming.title}”`);
    setConfirming(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {greeting()}, {user.name.split(' ')[0]}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {counts.all === 0
            ? 'Nothing has been assigned to you yet.'
            : needAttention === 0
              ? 'You have submitted everything. Nicely done.'
              : `${needAttention} assignment${needAttention === 1 ? '' : 's'} still need${needAttention === 1 ? 's' : ''} your submission.`}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2"><Notifications items={notices}/><ActivityTimeline events={myEvents} users={users}/></div>

      <StatStrip
        items={[
          { label: 'Total', value: counts.all, icon: ClipboardList },
          { label: 'Submitted', value: counts.submitted, icon: CheckCircle2, tone: 'text-ok' },
          { label: 'Pending', value: counts.pending, icon: Clock, tone: 'text-warn' },
          { label: 'Overdue', value: counts.overdue, icon: AlertTriangle, tone: counts.overdue ? 'text-bad' : 'text-ink' },
        ]}
      />

      <section aria-labelledby="progress-label" className="rounded-lg border border-line bg-surface p-4">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 id="progress-label" className="text-sm font-semibold">
            Overall progress
          </h2>
          <p className="text-sm text-muted tabular-nums">
            <span className="font-semibold text-ink">
              {counts.submitted} of {counts.all}
            </span>{' '}
            submitted · {pct}%
          </p>
        </div>
        <ProgressBar value={pct} label="Overall submission progress" />
      </section>

      <section aria-labelledby="list-heading" className="space-y-3">
        <h2 id="list-heading" className="sr-only">
          Your assignments
        </h2>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`h-8 rounded px-3 text-[13px] font-medium transition-colors ${
                  filter === f.id
                    ? 'bg-ink text-canvas'
                    : 'border border-line bg-surface text-muted hover:text-ink'
                }`}
              >
                {f.label} <span className="tabular-nums opacity-70">{counts[f.id]}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <label htmlFor="search" className="sr-only">
                Search assignments
              </label>
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-subtle" aria-hidden="true" />
              <input
                id="search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search assignments"
                className="h-9 w-full rounded border border-line bg-surface pl-8 pr-3 text-sm placeholder:text-subtle sm:w-64"
              />
            </div>
            <div>
              <label htmlFor="sort" className="sr-only">
                Sort by due date
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-9 w-full rounded border border-line bg-surface px-3 text-sm"
              >
                <option value="asc">Due date: earliest first</option>
                <option value="desc">Due date: latest first</option>
              </select>
            </div>
          </div>
        </div>

        {counts.all === 0 ? (
          <EmptyState icon={FileText} title="No assignments yet">
            When a professor assigns work to you, it will show up here.
          </EmptyState>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No assignments match"
            action={
              <Button
                onClick={() => {
                  setQuery('');
                  setFilter('all');
                }}
              >
                Clear search and filters
              </Button>
            }
          >
            Try a different search term or status filter.
          </EmptyState>
        ) : (
          <ul className="overflow-hidden rounded-lg border border-line bg-surface">
            {visible.map((m) => (
              <AssignmentRow
                key={m.assignment.id}
                assignment={m.assignment}
                status={m.status}
                submittedAt={m.submittedAt}
                owner={ownerName(m.assignment.createdBy)}
                today={today}
                onSubmit={setConfirming}
              />
            ))}
          </ul>
        )}
      </section>

      {confirming && (
        <ConfirmSubmitModal assignment={confirming} onConfirm={confirm} onClose={() => setConfirming(null)} />
      )}
    </div>
  );
}
