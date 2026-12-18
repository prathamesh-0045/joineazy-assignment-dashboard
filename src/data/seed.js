import { addDays, toISODate } from '../utils/dates';

export const USERS = [
  { id: 'a1', role: 'admin', name: 'Prof. Meera Iyer', email: 'meera.iyer@college.edu' },
  { id: 'a2', role: 'admin', name: 'Prof. Rohan Kulkarni', email: 'rohan.kulkarni@college.edu' },
  { id: 's1', role: 'student', name: 'Aarav Sharma', email: 'aarav.sharma@college.edu' },
  { id: 's2', role: 'student', name: 'Diya Patel', email: 'diya.patel@college.edu' },
  { id: 's3', role: 'student', name: 'Kabir Menon', email: 'kabir.menon@college.edu' },
  { id: 's4', role: 'student', name: 'Ishita Rao', email: 'ishita.rao@college.edu' },
  { id: 's5', role: 'student', name: 'Vihaan Gupta', email: 'vihaan.gupta@college.edu' },
];

export const ADMINS = USERS.filter((u) => u.role === 'admin');
export const STUDENTS = USERS.filter((u) => u.role === 'student');

// Demo links for sample assignments; the Indexing case study uses the supplied real folder.
const drive = (slug) => `https://drive.google.com/drive/folders/${slug}`;

/** Builds first-run demo data. Due dates are relative to today so overdue/pending states always show. */
export function buildSeed(today = toISODate()) {
  const at = (offset) => addDays(today, offset);
  const assignments = [
    {
      id: 'as-1',
      title: 'Database normalisation worksheet',
      description: 'Normalise the provided order-management schema from 1NF to BCNF and justify each decomposition step.',
      dueDate: at(-3),
      driveLink: drive('1normalisation-worksheet'),
      createdBy: 'a1',
      assignedTo: 'all',
    },
    {
      id: 'as-2',
      title: 'ER diagram for a library system',
      description: 'Model members, books, loans and fines. Include cardinalities and a short note on assumptions.',
      dueDate: at(2),
      driveLink: drive('2er-diagram-library'),
      createdBy: 'a1',
      assignedTo: 'all',
    },
    {
      id: 'as-3',
      title: 'SQL joins lab report',
      description: 'Complete the ten query exercises and attach the output screenshots with a one-paragraph reflection.',
      dueDate: at(6),
      driveLink: drive('3sql-joins-lab'),
      createdBy: 'a1',
      assignedTo: ['s1', 's2', 's3'],
    },
    {
      id: 'as-4',
      title: 'Transaction isolation essay',
      description: 'Compare read committed, repeatable read and serializable with one anomaly example for each.',
      dueDate: at(14),
      driveLink: drive('4isolation-essay'),
      createdBy: 'a1',
      assignedTo: 'all',
    },
    {
      id: 'as-5',
      title: 'Indexing case study',
      description: 'Analyse the slow-query log provided and propose indexes. Show before and after execution plans.',
      dueDate: at(-8),
      driveLink: 'https://drive.google.com/drive/folders/1_cs7gW6H5MBzmhaVrtFOkNgCNOwnSC0m?usp=drive_link',
      createdBy: 'a1',
      assignedTo: 'all',
    },
    {
      id: 'as-6',
      title: 'Binary tree traversal implementation',
      description: 'Implement in-order, pre-order, post-order and level-order traversal with unit tests.',
      dueDate: at(3),
      driveLink: drive('6tree-traversal'),
      createdBy: 'a2',
      assignedTo: 'all',
    },
    {
      id: 'as-7',
      title: 'Graph algorithms problem set',
      description: 'Solve problems 1 to 6 on BFS, DFS and Dijkstra. Show your working for the complexity of each.',
      dueDate: at(-1),
      driveLink: drive('7graph-problem-set'),
      createdBy: 'a2',
      assignedTo: ['s2', 's4', 's5'],
    },
    {
      id: 'as-8',
      title: 'Complexity analysis notes',
      description: 'Submit your annotated notes on amortised analysis and the master theorem.',
      dueDate: at(9),
      driveLink: drive('8complexity-notes'),
      createdBy: 'a2',
      assignedTo: 'all',
    },
    {
      id: 'as-9',
      title: 'Mini project proposal',
      description: 'One page: problem statement, proposed data structures, milestones and team members.',
      dueDate: at(20),
      driveLink: drive('9mini-project-proposal'),
      createdBy: 'a2',
      assignedTo: 'all',
    },
  ];

  const stamp = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString();
  };
  const subs = (assignmentId, studentIds, daysAgo) =>
    studentIds.map((studentId) => ({ assignmentId, studentId, submittedAt: stamp(daysAgo) }));

  const submissions = [
    ...subs('as-1', ['s1', 's2', 's4'], 4),
    ...subs('as-2', ['s2'], 1),
    ...subs('as-3', ['s1'], 1),
    ...subs('as-5', ['s1', 's2', 's3', 's4', 's5'], 9),
    ...subs('as-6', ['s1', 's3'], 1),
    ...subs('as-7', ['s2', 's5'], 2),
  ];

  return { assignments, submissions };
}
