import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarCheck,
  CircleGauge,
  Sparkles,
  Target,
  UserCheck,
  Users,
  Wand2,
  Wrench,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Badge, Card, CardHeader, ProgressBar, Stat } from '../components/ui/primitives.jsx';
import { ErrorState, PageSkeleton } from '../components/ui/feedback.jsx';
import { AvailabilityDonut, CategoryBarChart, DepartmentBarChart, TopSkillsChart } from '../components/charts/Charts.jsx';
import { ProgressRing } from '../components/ui/ProgressRing.jsx';
import { RECOMMENDATION } from '../lib/format.js';

export default function Dashboard() {
  const { data, loading, error, refetch } = useApi(() => api.get('/dashboard'));

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const k = data.kpis;
  const gaps = data.gap_summary;

  return (
    <div>
      <PageHeader
        eyebrow="Nimbus Retail · Human Capital Exchange"
        title="Talent intelligence dashboard"
        subtitle="Evidence-backed skills across the company, and where they meet (or miss) current project demand."
        actions={
          <>
            <Link to="/discovery" className="btn-secondary">
              <Wand2 size={15} /> Extract skills
            </Link>
            <Link to="/projects" className="btn-primary">
              <Target size={15} /> Match a project
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Employees" value={k.total_employees} hint={`${k.available_employees} available`} icon={Users} />
        <Stat label="Skill records" value={k.total_skills} hint={`${k.distinct_skills} distinct · ${k.verified_skills} verified`} icon={Sparkles} tone="violet" />
        <Stat label="Hidden talents" value={k.hidden_talents} hint="Evidence outside their job family" icon={Wand2} tone="sky" />
        <Stat label="Active projects" value={k.active_projects} hint={`${k.total_projects} total`} icon={BriefcaseBusiness} tone="amber" />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Available now" value={k.available_now} hint="Can start immediately" icon={CalendarCheck} tone="emerald" />
        <Stat label="Skill gaps" value={k.skill_gaps} hint="Needing train / move / hire" icon={Wrench} tone="rose" />
        <Stat label="Internal fill" value={`${k.internal_fill_rate}%`} hint={`${k.internal_positions} of ${k.total_positions} positions`} icon={CircleGauge} tone="emerald" />
        <Stat label="External hire" value={`${k.external_fill_rate}%`} hint={`${k.external_positions} position(s) flagged`} icon={UserCheck} tone="rose" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader title="Internal vs external fill" subtitle={k.primary_project ? k.primary_project.name : 'Primary open project'} icon={CircleGauge} />
          <div className="flex items-center gap-5 p-5">
            <ProgressRing value={k.internal_fill_rate} size={104} stroke={9} tone="emerald" sublabel="internal" />
            <div className="flex-1 space-y-3">
              <div>
                <div className="mb-1 flex justify-between text-xs"><span className="font-medium text-ink-700">Internal</span><span className="font-semibold text-emerald-600">{k.internal_positions}</span></div>
                <ProgressBar value={(k.internal_positions / (k.total_positions || 1)) * 100} tone="emerald" />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs"><span className="font-medium text-ink-700">External / hire</span><span className="font-semibold text-rose-500">{k.external_positions}</span></div>
                <ProgressBar value={(k.external_positions / (k.total_positions || 1)) * 100} tone="rose" />
              </div>
              <p className="text-[11px] leading-relaxed text-ink-500">
                Every internal placement avoids a full external requisition. AI recommends; managers approve.
              </p>
              {k.primary_project ? (
                <Link to={`/projects/${k.primary_project.id}/gaps`} className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">
                  See the gap plan <ArrowRight size={13} />
                </Link>
              ) : null}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Hidden talent feed" subtitle="People whose evidence sits outside their department's usual skill profile" icon={Sparkles} action={<Link to="/employees" className="text-xs font-medium text-brand-600 hover:text-brand-700">View all</Link>} />
          <div className="divide-y divide-ink-100">
            {data.hidden_talent_feed.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-ink-400">No hidden talents in the current dataset.</p>
            ) : (
              data.hidden_talent_feed.map((e) => (
                <Link key={e.id} to={`/employees/${e.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-ink-50">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                    {e.full_name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-800">{e.full_name}</p>
                    <p className="truncate text-[11px] text-ink-500">{e.designation} · {e.department}</p>
                  </div>
                  {e.top_hidden_skill ? (
                    <Badge tone="violet" className="hidden sm:inline-flex">
                      {e.top_hidden_skill.canonical_name}
                    </Badge>
                  ) : null}
                  <ArrowRight size={14} className="shrink-0 text-ink-300" />
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>

      {gaps ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.entries(RECOMMENDATION).map(([key, meta]) => (
            <div key={key} className="card flex items-center justify-between p-4">
              <div>
                <p className="text-[10px] uppercase tracking-wide text-ink-400">{meta.label}</p>
                <p className="text-2xl font-semibold text-ink-900">{gaps[key] ?? 0}</p>
              </div>
              <Badge tone={meta.tone}>{meta.label}</Badge>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Skills by category" subtitle="Where the company's capability actually sits" icon={Sparkles} />
          <div className="p-4"><CategoryBarChart data={data.charts.by_category} /></div>
        </Card>
        <Card>
          <CardHeader title="Headcount by department" subtitle="Active employees" icon={Users} />
          <div className="p-4"><DepartmentBarChart data={data.charts.by_department} /></div>
        </Card>
        <Card>
          <CardHeader title="Availability" subtitle="Capacity to take new work" icon={CalendarCheck} />
          <div className="p-4"><AvailabilityDonut data={data.charts.by_availability} /></div>
        </Card>
        <Card>
          <CardHeader title="Most common skills" subtitle="Top 10 by number of employees" icon={Target} />
          <div className="p-4"><TopSkillsChart data={data.charts.top_skills} /></div>
        </Card>
      </div>
    </div>
  );
}
