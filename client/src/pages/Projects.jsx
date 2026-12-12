import { Link, NavLink } from 'react-router-dom';
import { BriefcaseBusiness, ChevronRight, Plus, Target, Users, Wrench } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Badge, Button, Card, ProgressBar } from '../components/ui/primitives.jsx';
import { EmptyState, ErrorState, PageSkeleton } from '../components/ui/feedback.jsx';

const STATUS_TONE = { open: 'indigo', in_progress: 'amber', staffed: 'sky', closed: 'slate' };
const STATUS_LABEL = { open: 'Open', in_progress: 'In progress', staffed: 'Staffed', closed: 'Closed' };

export function ProjectTabs({ id, name }) {
  const tabs = [
    { to: `/projects/${id}`, label: 'Overview', icon: Target, end: true },
    { to: `/projects/${id}/match`, label: 'Matching', icon: Users },
    { to: `/projects/${id}/gaps`, label: 'Skill gaps', icon: Wrench },
    { to: `/projects/${id}/staffing`, label: 'Staffing', icon: BriefcaseBusiness },
  ];
  return (
    <div className="mb-4 flex flex-wrap items-center gap-1 rounded-xl border border-ink-200 bg-white p-1">
      {tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) =>
            `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-500 hover:bg-ink-50 hover:text-ink-800'}`
          }
        >
          <t.icon size={14} /> {t.label}
        </NavLink>
      ))}
      {name ? <span className="ml-auto hidden px-2 text-xs text-ink-400 sm:block">{name}</span> : null}
    </div>
  );
}

export default function Projects() {
  const { data, loading, error, refetch } = useApi(() => api.get('/projects'));

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Projects & matching"
        subtitle="Each project holds its required skills, roles and a live matching run against the whole company."
        actions={<Link to="/projects/new" className="btn-primary"><Plus size={15} /> New project</Link>}
      />

      {data.projects.length === 0 ? (
        <Card><EmptyState icon={BriefcaseBusiness} title="No projects yet" message="Create a project to start matching employees." action={<Link to="/projects/new" className="btn-primary">New project</Link>} /></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.projects.map((p) => {
            const filled = p.approved_assignments;
            const fillPct = p.positions ? Math.round((filled / p.positions) * 100) : 0;
            return (
              <Card key={p.id} className="card-hover flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/projects/${p.id}`} className="block truncate text-base font-semibold text-ink-900 hover:text-brand-700">{p.name}</Link>
                    <p className="truncate text-xs text-ink-500">{p.client}</p>
                  </div>
                  <Badge tone={STATUS_TONE[p.status]}>{STATUS_LABEL[p.status]}</Badge>
                </div>

                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-500">{p.description}</p>

                <div className="mt-3 flex flex-wrap gap-1">
                  {p.requirements.slice(0, 5).map((r) => (
                    <span key={r.id} className="chip bg-ink-100 text-ink-600">{r.canonical_name}</span>
                  ))}
                  {p.requirements.length > 5 ? <span className="chip text-ink-400">+{p.requirements.length - 5}</span> : null}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-ink-50 py-1.5"><p className="text-[10px] uppercase tracking-wide text-ink-400">Roles</p><p className="text-sm font-semibold text-ink-800">{p.roles.length}</p></div>
                  <div className="rounded-lg bg-ink-50 py-1.5"><p className="text-[10px] uppercase tracking-wide text-ink-400">Positions</p><p className="text-sm font-semibold text-ink-800">{p.positions}</p></div>
                  <div className="rounded-lg bg-ink-50 py-1.5"><p className="text-[10px] uppercase tracking-wide text-ink-400">Approved</p><p className="text-sm font-semibold text-ink-800">{filled}</p></div>
                </div>

                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-[11px] text-ink-500"><span>Assignment progress</span><span>{fillPct}%</span></div>
                  <ProgressBar value={fillPct} tone={fillPct >= 75 ? 'emerald' : fillPct >= 40 ? 'amber' : 'rose'} height={6} />
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Link to={`/projects/${p.id}/match`} className="btn-secondary flex-1 justify-center"><Users size={14} /> Match</Link>
                  <Link to={`/projects/${p.id}/gaps`} className="btn-secondary flex-1 justify-center"><Wrench size={14} /> Gaps</Link>
                  <Link to={`/projects/${p.id}`} className="btn-ghost !px-2" aria-label="Open project"><ChevronRight size={16} /></Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
