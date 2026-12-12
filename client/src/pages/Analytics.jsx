import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BriefcaseBusiness,
  CheckCircle2,
  CircleGauge,
  Sparkles,
  TrendingUp,
  Users,
  Wand2,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/useApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Badge, Card, CardHeader, ProgressBar, Select, Stat } from '../components/ui/primitives.jsx';
import { ErrorState, PageSkeleton } from '../components/ui/feedback.jsx';
import { AvailabilityDonut, CategoryBarChart, DepartmentBarChart, TopSkillsChart } from '../components/charts/Charts.jsx';
import { useState } from 'react';

const SEVERITY = {
  critical: { label: 'Critical', tone: 'rose', icon: AlertTriangle },
  at_risk: { label: 'At risk', tone: 'amber', icon: Activity },
  covered: { label: 'Covered', tone: 'emerald', icon: CheckCircle2 },
};

const HEAT = (level) => {
  if (!level) return 'bg-ink-100 text-ink-400';
  if (level >= 3.5) return 'bg-brand-600 text-white';
  if (level >= 3) return 'bg-brand-500/80 text-white';
  if (level >= 2.5) return 'bg-brand-400/60 text-brand-900';
  if (level >= 2) return 'bg-brand-300/50 text-brand-900';
  return 'bg-brand-100 text-brand-800';
};

export default function Analytics() {
  const { data, loading, error, refetch } = useApi(() => api.get('/analytics/workforce'));
  const [severity, setSeverity] = useState('all');

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const k = data.kpis;
  const departments = [...new Set(data.dept_capability.map((d) => d.department))];
  const categories = [...new Set(data.dept_capability.map((d) => d.category))];
  const cell = (dept, cat) => data.dept_capability.find((d) => d.department === dept && d.category === cat);
  const filteredDemand = data.supply_demand.filter((s) => severity === 'all' || s.severity === severity);

  return (
    <div>
      <PageHeader
        eyebrow="Workforce analytics"
        title="Where the company's capability actually is"
        subtitle="Capacity, evidence quality and supply vs demand across Nimbus Retail, computed live from the database."
        actions={<Badge tone="slate">Updated {new Date(data.last_updated).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</Badge>}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Headcount" value={k.headcount} hint={`${k.available_any} available for work`} icon={Users} />
        <Stat label="Available now" value={k.available_now} hint={`${k.fully_allocated} fully allocated`} icon={CircleGauge} tone="emerald" />
        <Stat label="Open positions" value={k.open_positions} hint={`${k.open_projects} active projects`} icon={BriefcaseBusiness} tone="amber" />
        <Stat label="Critical skill gaps" value={k.critical_gaps} hint="No ready internal holder" icon={AlertTriangle} tone="rose" />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Skill records" value={k.skill_records} hint={`${k.verified} verified · ${k.self_reported} self-reported`} icon={Sparkles} tone="violet" />
        <Stat label="Verified share" value={`${k.verified_share}%`} hint="Backed by certificate or manager" icon={CheckCircle2} tone="emerald" />
        <Stat label="Hidden talents" value={k.hidden_talents} hint="Evidence outside the job family" icon={Wand2} tone="sky" />
        <Stat label="Capacity free" value={`${Math.round((k.available_any / k.headcount) * 100)}%`} hint="Of headcount, at some point in 8 weeks" icon={TrendingUp} tone="emerald" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Headcount & availability by department" subtitle="Available vs fully allocated" icon={Users} />
          <div className="p-4"><DepartmentBarChart data={data.charts.by_department} /></div>
        </Card>
        <Card>
          <CardHeader title="Skill mix by category" subtitle="Number of skill records company-wide" icon={Sparkles} />
          <div className="p-4"><CategoryBarChart data={data.charts.category_mix} /></div>
        </Card>
        <Card>
          <CardHeader title="Capacity" subtitle="Who could start work soon" icon={CircleGauge} />
          <div className="p-4">
            <AvailabilityDonut data={Object.entries(data.capacity).map(([name, count]) => ({ name, count }))} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Most common skills" subtitle="Top 8 by holders" icon={TrendingUp} />
          <div className="p-4"><TopSkillsChart data={data.charts.top_skills} /></div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Supply vs demand"
            subtitle="Every skill an open project needs, against who can actually do it now"
            icon={Activity}
            action={
              <Select value={severity} onChange={(e) => setSeverity(e.target.value)} className="w-auto" aria-label="Filter severity">
                <option value="all">All</option>
                <option value="critical">Critical</option>
                <option value="at_risk">At risk</option>
                <option value="covered">Covered</option>
              </Select>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-4 py-2">Skill</th>
                  <th className="px-2 py-2 text-center">Req.</th>
                  <th className="px-2 py-2 text-center">Holders</th>
                  <th className="px-2 py-2 text-center">At level</th>
                  <th className="px-2 py-2 text-center">Ready</th>
                  <th className="px-4 py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filteredDemand.map((s) => {
                  const meta = SEVERITY[s.severity];
                  return (
                    <tr key={s.skill} className="hover:bg-ink-50/60">
                      <td className="px-4 py-2 font-medium text-ink-800">{s.skill}</td>
                      <td className="px-2 py-2 text-center text-ink-500">L{s.required_level}</td>
                      <td className="px-2 py-2 text-center">{s.holders}</td>
                      <td className="px-2 py-2 text-center">{s.at_level}</td>
                      <td className={`px-2 py-2 text-center font-semibold ${s.ready === 0 ? 'text-rose-600' : s.ready < 2 ? 'text-amber-600' : 'text-emerald-600'}`}>{s.ready}</td>
                      <td className="px-4 py-2 text-right"><Badge tone={meta.tone} icon={meta.icon}>{meta.label}</Badge></td>
                    </tr>
                  );
                })}
                {filteredDemand.length === 0 ? <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-ink-400">No skills in this bucket.</td></tr> : null}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader title="Scarce skills" subtitle="3 or fewer holders" icon={AlertTriangle} />
          <div className="divide-y divide-ink-100">
            {data.scarce_skills.map((s) => (
              <div key={s.skill} className="px-4 py-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-ink-800">{s.skill}</span>
                  <Badge tone={SEVERITY[s.severity].tone}>{s.holders} holder(s)</Badge>
                </div>
                <p className="text-[11px] text-ink-500">Needed at L{s.required_level} by {s.needed_by_projects} project(s) · {s.verified_holders} verified</p>
              </div>
            ))}
            {data.scarce_skills.length === 0 ? <p className="px-4 py-6 text-center text-xs text-ink-400">No scarce skills.</p> : null}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Capability heatmap" subtitle="Average proficiency by department × skill category" icon={TrendingUp} />
          <div className="overflow-x-auto p-4">
            <table className="w-full min-w-[560px] border-separate border-spacing-1 text-[11px]">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-white px-1 text-left font-medium text-ink-400" />
                  {categories.map((c) => <th key={c} className="px-1 pb-1 font-medium capitalize text-ink-500">{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {departments.map((d) => (
                  <tr key={d}>
                    <td className="sticky left-0 max-w-[150px] truncate bg-white pr-2 text-ink-600">{d}</td>
                    {categories.map((c) => {
                      const cellData = cell(d, c);
                      return (
                        <td key={c} className={`rounded-md px-1 py-1.5 text-center font-medium ${HEAT(cellData?.avg_level)}`} title={cellData ? `${d} · ${c}: ${cellData.avg_level}/4 (${cellData.holders} skill records)` : 'No data'}>
                          {cellData ? cellData.avg_level : '·'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 flex items-center gap-2 text-[10px] text-ink-400">
              <span>Low</span>
              {[0.5, 2, 2.5, 3, 3.5].map((l) => <span key={l} className={`h-3 w-6 rounded ${HEAT(l)}`} />)}
              <span>High (4)</span>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Hidden talent by department" subtitle="Rate of people with out-of-profile evidence" icon={Wand2} />
          <div className="space-y-2.5 p-4">
            {data.hidden_by_department.map((d) => (
              <div key={d.name}>
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="truncate font-medium text-ink-700">{d.name}</span>
                  <span className="text-ink-500">{d.hidden}/{d.count}</span>
                </div>
                <ProgressBar value={(d.hidden / d.count) * 100} tone="violet" height={5} />
              </div>
            ))}
            <Link to="/projects/1/match" className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">
              See hidden talent in matching →
            </Link>
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Evidence mix" subtitle="How each skill claim was sourced" icon={Sparkles} />
        <div className="grid gap-2 p-4 sm:grid-cols-5">
          {data.charts.evidence_mix.map((e) => (
            <div key={e.name} className="rounded-xl bg-ink-50 p-3">
              <p className="text-lg font-semibold text-ink-900">{e.count}</p>
              <p className="text-[11px] capitalize text-ink-500">{e.name.replace('_', ' ')}</p>
              <p className="text-[10px] text-emerald-600">{e.verified ?? 0} verified</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
