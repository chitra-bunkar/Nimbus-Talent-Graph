import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useApi } from '../lib/useApi.js';
import { api } from '../lib/api.js';

const SessionContext = createContext(null);

const STORAGE_KEY = 'nimbus.session.v1';

/**
 * Demo identity switcher (no passwords).
 * role: 'hr' | 'employee'; employeeId is only used in the employee role.
 */
export function SessionProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? { role: 'hr', employeeId: 2 };
    } catch {
      return { role: 'hr', employeeId: 2 };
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
      employees,
      currentEmployee,
      isHr: session.role === 'hr',
    };
  }, [session, people]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}
