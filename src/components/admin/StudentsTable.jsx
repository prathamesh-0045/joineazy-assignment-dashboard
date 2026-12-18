import ProgressBar from '../ui/ProgressBar';
import { EmptyState } from '../ui/States';
import { Fragment, useState } from 'react';
import { Users, ChevronDown } from 'lucide-react';
import { findSubmission, isAssignedTo, percent } from '../../utils/assignments';

export default function StudentsTable({ students, assignments, submissions }) {
  const [selected, setSelected] = useState(null);
  if (assignments.length === 0) {
    return (
      <EmptyState icon={Users} title="No student data yet">
        Create an assignment to start tracking each student’s progress.
      </EmptyState>
    );
  }
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface">
      <table className="w-full min-w-[560px] text-left text-sm">
        <caption className="sr-only">Student progress across your assignments</caption>
        <thead className="border-b border-line bg-sunken/60 text-[13px] text-muted">
          <tr>
            <th scope="col" className="px-4 py-2.5 font-medium">Student</th>
            <th scope="col" className="px-4 py-2.5 font-medium">Assigned</th>
            <th scope="col" className="px-4 py-2.5 font-medium">Submitted</th>
            <th scope="col" className="w-56 px-4 py-2.5 font-medium">Completion</th><th scope="col" className="px-4 py-2.5 font-medium">Profile</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {students.map((s) => {
            const assigned = assignments.filter((a) => isAssignedTo(a, s.id));
            const done = assigned.filter((a) => findSubmission(submissions, a.id, s.id)).length;
            const pct = percent(done, assigned.length);
            return (
              <Fragment key={s.id}>
              <tr>
                <th scope="row" className="px-4 py-3 font-medium">
                  {s.name}
                  <span className="block text-xs font-normal text-subtle">{s.email}</span>
                </th>
                <td className="px-4 py-3 tabular-nums">{assigned.length}</td>
                <td className="px-4 py-3 tabular-nums">{done}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <ProgressBar value={pct} label={`${s.name} completion`} />
                    <span className="w-9 text-right text-[13px] font-semibold tabular-nums">{pct}%</span>
                  </div>
                </td>
                <td className="px-4 py-3"><button type="button" onClick={()=>setSelected(selected===s.id?null:s.id)} aria-expanded={selected===s.id} className="inline-flex items-center gap-1 text-brand hover:underline">Details <ChevronDown className="h-3.5 w-3.5"/></button></td>
              </tr>
              {selected===s.id && <tr key={`${s.id}-profile`} className="bg-sunken/50"><td colSpan={5} className="px-4 py-3"><div className="grid gap-3 sm:grid-cols-3"><div><p className="text-xs text-muted">Student profile</p><p className="font-semibold">{s.name}</p><p className="text-xs text-muted">{s.email}</p></div><div><p className="text-xs text-muted">Outstanding</p><p className="font-semibold">{assigned.length-done} assignments</p></div><div><p className="text-xs text-muted">Assignment history</p><p className="text-sm">{assigned.map(a=>`${a.title}: ${findSubmission(submissions,a.id,s.id)?'Submitted':'Pending'}`).join(' · ') || 'No assignments yet'}</p></div></div></td></tr>}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
