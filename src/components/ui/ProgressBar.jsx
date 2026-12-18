export default function ProgressBar({ value, label, tone = 'brand', className = '' }) {
  const color = tone === 'ok' ? 'bg-ok' : 'bg-brand';
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={`h-2 w-full overflow-hidden rounded-full bg-sunken ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ease-out ${value === 100 ? 'bg-ok' : color}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
