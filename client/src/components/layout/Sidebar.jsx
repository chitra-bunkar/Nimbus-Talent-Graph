import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  BrainCircuit,
  FolderKanban,
  LayoutDashboard,
  LineChart,
  Sparkles,
  UserRound,
  Users,
  X,
} from 'lucide-react';

const GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/analytics', label: 'Workforce Analytics', icon: BarChart3 },
      { to: '/metrics', label: 'Success Metrics', icon: LineChart },
    ],
  },
  {
    label: 'Talent',
    items: [
      { to: '/employees', label: 'Employees', icon: Users },
      { to: '/discovery', label: 'Skill Discovery', icon: Sparkles },
    ],
  },
  {
    label: 'Delivery',
    items: [{ to: '/projects', label: 'Projects & Matching', icon: FolderKanban }],
  },
  {
    label: 'Self-service',
    items: [{ to: '/portal', label: 'Employee Portal', icon: UserRound }],
  },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open ? <div className="fixed inset-0 z-30 bg-ink-950/40 backdrop-blur-[1px] lg:hidden" onClick={onClose} /> : null}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-ink-900 text-ink-300 transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <NavLink to="/" className="flex items-center gap-2.5" onClick={onClose}>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500 text-white shadow-lg shadow-brand-500/30">
              <BrainCircuit size={19} />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold text-white">Nimbus</span>
              <span className="block text-[11px] text-ink-400">Talent Graph</span>
            </span>
          </NavLink>
          <button onClick={onClose} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-800 hover:text-white lg:hidden" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-2">
          {GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-ink-500">{group.label}</p>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                        isActive ? 'bg-brand-500/15 text-white ring-1 ring-inset ring-brand-400/25' : 'text-ink-300 hover:bg-ink-800 hover:text-white'
                      }`
                    }
                  >
                    <item.icon size={17} strokeWidth={2} />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="mx-3 mb-4 rounded-xl bg-ink-800/70 p-3 text-[11px] leading-relaxed text-ink-400 ring-1 ring-inset ring-ink-700">
          <p className="mb-1 flex items-center gap-1.5 font-semibold text-ink-200">
            <BarChart3 size={13} /> Demo dataset
          </p>
          Nimbus Retail · 60 synthetic employees. AI recommends, managers decide.
        </div>
      </aside>
    </>
  );
}
