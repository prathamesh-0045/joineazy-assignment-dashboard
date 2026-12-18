import { Activity, AlertCircle, Bell, CheckCircle2 } from 'lucide-react';
import { formatDateTime } from '../../utils/dates';

const labels = { created: 'created an assignment', updated: 'updated an assignment', deleted: 'deleted an assignment', submitted: 'submitted an assignment' };

export function Notifications({ items = [] }) {
  return <section className="rounded-lg border border-line bg-surface p-4" aria-labelledby="notifications-title">
    <div className="mb-3 flex items-center gap-2"><Bell className="h-4 w-4 text-brand"/><h2 id="notifications-title" className="text-sm font-semibold">Notifications</h2><span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand">{items.length}</span></div>
    {items.length ? <ul className="space-y-2">{items.slice(0,4).map((n,i)=><li key={`${n.title}-${i}`} className="flex gap-2 text-sm"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warn"/><span><strong>{n.title}</strong><span className="block text-xs text-muted">{n.detail}</span></span></li>)}</ul> : <p className="text-sm text-muted">You’re all caught up.</p>}
  </section>;
}

export function ActivityTimeline({ events = [], users = [] }) {
  const recent = events.slice(0,6);
  return <section className="rounded-lg border border-line bg-surface p-4" aria-labelledby="activity-title">
    <div className="mb-3 flex items-center gap-2"><Activity className="h-4 w-4 text-brand"/><h2 id="activity-title" className="text-sm font-semibold">Recent activity</h2></div>
    {recent.length ? <ol className="space-y-3">{recent.map((e)=><li key={e.id} className="flex gap-2 text-sm"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sunken"><CheckCircle2 className="h-3.5 w-3.5 text-brand"/></span><span className="min-w-0"><span className="font-medium">{users.find(u=>u.id===e.actorId)?.name || 'A user'}</span> {labels[e.type] || 'updated activity'} <span className="font-medium">{e.title}</span><span className="block text-xs text-subtle">{formatDateTime(e.at)}</span></span></li>)}</ol> : <p className="text-sm text-muted">Actions will appear here as the class uses Handin.</p>}
  </section>;
}

export function AnalyticsPanel({ assignments, students, submissions, isAssignedTo, findSubmission, percent }) {
  const rows = assignments.map(a=>{const roster=students.filter(s=>isAssignedTo(a,s.id));const done=roster.filter(s=>findSubmission(submissions,a.id,s.id)).length;return {title:a.title,total:roster.length,done,pct:percent(done,roster.length)}});
  return <section className="rounded-lg border border-line bg-surface p-4" aria-labelledby="analytics-title">
    <h2 id="analytics-title" className="mb-1 text-sm font-semibold">Submission analytics</h2><p className="mb-4 text-xs text-muted">Completion by assignment · live from saved submissions</p>
    {rows.length ? <div className="space-y-4">{rows.map(r=><div key={r.title}><div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate font-medium">{r.title}</span><span className="shrink-0 tabular-nums text-muted">{r.done}/{r.total} · {r.pct}%</span></div><div className="h-2 overflow-hidden rounded-full bg-sunken"><div className="h-full rounded-full bg-brand transition-all" style={{width:`${r.pct}%`}}/></div></div>)}</div> : <p className="text-sm text-muted">Create an assignment to see analytics.</p>}
  </section>;
}
