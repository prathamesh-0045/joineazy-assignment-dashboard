/** One bordered panel with hairline dividers, instead of a row of separate cards. */
export default function StatStrip({ items, cols = 'lg:grid-cols-4' }) {
  return (
    <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line ${cols}`}>
      {items.map(({ label, value, icon: Icon, tone = 'text-ink', hint }) => (
        <div
          key={label}
          className="bg-surface p-4 [&:last-child:nth-child(odd)]:col-span-2 lg:[&:last-child:nth-child(odd)]:col-span-1"
        >
          <dt className="flex items-center gap-1.5 text-[13px] text-muted">
            {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
            {label}
          </dt>
          <dd className={`mt-1 text-2xl font-semibold tabular-nums ${tone}`}>{value}</dd>
          {hint && <p className="mt-0.5 text-xs text-subtle">{hint}</p>}
        </div>
      ))}
    </dl>
  );
}
