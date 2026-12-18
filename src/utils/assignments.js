export const percent = (n, d) => (d ? Math.round((n / d) * 100) : 0);

export const isAssignedTo = (assignment, studentId) =>
  assignment.assignedTo === 'all' ||
  (Array.isArray(assignment.assignedTo) && assignment.assignedTo.includes(studentId));

export const findSubmission = (submissions, assignmentId, studentId) =>
  submissions.find((s) => s.assignmentId === assignmentId && s.studentId === studentId) || null;

/** 'submitted' | 'overdue' | 'pending' for one student. ISO date strings compare correctly. */
export function getStatus(assignment, submissions, studentId, today) {
  if (findSubmission(submissions, assignment.id, studentId)) return 'submitted';
  return assignment.dueDate < today ? 'overdue' : 'pending';
}

export const assigneesOf = (assignment, students) =>
  assignment.assignedTo === 'all'
    ? students
    : students.filter((s) => assignment.assignedTo.includes(s.id));

export function classStats(assignment, students, submissions) {
  const list = assigneesOf(assignment, students);
  const submitted = list.filter((s) => findSubmission(submissions, assignment.id, s.id)).length;
  return {
    total: list.length,
    submitted,
    pending: list.length - submitted,
    pct: percent(submitted, list.length),
  };
}

export const initials = (name) =>
  name
    .replace(/^Prof\.?\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

export const isValidUrl = (value) => {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};
