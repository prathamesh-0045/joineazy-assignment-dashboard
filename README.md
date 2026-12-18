# Handin – Assignment & Review Dashboard

A responsive dashboard where professors create and track assignments and students confirm their submissions.
Built for the Joineazy Frontend Intern assignment (Task 1) with **React 18, Tailwind CSS 3, Vite and Lucide icons**.
No backend and no external services: all data lives in `localStorage`.

- Live demo: _add your Vercel/Netlify link_
- Demo video: _add your Loom/Drive link_

## Setup

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests (Vitest)
npm run build    # production build in dist/
```

Requires Node 18+. To deploy, import the repo in Vercel or Netlify; the defaults (`npm run build`, output `dist`) work as is.

## Demo accounts

No passwords. Pick an account on the sign-in screen.

| Role | Accounts |
| --- | --- |
| Professor | Prof. Meera Iyer, Prof. Rohan Kulkarni |
| Student | Aarav Sharma, Diya Patel, Kabir Menon, Ishita Rao, Vihaan Gupta |

Seed due dates are relative to today, so overdue, pending and submitted states are always visible.
Drive links in the seed data are placeholders.

## Features

**Student**
- Summary (total, submitted, pending, overdue) and an overall "3 of 5 submitted" progress bar
- Assignment list with title, description, due date, status, Drive link and submit action
- Two-step submission: **Yes, I have submitted** → confirmation dialog → status becomes Submitted
- Search, status filter, sort by due date, overdue highlighting, empty states

**Professor**
- Summary (assignments, students, submitted, pending, completion) and overall completion bar
- Create, edit and delete assignments, with Drive link and due date
- Assign to all students or a selected subset
- Per assignment: class completion bar and each student's submitted / not submitted status
- A "Students" tab with per-student completion across your assignments
- Sees only assignments they created

**General**: responsive (mobile → desktop), persistence across refresh, skeleton loading, an error state for unreadable saved data (with reset), dark mode, toasts, keyboard-accessible dialogs.

## Folder structure

```
src/
├── components/
│   ├── admin/      AssignmentFormModal, DeleteAssignmentModal, AdminAssignmentRow, StudentsTable
│   ├── layout/     AppShell, Header (+ Logo, ThemeToggle)
│   ├── student/    AssignmentRow, ConfirmSubmitModal
│   └── ui/         Button, Badge, ProgressBar, Modal, Toast, StatStrip, States (empty/error/skeleton)
├── context/        AppContext.jsx   – state, persistence, actions
├── data/           seed.js          – users and first-run demo data
├── pages/          Login, StudentDashboard, AdminDashboard
├── utils/          assignments.js (status/stats logic), dates.js, id.js, assignments.test.js
├── App.jsx         – picks the screen from session/loading/error state
└── main.jsx
```

## Component architecture

```
<AppProvider>            data, session, theme, actions (localStorage-backed)
  <ToastProvider>
    <App>
      ├─ <Login/>                         no session
      └─ <AppShell>                       session
           ├─ <Header/>
           └─ <StudentDashboard/> | <AdminDashboard/>   by role
                ├─ StatStrip, ProgressBar
                ├─ AssignmentRow → ConfirmSubmitModal             (student)
                └─ AdminAssignmentRow, AssignmentFormModal,
                   DeleteAssignmentModal, StudentsTable           (admin)
```

Pages own their UI state (filters, which modal is open). Shared data and mutations come from `useApp()`.

## Key design decisions

- **Normalised data.** `assignments` and `submissions` are separate arrays. A submission is `{ assignmentId, studentId, submittedAt }`.
  Status is *derived* (`submitted` / `overdue` / `pending`) from the submission list and today's date, never stored, so it cannot go stale.
  Pure helpers live in `utils/assignments.js` and are unit tested.
- **Audience.** `assignedTo` is `'all'` or an array of student ids. Stats only count assigned students, so editing the audience keeps numbers correct.
- **Permissions.** Students only see assignments where `isAssignedTo` is true. Professors are filtered by `createdBy`. Only the signed-in student can submit for themselves.
- **Persistence.** One context writes to `localStorage` on every change. Reads are wrapped in try/catch; corrupt data shows an error state with a reset button instead of a blank page, and is not overwritten until reset.
- **Two-step submission.** The row button only opens a dialog; the state change happens on the explicit confirm. Submissions are intentionally not reversible, as in the brief.
- **Theming.** Colours are CSS variables mapped to Tailwind tokens, so dark mode is a single class swap and components never carry `dark:` variants.
- **Design.** Quiet and dense like a work tool: hairline borders, one accent colour, 6px radii, tabular numerals, and colour used only to carry status. Stats sit in one divided panel instead of separate cards.
- **Accessibility.** Labelled inputs, `aria-invalid` and error text, progress bars with `role="progressbar"`, dialogs with focus trap, Esc to close and focus restore, `aria-pressed` filters, visible focus rings, reduced-motion support.
- **Simulated loading.** A short timeout on sign-in stands in for a network request so the skeleton state is real UI.

## Possible next steps

TypeScript migration, component tests with React Testing Library, route-based navigation with React Router, and a real API replacing the context actions.


## Enhanced dashboard features

- Deadline and overdue notifications for students and professors.
- Admin submission analytics with per-assignment completion bars.
- CSV export of student, assignment, due-date and submission-status records.
- Assignment status filters (all, pending, overdue and completed).
- Expandable student profiles with assignment history and outstanding work.
- Recent activity timeline for assignment creation, edits, deletions and submissions.
- Activity history and assignment data persist in localStorage.
