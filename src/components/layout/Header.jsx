import { Check, LogOut, Moon, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { initials } from '../../utils/assignments';
import Button from '../ui/Button';

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-on-brand">
        <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
      </span>
      Handin
    </span>
  );
}

export function ThemeToggle() {
  const { dark, toggleDark } = useApp();
  return (
    <button
      type="button"
      onClick={toggleDark}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="rounded p-2 text-muted transition-colors hover:bg-sunken hover:text-ink"
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export default function Header() {
  const { user, logout } = useApp();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="hidden rounded bg-sunken px-2 py-0.5 text-xs font-medium text-muted sm:inline">
            {user.role === 'admin' ? 'Professor' : 'Student'}
          </span>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <div className="flex items-center gap-2 border-l border-line pl-2 sm:pl-3">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand"
            >
              {initials(user.name)}
            </span>
            <div className="hidden leading-tight sm:block">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-subtle">{user.email}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={logout} aria-label="Sign out">
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
