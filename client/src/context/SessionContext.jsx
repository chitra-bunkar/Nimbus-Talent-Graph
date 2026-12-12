import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useApi } from '../lib/useApi.js';
import { api } from '../lib/api.js';

const SessionContext = createContext(null);

const STORAGE_KEY = 'nimbus.session.v2';
const DEFAULT = { role: 'hr', employeeId: 2, signedIn: false };

/**
 * Demo identity switcher (no passwords, no real authentication).
 * role: 'hr' | 'employee'  ·  employeeId is only used in the employee role.
 */
export function SessionProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return { ...DEFAULT, ...(JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}) };
    } catch {
      return DEFAULT;
    }
  });

  const { data: people } = useApi(() => api.get('/employees'), []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }, [session]);

  const value = useMemo(() => {
    const employees = people?.employees ?? [];
    const currentEmployee = employees.find((e) => e.id === session.employeeId) ?? employees[0] ?? null;
    return {
      ...session,
      setRole: (role) => setSession((s) => ({ ...s, role })),
      setEmployeeId: (employeeId) => setSession((s) => ({ ...s, employeeId: Number(employeeId) })),
      signIn: ({ role = 'hr', employeeId } = {}) =>
        setSession((s) => ({ ...s, role, employeeId: employeeId ? Number(employeeId) : s.employeeId, signedIn: true })),
      signOut: () => setSession((s) => ({ ...s, signedIn: false })),
      employees,
      currentEmployee,
      isHr: session.role === 'hr',
      signedIn: session.signedIn,
    };
  }, [session, people]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}
