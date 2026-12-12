import { Link, useParams } from 'react-router-dom';
import { BriefcaseBusiness, CalendarDays, Target, Users, Wrench } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import { Badge, Card, CardHeader } from '../components/ui/primitives.jsx';
import { ErrorState, PageSkeleton } from '../components/ui/feedback.jsx';
import { ProjectTabs } from './Projects.jsx';
import PageHeader from '../components/layout/PageHeader.jsx';
import { levelName, shortDate } from '../lib/format.js';

export default function ProjectDetail() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useApi(() => api.get(`/projects/${id}`), [id]);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <div>
      <PageHeader eyebrow="Project" title={data.name} subtitle={data.client} actions={<Link to={`/projects/${id}/match`} className="btn-primary"><Users size={15} /> Run matching</Link>} />
      <ProjectTabs id={id} name={data.name} />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Brief" icon={BriefcaseBusiness} />
          <div className="p-4">
            <p className="text-sm leading-relaxed text-ink-600">{data.description}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-ink-50 p-3"><p className="text-[10px] uppercase tracking-wide text-ink-400">Status</p><p className="text-sm font-semibold capitalize text-ink-800">{data.status.replace('_', ' ')}</p></div>
              <div className="rounded-xl bg-ink-50 p-3"><p className="text-[10px] uppercase tracking-wide text-ink-400">Duration</p><p className="flex items-center gap-1 text-sm font-semibold text-ink-800"><CalendarDays size={13} /> {data.duration_weeks}w</p></div>
              <div className="rounded-xl bg-ink-50 p-3"><p className="text-[10px] uppercase tracking-wide text-ink-400">Positions</p><p className="text-sm font-semibold text-ink-800">{data.positions}</p></div>
              <div className="rounded-xl bg-ink-50 p-3"><p className="text-[10px] uppercase tracking-wide text-ink-400">Start</p><p className="text-sm font-semibold text-ink-800">{shortDate(data.start_date)}</p></div>
            </div>
            <p className="mt-3 text-[11px] text-ink-400">Created by {data.created_by}</p>
          </div>
        </Card>

        <Card>
          <CardHeader title="Roles" icon={Users} />
          <div className="divide-y divide-ink-100">
            {data.roles.map((r) => (
              <div key={r.id} className="flex items-start justify-between gap-2 p-3">
                <div>
                  <p className="text-sm font-medium text-ink-800">{r.role_name}</p>
                  <p className="text-[11px] text-ink-500">{r.description}</p>
                </div>
                <Badge tone="indigo">{r.headcount} ×</Badge>
              </div>
            ))}
            {data.roles.length === 0 ? <p className="p-4 text-xs text-ink-400">No roles defined.</p> : null}
          </div>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader title="Required skills" subtitle={`${data.requirements.length} requirements`} icon={Target} action={<Link to={`/projects/${id}/gaps`} className="text-xs font-medium text-brand-600 hover:text-brand-700"><Wrench size={12} className="mr-1 inline" /> Gap analysis</Link>} />
          <div className="grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.requirements.map((r) => (
              <div key={r.id} className="rounded-xl border border-ink-200 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-ink-800">{r.canonical_name}</span>
                  <Badge tone={r.priority === 'must' ? 'indigo' : 'slate'}>{r.priority === 'must' ? 'Must' : 'Nice'}</Badge>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-500">
                  <span>{levelName(r.required_level)}</span>
                  <span className="text-ink-300">·</span>
                  <span>weight {r.weight}</span>
                  {r.role_name ? <><span className="text-ink-300">·</span><span>{r.role_name}</span></> : null}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
