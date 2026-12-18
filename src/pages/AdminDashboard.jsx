import { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardList, Clock, Download, FilePlus2, Percent, Search, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ui/Toast';
import StatStrip from '../components/ui/StatStrip';
import ProgressBar from '../components/ui/ProgressBar';
import Button from '../components/ui/Button';
import { EmptyState } from '../components/ui/States';
import AdminAssignmentRow from '../components/admin/AdminAssignmentRow';
import AssignmentFormModal from '../components/admin/AssignmentFormModal';
import DeleteAssignmentModal from '../components/admin/DeleteAssignmentModal';
import StudentsTable from '../components/admin/StudentsTable';
import { classStats, findSubmission, isAssignedTo, percent } from '../utils/assignments';
import { greeting } from '../utils/dates';
import { ActivityTimeline, AnalyticsPanel, Notifications } from '../components/ui/InsightsPanel';

export default function AdminDashboard() {
  const { user, data, students, today, createAssignment, updateAssignment, deleteAssignment } = useApp();
  const toast = useToast();
  const [tab, setTab] = useState('assignments');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('asc');
  const [statusFilter, setStatusFilter] = useState('all');
  const [form, setForm] = useState(null); // null | { assignment?: Assignment }
  const [deleting, setDeleting] = useState(null);

  // Admins only ever see assignments they created.
  const mine = useMemo(() => data.assignments.filter((a) => a.createdBy === user.id), [data, user.id]);

  const totals = useMemo(() => {
    let total = 0;
    let submitted = 0;
    mine.forEach((a) => {
      const s = classStats(a, students, data.submissions);
      total += s.total;
      submitted += s.submitted;
    });
    return { total, submitted, pending: total - submitted, pct: percent(submitted, total) };
  }, [mine, students, data.submissions]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mine
      .filter((a) => !q || a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q))
      .filter((a) => { const st = classStats(a, students, data.submissions); return statusFilter === 'all' || (statusFilter === 'complete' ? st.pct === 100 : statusFilter === 'overdue' ? a.dueDate < today && st.pending > 0 : st.pending > 0); })
      .sort((a, b) => (sort === 'asc' ? a.dueDate.localeCompare(b.dueDate) : b.dueDate.localeCompare(a.dueDate)));
  }, [mine, query, sort, statusFilter, students, data.submissions, today]);

  const save = (fields) => {
    if (form.assignment) {
      updateAssignment(form.assignment.id, fields);
      toast('Assignment updated');
    } else {
      createAssignment(fields, user.id);
      toast('Assignment created');
    }
    setForm(null);
  };

  const remove = () => {
    deleteAssignment(deleting.id);
    toast('Assignment deleted');
    setDeleting(null);
  };

  const submittedFor = (a) => classStats(a, students, data.submissions).submitted;

  const exportCsv = () => {
    const rows = [['Student','Email','Assignment','Due date','Status','Submitted at']];
    mine.forEach(a => students.filter(st => isAssignedTo(a, st.id)).forEach(st => { const sub = findSubmission(data.submissions, a.id, st.id); const status = sub ? 'Submitted' : a.dueDate < today ? 'Overdue' : 'Pending'; rows.push([st.name,st.email,a.title,a.dueDate,status,sub?.submittedAt || '']); }));
    const csv = rows.map(row => row.map(v => `"${String(v).replaceAll('"','""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8;'})); const link = document.createElement('a'); link.href=url; link.download='handin-submission-report.csv'; link.click(); URL.revokeObjectURL(url); toast('CSV report exported');
  };
  const adminNotices = mine.flatMap(a => { const st=classStats(a,students,data.submissions); return st.pending>0 && (a.dueDate < today || a.dueDate <= new Date(Date.now()+3*86400000).toISOString().slice(0,10)) ? [{title:a.title,detail:`${st.pending} student${st.pending===1?'':'s'} pending · due ${a.dueDate}`} ] : []; });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {greeting()}, {user.name.split(' ').slice(0, 2).join(' ')}
          </h1>
          <p className="mt-1 text-sm text-muted">Track submissions for the assignments you’ve created.</p>
        </div>
        <Button variant="primary" onClick={() => setForm({})}>
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          New assignment
        </Button>
      </div>

      <StatStrip
        cols="lg:grid-cols-5"
        items={[
          { label: 'Assignments', value: mine.length, icon: ClipboardList },
          { label: 'Students', value: students.length, icon: Users },
          { label: 'Submitted', value: totals.submitted, icon: CheckCircle2, tone: 'text-ok' },
          { label: 'Pending', value: totals.pending, icon: Clock, tone: 'text-warn' },
          { label: 'Completion', value: `${totals.pct}%`, icon: Percent, hint: 'Across all assignments' },
        ]}
      />

      <section aria-labelledby="class-progress" className="rounded-lg border border-line bg-surface p-4">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 id="class-progress" className="text-sm font-semibold">
            Overall class completion
          </h2>
          <p className="text-sm text-muted tabular-nums">
            {totals.submitted} of {totals.total} submissions received
          </p>
        </div>
        <ProgressBar value={totals.pct} label="Overall class completion" />
      </section>

      <div className="grid gap-4 lg:grid-cols-2"><AnalyticsPanel assignments={mine} students={students} submissions={data.submissions} isAssignedTo={isAssignedTo} findSubmission={findSubmission} percent={percent}/><div className="space-y-4"><Notifications items={adminNotices}/><ActivityTimeline events={(data.activity || []).filter(e => e.actorId === user.id || mine.some(a=>a.id===e.assignmentId))} users={[...students,user]}/></div></div>

      <div>
        <div role="tablist" aria-label="Admin views" className="mb-4 flex gap-1 border-b border-line">
          {[
            ['assignments', 'Assignments'],
            ['students', 'Students'],
          ].map(([id, label]) => (
            <button
              key={id}
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
              className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                tab === id ? 'border-brand text-ink' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'assignments' ? (
          <div role="tabpanel" id="panel-assignments" aria-labelledby="tab-assignments" className="space-y-3">
            {mine.length > 0 && (
              <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button size="sm" onClick={exportCsv}><Download className="h-4 w-4"/>Export CSV</Button>
                <select aria-label="Filter assignments by status" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} className="h-9 rounded border border-line bg-surface px-3 text-sm"><option value="all">All statuses</option><option value="pending">Has pending</option><option value="overdue">Overdue</option><option value="complete">Completed</option></select>
                <div className="relative">
                  <label htmlFor="admin-search" className="sr-only">
                    Search assignments
                  </label>
                  <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-subtle" aria-hidden="true" />
                  <input
                    id="admin-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search assignments"
                    className="h-9 w-full rounded border border-line bg-surface pl-8 pr-3 text-sm placeholder:text-subtle sm:w-64"
                  />
                </div>
                <div>
                  <label htmlFor="admin-sort" className="sr-only">
                    Sort by due date
                  </label>
                  <select
                    id="admin-sort"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="h-9 w-full rounded border border-line bg-surface px-3 text-sm"
                  >
                    <option value="asc">Due date: earliest first</option>
                    <option value="desc">Due date: latest first</option>
                  </select>
                </div>
              </div>
            )}

            {mine.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="You haven’t created any assignments"
                action={
                  <Button variant="primary" onClick={() => setForm({})}>
                    <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                    Create your first assignment
                  </Button>
                }
              >
                Add a title, due date and Drive link, then choose who it’s assigned to.
              </EmptyState>
            ) : visible.length === 0 ? (
              <EmptyState icon={Search} title="No assignments match your search">
                Try a different term.
              </EmptyState>
            ) : (
              <ul className="overflow-hidden rounded-lg border border-line bg-surface">
                {visible.map((a) => (
                  <AdminAssignmentRow
                    key={a.id}
                    assignment={a}
                    students={students}
                    submissions={data.submissions}
                    today={today}
                    onEdit={(assignment) => setForm({ assignment })}
                    onDelete={setDeleting}
                  />
                ))}
              </ul>
            )}
          </div>
        ) : (
          <div role="tabpanel" id="panel-students" aria-labelledby="tab-students">
            <StudentsTable students={students} assignments={mine} submissions={data.submissions} />
          </div>
        )}
      </div>

      {form && (
        <AssignmentFormModal
          assignment={form.assignment}
          students={students}
          onSave={save}
          onClose={() => setForm(null)}
        />
      )}
      {deleting && (
        <DeleteAssignmentModal
          assignment={deleting}
          submittedCount={submittedFor(deleting)}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
