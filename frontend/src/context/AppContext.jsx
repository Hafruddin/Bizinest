import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { setTokenResolver } from '../services/api';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const getToken = async () => {
    return 'mock_clerk_user_123';
  };

  useEffect(() => {
    setTokenResolver(getToken);
  }, []);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  const [userProfile, setUserProfile] = useState({
    firstName: 'Rajesh',
    lastName: 'Kumar',
    role: 'Business Owner',
    email: 'billing@apexdynamics.in',
    businessId: {
      name: 'Apex Dynamics Enterprises',
      gstin: '33AAAAA1234A1Z5',
      industry: 'Industrial Equipment & Manufacturing',
      address: {
        street: 'Plot 45, Guindy Industrial Estate',
        city: 'Chennai',
        state: 'Tamil Nadu',
        zip: '600032',
      },
    },
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState(null);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const performSync = async () => {
      setIsSyncing(true);
      setSyncError(null);
      try {
        const res = await api.post('/auth/sync');
        if (res.data?.data && res.data.data.firstName) {
          setUserProfile(res.data.data);
        }
      } catch (err) {
        setSyncError(err.response?.data?.message || err.message);
      } finally {
        setIsSyncing(false);
      }
    };

    performSync();
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const updateLocalProfile = (updatedUser) => {
    setUserProfile(updatedUser);
  };

  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        userProfile,
        isSyncing,
        syncError,
        updateLocalProfile,
        showToast,
        refetchProfile: async () => {
          try {
            const res = await api.get('/auth/profile');
            if (res.data?.data) {
              setUserProfile(res.data.data);
            }
          } catch (err) {
            console.error('Error refetching profile:', err);
          }
        },
      }}
    >
      {children}

      {/* Quiet Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-32px)] pointer-events-none"
      >
        {toasts.map((toast) => {
          const iconColor =
            toast.type === 'success'
              ? 'text-positive'
              : toast.type === 'error'
              ? 'text-negative'
              : toast.type === 'warning'
              ? 'text-warning'
              : 'text-ink-secondary';

          return (
            <div
              key={toast.id}
              className="pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl bg-surface border border-hairline shadow-float-light dark:shadow-none text-[13px] text-ink animate-enter"
            >
              {toast.type === 'success' && <CheckCircle2 className={`h-4 w-4 shrink-0 mt-0.5 ${iconColor}`} strokeWidth={1.5} />}
              {toast.type === 'error' && <AlertCircle className={`h-4 w-4 shrink-0 mt-0.5 ${iconColor}`} strokeWidth={1.5} />}
              {toast.type === 'warning' && <AlertTriangle className={`h-4 w-4 shrink-0 mt-0.5 ${iconColor}`} strokeWidth={1.5} />}
              {toast.type === 'info' && <Info className={`h-4 w-4 shrink-0 mt-0.5 ${iconColor}`} strokeWidth={1.5} />}

              <p className="flex-1 min-w-0 font-normal leading-snug break-words">{toast.message}</p>

              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="text-ink-muted hover:text-ink transition-colors shrink-0 p-0.5 rounded"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          );
        })}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
