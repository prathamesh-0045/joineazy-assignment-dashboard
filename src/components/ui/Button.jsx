const VARIANTS = {
  primary: 'bg-brand text-on-brand hover:brightness-110 disabled:opacity-50',
  secondary: 'border border-line bg-surface text-ink hover:bg-sunken disabled:opacity-50',
  ghost: 'text-muted hover:bg-sunken hover:text-ink disabled:opacity-50',
  danger: 'bg-bad text-white hover:brightness-110 dark:text-[#2a0a0e] disabled:opacity-50',
};
const SIZES = {
  sm: 'h-8 px-3 text-[13px] gap-1.5',
  md: 'h-9 px-3.5 text-sm gap-2',
};

export default function Button({ variant = 'secondary', size = 'md', className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded font-medium transition-colors disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
