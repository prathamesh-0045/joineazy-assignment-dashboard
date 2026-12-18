import { describe, expect, it } from 'vitest';
import { classStats, getStatus, isAssignedTo, isValidUrl, percent } from './assignments';
import { addDays, dueLabel, toISODate } from './dates';

const students = [{ id: 's1' }, { id: 's2' }, { id: 's3' }, { id: 's4' }];
const today = '2026-12-18';

describe('isAssignedTo', () => {
  it('matches everyone when assigned to all', () => {
    expect(isAssignedTo({ assignedTo: 'all' }, 's3')).toBe(true);
  });
  it('matches only selected students otherwise', () => {
    const a = { assignedTo: ['s1', 's2'] };
    expect(isAssignedTo(a, 's2')).toBe(true);
    expect(isAssignedTo(a, 's4')).toBe(false);
  });
});

describe('getStatus', () => {
  const a = { id: 'a1', dueDate: '2026-12-20' };
  it('is submitted when a submission exists', () => {
    expect(getStatus(a, [{ assignmentId: 'a1', studentId: 's1' }], 's1', today)).toBe('submitted');
  });
  it('is pending before the due date and overdue after', () => {
    expect(getStatus(a, [], 's1', today)).toBe('pending');
    expect(getStatus({ ...a, dueDate: '2026-12-17' }, [], 's1', today)).toBe('overdue');
    expect(getStatus({ ...a, dueDate: today }, [], 's1', today)).toBe('pending');
  });
});

describe('classStats', () => {
  it('counts only assigned students', () => {
    const a = { id: 'a1', assignedTo: ['s1', 's2', 's3'] };
    const subs = [
      { assignmentId: 'a1', studentId: 's1' },
      { assignmentId: 'a1', studentId: 's4' }, // not assigned, ignored
    ];
    expect(classStats(a, students, subs)).toEqual({ total: 3, submitted: 1, pending: 2, pct: 33 });
  });
  it('handles an empty class', () => {
    expect(classStats({ id: 'a', assignedTo: [] }, students, []).pct).toBe(0);
  });
});

describe('helpers', () => {
  it('percent guards against divide by zero', () => {
    expect(percent(1, 0)).toBe(0);
    expect(percent(3, 4)).toBe(75);
  });
  it('validates urls', () => {
    expect(isValidUrl('https://drive.google.com/drive/folders/abc')).toBe(true);
    expect(isValidUrl('drive.google.com')).toBe(false);
    expect(isValidUrl('javascript:alert(1)')).toBe(false);
  });
  it('formats due labels', () => {
    expect(dueLabel('2026-12-17', today)).toBe('Overdue by 1 day');
    expect(dueLabel(today, today)).toBe('Due today');
    expect(dueLabel('2026-12-19', today)).toBe('Due tomorrow');
    expect(dueLabel('2026-12-25', today)).toBe('Due in 7 days');
  });
  it('adds days across month boundaries', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
