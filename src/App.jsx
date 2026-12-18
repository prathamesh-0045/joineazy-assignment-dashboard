import { useApp } from './context/AppContext';
import AppShell from './components/layout/AppShell';
import { DashboardSkeleton, ErrorState } from './components/ui/States';
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const { user, loading, loadError, resetData, logout } = useApp();

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <ErrorState
          title="Saved data couldn’t be loaded"
          message={`${loadError} Resetting restores the demo data and clears your changes in this browser.`}
          onRetry={() => {
            resetData();
            logout();
          }}
          retryLabel="Reset demo data"
        />
      </div>
    );
  }

  if (!user) return <Login />;

  return (
    <AppShell>
      {loading ? <DashboardSkeleton /> : user.role === 'admin' ? <AdminDashboard /> : <StudentDashboard />}
    </AppShell>
  );
}
