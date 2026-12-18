import { useId, useState } from 'react';
import { ChevronDown, ExternalLink, Pencil, Trash2, Users } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';
import { assigneesOf, classStats, findSubmission } from '../../utils/assignments';
import { dueLabel, formatDate, formatDateTime } from '../../utils/dates';

export default function AdminAssignmentRow({ assignment, students, submissions, today, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const stats = classStats(assignment, students, submissions);
  const roster = assigneesOf(assignment, students);
  const overdue = assignment.dueDate < today;
  const audience =
    assignment.assignedTo === 'all' ? 'All students' : `${assignment.assignedTo.length} selected`;

  return (
    <li className="border-b border-line last:border-b-0">
      <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:gap-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="text-[15px] font-semibold">{assignment.title}</h3>
            {overdue && stats.pending > 0 && <Badge tone="bad">Past due</Badge>}
          </div>
          <p className="mt-1 line-clamp-1 text-sm text-muted">{assignment.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-subtle">
            <span className={overdue && stats.pending > 0 ? 'font-medium text-bad' : ''}>
              {formatDate(assignment.dueDate)} · {dueLabel(assignment.dueDate, today)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {audience}
            </span>
            <a
              href={assignment.driveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
            >
              Drive link
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div className="w-full lg:w-56">
          <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
            <span className="text-muted tabular-nums">
              {stats.submitted} of {stats.total} submitted
            </span>
            <span className="font-semibold tabular-nums">{stats.pct}%</span>
          </div>
          <ProgressBar value={stats.pct} label={`Class completion for ${assignment.title}`} />
        </div>

        <div className="flex items-center gap-1.5">
          <Button size="sm" onClick={() => onEdit(assignment)} aria-label={`Edit ${assignment.title}`}>
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Edit
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onDelete(assignment)}
            aria-label={`Delete ${assignment.title}`}
            className="hover:!text-bad"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={`${open ? 'Hide' : 'Show'} student status for ${assignment.title}`}
            onClick={() => setOpen((o) => !o)}
            className="ml-auto lg:ml-0"
          >
            Students
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </Button>
        </div>
      </div>

      {open && (
        <div id={panelId} className="animate-fade-in border-t border-line bg-sunken/50 px-4 py-3">
          {roster.length === 0 ? (
            <p className="py-2 text-sm text-muted">No students are assigned to this assignment.</p>
          ) : (
            <ul className="divide-y divide-line">
              {roster.map((s) => {
                const sub = findSubmission(submissions, assignment.id, s.id);
                return (
                  <li key={s.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{s.name}</p>
                      <p className="truncate text-xs text-subtle">{s.email}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {sub && <span className="hidden text-xs text-subtle sm:inline">{formatDateTime(sub.submittedAt)}</span>}
                      <Badge tone={sub ? 'ok' : overdue ? 'bad' : 'neutral'}>
                        {sub ? 'Submitted' : 'Not submitted'}
                      </Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </li>
  );
}
