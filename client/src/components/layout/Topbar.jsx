import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, ShieldCheck, UserRound } from 'lucide-react';
import { useSession } from '../../context/SessionContext.jsx';
import { Avatar, Badge, SearchInput } from '../ui/primitives.jsx';

export default function Topbar({ onMenu }) {
  const { isHr, role, setRole, currentEmployee, employees, setEmployeeId, signOut } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const search = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/employees?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-ink-200 bg-white/85 px-4 backdrop-blur-md sm:px-6">
      <button onClick={onMenu} className="rounded-lg p-2 text-ink-500 hover:bg-ink-100 lg:hidden" aria-label="Open menu">
        <Menu size={20} />
      </button>

      <form onSubmit={search} className="hidden max-w-xs flex-1 sm:block">
        <SearchInput value={query} onChange={setQuery} placeholder="Search employees, roles, skills…" />
      </form>

      <div className="ml-auto flex items-center gap-2">
        <Badge tone={isHr ? 'indigo' : 'emerald'} icon={isHr ? ShieldCheck : UserRound} className="hidden sm:inline-flex">
          {isHr ? 'HR Manager view' : 'Employee view'}
        </Badge>

        <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-2 py-1.5 text-sm hover:bg-ink-50"
            aria-haspopup="menu"
            aria-expanded={open}
          >
            {isHr ? <Avatar name="HR Manager" size={28} tone="brand" /> : <Avatar name={currentEmployee?.full_name ?? 'Employee'} size={28} tone="emerald" />}
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-xs font-semibold text-ink-800">{isHr ? 'HR Manager' : currentEmployee?.full_name ?? 'Employee'}</span>
              <span className="block text-[10px] text-ink-400">{isHr ? 'People team' : currentEmployee?.designation ?? ''}</span>
            </span>
            <ChevronDown size={14} className="text-ink-400" />
          </button>

          {open ? (
            <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-xl border border-ink-200 bg-white p-1.5 shadow-xl animate-fade-up" role="menu">
              <p className="px-2.5 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-widest text-ink-400">Demo mode · act as</p>
              <button
                onClick={() => {
                  setRole('hr');
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm ${role === 'hr' ? 'bg-brand-50 text-brand-700' : 'hover:bg-ink-50'}`}
              >
                <Avatar name="HR Manager" size={26} tone="brand" />
                <span className="flex-1">
                  <span className="block font-medium">HR / Hiring Manager</span>
                  <span className="block text-[11px] text-ink-500">Full access to every module</span>
                </span>
              </button>
              <div className="mt-1 border-t border-ink-100 px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-widest text-ink-400">Employee portal</div>
              <select
                value={currentEmployee?.id ?? ''}
                onChange={(e) => {
                  setEmployeeId(e.target.value);
                  setRole('employee');
                  setOpen(false);
                }}
                className="input m-1.5 w-[calc(100%-12px)] text-sm"
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.full_name} — {e.designation}
                  </option>
                ))}
              </select>
              <div className="mt-1 border-t border-ink-100 p-1.5">
                <button
                  onClick={() => {
                    setOpen(false);
                    signOut();
                    navigate('/login', { replace: true });
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-ink-600 hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
