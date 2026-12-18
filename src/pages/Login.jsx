import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { initials } from '../utils/assignments';
import { Logo, ThemeToggle } from '../components/layout/Header';

function AccountButton({ user, onPick }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onPick(user.id)}
        className="group flex w-full items-center gap-3 rounded-lg border border-line bg-surface px-3.5 py-3 text-left transition-colors hover:border-brand"
      >
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand"
        >
          {initials(user.name)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{user.name}</span>
          <span className="block truncate text-xs text-subtle">{user.email}</span>
        </span>
        <ArrowRight
          className="h-4 w-4 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
          aria-hidden="true"
        />
      </button>
    </li>
  );
}

export default function Login() {
  const { login, admins, students } = useApp();
  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <ThemeToggle />
      </div>
      <main className="mx-auto max-w-4xl px-4 pb-16 pt-6 sm:px-6 sm:pt-12">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Sign in to Handin</h1>
        <p className="mt-3 max-w-xl text-muted">
          Choose a demo account to continue. Professors manage the assignments they create; students see only
          what is assigned to them.
        </p>

        <div className="mt-10 grid gap-8 md:grid-cols-5">
          <section aria-labelledby="prof-heading" className="md:col-span-2">
            <h2 id="prof-heading" className="mb-3 text-sm font-semibold">
              Professors
            </h2>
            <ul className="space-y-2">
              {admins.map((u) => (
                <AccountButton key={u.id} user={u} onPick={login} />
              ))}
            </ul>
          </section>
          <section aria-labelledby="student-heading" className="md:col-span-3">
            <h2 id="student-heading" className="mb-3 text-sm font-semibold">
              Students
            </h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {students.map((u) => (
                <AccountButton key={u.id} user={u} onPick={login} />
              ))}
            </ul>
          </section>
        </div>

        <p className="mt-10 text-xs text-subtle">
          This is a demo. There are no passwords, and all data is stored in this browser only.
        </p>
      </main>
    </div>
  );
}
