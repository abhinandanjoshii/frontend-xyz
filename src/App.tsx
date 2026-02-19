import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { apiClient, getApiBaseUrl } from './api/client';
import NavTabs from './components/NavTabs';
import Toast, { type ToastType } from './components/Toast';
import CsvUploadView from './pages/CsvUploadView';
import DashboardView from './pages/DashboardView';
import ExpenseEntryView from './pages/ExpenseEntryView';
import RulesView from './pages/RulesView';

interface ToastState {
  type: ToastType;
  message: string;
}

export default function App() {
  const [toast, setToast] = useState<ToastState | null>(null);
  const [health, setHealth] = useState<'checking' | 'up' | 'down'>('checking');

  useEffect(() => {
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const result = await apiClient.getHealth();
        setHealth(result.status === 'UP' ? 'up' : 'down');
      } catch {
        setHealth('down');
      }
    };

    void checkHealth();
  }, []);

  const notifySuccess = (message: string) => setToast({ type: 'success', message });
  const notifyError = (message: string) => setToast({ type: 'error', message });

  const statusText = useMemo(() => {
    if (health === 'checking') {
      return 'Checking API health...';
    }
    if (health === 'up') {
      return 'API: UP';
    }
    return 'API: DOWN';
  }, [health]);

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>Mini Expense Manager</h1>
          <p className={health === 'down' ? 'error-text' : ''}>{statusText}</p>
        </div>
        <p className="helper-text">Base URL: {getApiBaseUrl()}</p>
      </header>

      <NavTabs />
      <Routes>
        <Route path="/" element={<Navigate to="/expenses" replace />} />
        <Route
          path="/expenses"
          element={<ExpenseEntryView onSuccess={notifySuccess} onError={notifyError} />}
        />
        <Route
          path="/upload-csv"
          element={<CsvUploadView onSuccess={notifySuccess} onError={notifyError} />}
        />
        <Route
          path="/rules"
          element={<RulesView onSuccess={notifySuccess} onError={notifyError} />}
        />
        <Route path="/dashboard" element={<DashboardView onError={notifyError} />} />
        <Route path="*" element={<Navigate to="/expenses" replace />} />
      </Routes>

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </main>
  );
}
