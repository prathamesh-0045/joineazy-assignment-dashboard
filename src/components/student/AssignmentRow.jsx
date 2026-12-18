import { CheckCircle2, ExternalLink } from 'lucide-react';
import { StatusBadge } from '../ui/Badge';
import Button from '../ui/Button';
import { dueLabel, formatDateTime, parseISO } from '../../utils/dates';

const DATE_TONE = {
  submitted: 'bg-ok-soft text-ok',
  pending: 'bg-sunken text-ink',
  overdue: 'bg-bad-soft text-bad',
};

export default function AssignmentRow({ assignment, status, submittedAt, owner, today, onSubmit }) {
  const due = parseISO(assignment.dueDate);
  const overdue = status === 'overdue';

  return (
    <li
      className={`flex flex-col gap-4 border-b border-line p-4 last:border-b-0 sm:flex-row sm:items-start ${
        overdue ? 'border-l-2 border-l-bad' : ''
      }`}
    >
      <div
        className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-md ${DATE_TONE[status]}`}
        aria-hidden="true"
      >
        <span className="text-[11px] font-medium leading-none">
          {due.toLocaleDateString('en-IN', { month: 'short' })}
        </span>
        <span className="mt-0.5 text-xl font-semibold leading-none tabular-nums">{due.getDate()}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-[15px] font-semibold">{assignment.title}</h3>
          <StatusBadge status={status} />
        </div>
        <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-muted">{assignment.description}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-subtle">
          <span className={overdue ? 'font-medium text-bad' : ''}>
            {status === 'submitted' ? `Submitted ${formatDateTime(submittedAt)}` : dueLabel(assignment.dueDate, today)}
          </span>
          <span>{owner}</span>
          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
          >
            Open in Google Drive
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </div>

      <div className="sm:pt-1">
        {status === 'submitted' ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ok">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Done
          </span>
        ) : (
          <Button variant="primary" size="sm" onClick={() => onSubmit(assignment)} className="w-full sm:w-auto">
            Yes, I have submitted
          </Button>
        )}
      </div>
    </li>
  );
}
