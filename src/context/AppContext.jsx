import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ADMINS, STUDENTS, USERS, buildSeed } from '../data/seed';
import { toISODate } from '../utils/dates';
import { uid } from '../utils/id';

const DATA_KEY = 'handin.data.v1';
const SESSION_KEY = 'handin.session.v1';
const THEME_KEY = 'handin.theme.v1';

const isValidData = (d) => d && Array.isArray(d.assignments) && Array.isArray(d.submissions);

/** Returns { data, error }. A corrupt or unreadable store becomes an error state, never a crash. */
function loadData() {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw === null) return { data: buildSeed(), error: null };
    const parsed = JSON.parse(raw);
    if (!isValidData(parsed)) throw new Error('The saved data is not in the expected format.');
    // Migrate the seeded Indexing Case Study link for users who already have saved demo data.
    const updatedAssignments = parsed.assignments.map((assignment) =>
      assignment.id === 'as-5' && assignment.driveLink?.includes('5indexing-case-study')
        ? { ...assignment, driveLink: 'https://drive.google.com/drive/folders/1_cs7gW6H5MBzmhaVrtFOkNgCNOwnSC0m?usp=drive_link' }
        : assignment,
    );
    return { data: { ...parsed, assignments: updatedAssignments }, error: null };
  } catch (e) {
    return { data: null, error: e.message || 'Saved data could not be read.' };
  }
}

function loadSession() {
  try {
    const id = localStorage.getItem(SESSION_KEY);
    return USERS.some((u) => u.id === id) ? id : null;
  } catch {
    return null;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [initial] = useState(loadData);
  const [data, setData] = useState(initial.data);
  const [loadError, setLoadError] = useState(initial.error);
  const [userId, setUserId] = useState(loadSession);
  const [loading, setLoading] = useState(true);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  // Brief simulated fetch on first load and every sign-in, so loading states are real UI.
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(t);
  }, [userId]);

  // Persist data. Skipped while the store is unreadable so corrupt data is not silently overwritten.
  useEffect(() => {
    if (!data) return;
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Could not save to localStorage', e);
    }
  }, [data]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      /* ignore */
    }
  }, [dark]);

  const login = useCallback((id) => {
    setUserId(id);
    try {
      localStorage.setItem(SESSION_KEY, id);
    } catch {
      /* ignore */
    }
  }, []);

  const logout = useCallback(() => {
    setUserId(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const createAssignment = useCallback(
    (fields, adminId) => setData((d) => {
      const assignment = { id: uid('as'), createdBy: adminId, ...fields };
      return { ...d, assignments: [...d.assignments, assignment], activity: [{ id: uid('ev'), type: 'created', assignmentId: assignment.id, title: assignment.title, actorId: adminId, at: new Date().toISOString() }, ...(d.activity || [])].slice(0, 100) };
    }), []);

  const updateAssignment = useCallback(
    (id, fields) => setData((d) => {
      const current = d.assignments.find((a) => a.id === id);
      return { ...d, assignments: d.assignments.map((a) => (a.id === id ? { ...a, ...fields } : a)), activity: [{ id: uid('ev'), type: 'updated', assignmentId: id, title: fields.title || current?.title || 'Assignment', actorId: current?.createdBy, at: new Date().toISOString() }, ...(d.activity || [])].slice(0, 100) };
    }),
    [],
  );

  const deleteAssignment = useCallback(
    (id) =>
      setData((d) => ({
        assignments: d.assignments.filter((a) => a.id !== id),
        submissions: d.submissions.filter((s) => s.assignmentId !== id),
        activity: [{ id: uid('ev'), type: 'deleted', assignmentId: id, title: d.assignments.find((a) => a.id === id)?.title || 'Assignment', at: new Date().toISOString() }, ...(d.activity || [])].slice(0, 100),
      })),
    [],
  );

  const submitAssignment = useCallback(
    (assignmentId, studentId) =>
      setData((d) =>
        d.submissions.some((s) => s.assignmentId === assignmentId && s.studentId === studentId)
          ? d
          : {
              ...d,
              submissions: [
                ...d.submissions,
                { assignmentId, studentId, submittedAt: new Date().toISOString() },
              ],
              activity: [{ id: uid('ev'), type: 'submitted', assignmentId, title: d.assignments.find((a) => a.id === assignmentId)?.title || 'Assignment', actorId: studentId, at: new Date().toISOString() }, ...(d.activity || [])].slice(0, 100),
            },
      ),
    [],
  );

  const resetData = useCallback(() => {
    try {
      localStorage.removeItem(DATA_KEY);
    } catch {
      /* ignore */
    }
    setData(buildSeed());
    setLoadError(null);
  }, []);

  const user = USERS.find((u) => u.id === userId) || null;

  const value = useMemo(
    () => ({
      user,
      data,
      loadError,
      loading,
      today: toISODate(),
      students: STUDENTS,
      admins: ADMINS,
      users: USERS,
      dark,
      toggleDark: () => setDark((v) => !v),
      login,
      logout,
      createAssignment,
      updateAssignment,
      deleteAssignment,
      submitAssignment,
      resetData,
    }),
    [user, data, loadError, loading, dark, login, logout, createAssignment, updateAssignment, deleteAssignment, submitAssignment, resetData],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
